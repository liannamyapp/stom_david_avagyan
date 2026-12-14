"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { rpc } from "@/lib/rest";
import { MONTHS, WD_SHORT, niceDay, parseDay, priceRange } from "@/lib/format";
import { freeSlots, upcomingDays } from "@/lib/slots";
import type { Busy, DayOff, ScheduleDay, Service, Settings } from "@/lib/types";

type Props = { settings: Settings; services: Service[]; schedule: ScheduleDay[]; daysOff: DayOff[] };
type Done = { code: string; day: string; time: string; name: string };

const ERRORS: Record<string, string> = {
  SLOT_TAKEN: "Այս ժամն արդեն զբաղված է։ Ընտրեք մեկ այլ ժամ։",
  DAY_CLOSED: "Այս օրը բժիշկը չի աշխատում։",
  OUT_OF_HOURS: "Ընտրված ժամը դուրս է աշխատանքային ժամերից։",
  TOO_LATE: "Այս ժամն արդեն անցել է կամ շատ մոտ է։",
  TOO_FAR: "Այս օրվա համար հերթագրումը դեռ բաց չէ։",
  SERVICE_NOT_FOUND: "Ծառայությունը հասանելի չէ։",
};

export default function BookingWizard({ settings, services, schedule, daysOff }: Props) {
  const days = useMemo(() => upcomingDays(settings.horizon_days), [settings.horizon_days]);
  const [busy, setBusy] = useState<Busy[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState(1);
  const [svcId, setSvcId] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [cCode, setCCode] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cMsg, setCMsg] = useState("");

  const svc = services.find((s) => s.id === svcId) ?? null;

  const loadBusy = useCallback(async () => {
    try { setBusy(await rpc<Busy[]>("busy_slots", { p_from: days[0], p_to: days[days.length - 1] })); } catch {}
    setLoaded(true);
  }, [days]);

  useEffect(() => {
    loadBusy();
    const id = new URLSearchParams(window.location.search).get("service");
    if (id && services.some((s) => s.id === id)) { setSvcId(id); setStep(2); }
  }, [loadBusy, services]);

  const slotsFor = (d: string) => (svc ? freeSlots(d, svc.duration_min, settings, schedule, daysOff, busy) : []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!svc || !day || !time) return;
    setSending(true); setError("");
    let data: { code: string }[] | null = null, error: Error | null = null;
    try {
      data = await rpc<{ code: string }[]>("create_booking", {
        p_service: svc.id, p_day: day, p_time: time, p_name: name, p_phone: phone, p_note: note,
      });
    } catch (e) { error = e as Error; }
    setSending(false);
    if (error || !data) {
      const message = error?.message ?? "";
      const key = Object.keys(ERRORS).find((k) => message.includes(k));
      setError(key ? ERRORS[key] : "Չհաջողվեց գրանցել։ Փորձեք կրկին կամ զանգահարեք։");
      await loadBusy();
      if (key === "SLOT_TAKEN") { setTime(null); setStep(3); }
      return;
    }
    const row = data[0];
    setDone({ code: row.code, day, time, name });
    await loadBusy();
  }

  async function cancel(e: React.FormEvent) {
    e.preventDefault();
    let ok = false;
    try { ok = await rpc<boolean>("cancel_booking", { p_code: cCode, p_phone_last4: cPhone }); } catch {}
    if (!ok) setCMsg("Այդպիսի ակտիվ ամրագրում չի գտնվել։");
    else { setCMsg("Այցը չեղարկված է։"); setCCode(""); setCPhone(""); loadBusy(); }
  }

  function reset() {
    setDone(null); setStep(1); setSvcId(null); setDay(null); setTime(null); setNote(""); setError("");
  }

  const lead = (parseDay(days[0]).getDay() + 6) % 7;
  const stepNames = ["1. Ծառայություն", "2. Օր", "3. Ժամ", "4. Տվյալներ"];

  return (
    <>
      <div className="steps">
        {stepNames.map((s, i) => <span key={s} className={(done ? i === 3 : i + 1 === step) ? "on" : ""}>{s}</span>)}
      </div>
      <div className="bk">
        <div className="panel">
          {done ? (
            <>
              <h3>Շնորհակալություն, {done.name}</h3>
              <p>Ձեր հայտն ընդունված է։ Բժիշկը կզանգահարի՝ այցը հաստատելու համար։</p>
              <div className="okbox">
                <div className="note">Ամրագրման կոդ</div>
                <div className="code">{done.code}</div>
                <div>{niceDay(done.day)}, ժ. {done.time}</div>
              </div>
              <p className="note">Պահեք կոդը․ այն պետք է այցը չեղարկելու համար։</p>
              <button className="btn g" onClick={reset}>Նոր հերթագրում</button>
            </>
          ) : step === 1 ? (
            <>
              <h3>Ընտրեք ծառայությունը</h3>
              {services.map((s) => (
                <button key={s.id} className={`opt${s.id === svcId ? " on" : ""}`}
                  onClick={() => { setSvcId(s.id); setDay(null); setTime(null); setStep(2); }}>
                  <span><b>{s.name}</b><br /><small>≈ {s.duration_min} րոպե</small></span>
                  <b>{priceRange(s.price_from, s.price_to)}</b>
                </button>
              ))}
            </>
          ) : step === 2 ? (
            <>
              <h3>Ընտրեք օրը</h3>
              {!loaded && <p className="note">Բեռնվում է…</p>}
              <div className="cal">
                {[1, 2, 3, 4, 5, 6, 0].map((i) => <div className="h" key={i}>{WD_SHORT[i]}</div>)}
                {Array.from({ length: lead }, (_, i) => <span key={`e${i}`} />)}
                {days.map((d) => {
                  const n = slotsFor(d).length, dt = parseDay(d);
                  return (
                    <button key={d} disabled={!n} aria-label={niceDay(d)}
                      className={`${n ? "free" : ""}${d === day ? " on" : ""}`}
                      onClick={() => { setDay(d); setTime(null); setStep(3); }}>
                      {dt.getDate()}<small>{n ? `${n} ազատ` : MONTHS[dt.getMonth()].slice(0, 3)}</small>
                    </button>
                  );
                })}
              </div>
              <p className="note">Ընդգծված օրերին կան ազատ ժամեր։</p>
              <button className="btn g s" onClick={() => setStep(1)}>Հետ</button>
            </>
          ) : step === 3 && day ? (
            <>
              <h3>{niceDay(day)}</h3>
              <p className="note">Ազատ ժամեր ({svc?.duration_min} րոպե տևողությամբ)</p>
              {error && <p className="err">{error}</p>}
              <div className="slots">
                {slotsFor(day).map((t) => (
                  <button key={t} onClick={() => { setTime(t); setError(""); setStep(4); }}>{t}</button>
                ))}
              </div>
              <p><button className="btn g s" onClick={() => setStep(2)}>Հետ</button></p>
            </>
          ) : (
            <form onSubmit={submit}>
              <h3>Ձեր տվյալները</h3>
              <label htmlFor="bName">Անուն, ազգանուն</label>
              <input id="bName" required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <label htmlFor="bPhone">Հեռախոս</label>
              <input id="bPhone" required type="tel" minLength={6} maxLength={30} placeholder="+374" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <label htmlFor="bNote">Գանգատ կամ նշում (ոչ պարտադիր)</label>
              <textarea id="bNote" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
              {error && <p className="err">{error}</p>}
              <div className="row" style={{ marginTop: 14 }}>
                <button className="btn" disabled={sending}>{sending ? "Ուղարկվում է…" : "Հաստատել հերթագրումը"}</button>
                <button type="button" className="btn g s" onClick={() => setStep(3)}>Հետ</button>
              </div>
            </form>
          )}
        </div>

        <div className="panel sum">
          <h3>Ձեր այցը</h3>
          <dl>
            <dt>Ծառայություն</dt><dd>{svc?.name ?? "—"}</dd>
            <dt>Մոտավոր արժեք</dt><dd>{svc ? priceRange(svc.price_from, svc.price_to) : "—"}</dd>
            <dt>Տևողություն</dt><dd>{svc ? `≈ ${svc.duration_min} րոպե` : "—"}</dd>
            <dt>Օր</dt><dd>{day ? niceDay(day) : "—"}</dd>
            <dt>Ժամ</dt><dd>{time ?? "—"}</dd>
          </dl>
          <hr />
          <form onSubmit={cancel}>
            <h3 style={{ fontSize: 16 }}>Չեղարկել այցը</h3>
            <div className="grid2">
              <div><label htmlFor="cCode">Կոդ</label><input id="cCode" required maxLength={5} value={cCode} onChange={(e) => setCCode(e.target.value.toUpperCase())} /></div>
              <div><label htmlFor="cPhone">Հեռախոսի վերջին 4 թիվը</label><input id="cPhone" required inputMode="numeric" maxLength={4} value={cPhone} onChange={(e) => setCPhone(e.target.value)} /></div>
            </div>
            <button className="btn s g" style={{ marginTop: 10 }}>Չեղարկել</button>
            {cMsg && <p className="note">{cMsg}</p>}
          </form>
        </div>
      </div>
    </>
  );
}
