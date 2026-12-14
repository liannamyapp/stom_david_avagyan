"use client";

import { useEffect, useState } from "react";
import { WD_FULL, hhmm, niceDay } from "@/lib/format";
import type { ScheduleDay, Settings } from "@/lib/types";
import type { TabProps } from "./AdminApp";

export default function ScheduleTab({ data, reload, sb, flash }: TabProps) {
  const [week, setWeek] = useState<ScheduleDay[]>(data.schedule);
  const [st, setSt] = useState<Settings | null>(data.settings);
  const [offDay, setOffDay] = useState("");
  const [offNote, setOffNote] = useState("");
  useEffect(() => { setWeek(data.schedule); setSt(data.settings); }, [data.schedule, data.settings]);

  const editDay = (wd: number, patch: Partial<ScheduleDay>) => setWeek((w) => w.map((d) => (d.weekday === wd ? { ...d, ...patch } : d)));

  async function save() {
    if (!st) return;
    const r1 = await sb.from("schedule").upsert(week.map((d) => ({ ...d, start_time: hhmm(d.start_time), end_time: hhmm(d.end_time) })));
    const r2 = await sb.from("settings").update({
      slot_step: st.slot_step, break_start: st.break_start || null, break_end: st.break_end || null,
      horizon_days: st.horizon_days, min_notice_minutes: st.min_notice_minutes,
    }).eq("id", 1);
    const err = r1.error ?? r2.error;
    if (err) flash("Սխալ․ " + err.message); else { flash("Գրաֆիկը պահված է"); reload(); }
  }
  async function addOff(e: React.FormEvent) {
    e.preventDefault();
    if (!offDay) return;
    const { error } = await sb.from("days_off").upsert({ day: offDay, note: offNote.trim() });
    if (error) flash("Սխալ․ " + error.message); else { setOffDay(""); setOffNote(""); reload(); }
  }
  async function delOff(day: string) {
    const { error } = await sb.from("days_off").delete().eq("day", day);
    if (error) flash("Սխալ․ " + error.message); else reload();
  }

  return (
    <>
      <div className="card">
        <h3>Շաբաթական գրաֆիկ</h3>
        {[1, 2, 3, 4, 5, 6, 0].map((i) => {
          const d = week.find((x) => x.weekday === i);
          if (!d) return null;
          return (
            <div className="wk" key={i}>
              <b>{WD_FULL[i]}</b>
              <label className="inline"><input type="checkbox" checked={d.is_working} onChange={(e) => editDay(i, { is_working: e.target.checked })} /> Աշխ.</label>
              <input type="time" aria-label="Սկիզբ" value={hhmm(d.start_time)} onChange={(e) => editDay(i, { start_time: e.target.value })} />
              <input type="time" aria-label="Ավարտ" value={hhmm(d.end_time)} onChange={(e) => editDay(i, { end_time: e.target.value })} />
            </div>
          );
        })}
        {st && (
          <div className="grid2">
            <div><label>Ընդմիջում՝ սկիզբ</label><input type="time" value={hhmm(st.break_start)} onChange={(e) => setSt({ ...st, break_start: e.target.value })} /></div>
            <div><label>Ընդմիջում՝ ավարտ</label><input type="time" value={hhmm(st.break_end)} onChange={(e) => setSt({ ...st, break_end: e.target.value })} /></div>
            <div><label>Ժամերի քայլ (րոպե)</label>
              <select value={st.slot_step} onChange={(e) => setSt({ ...st, slot_step: Number(e.target.value) })}>
                {[15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>{n}</option>)}
              </select></div>
            <div><label>Քանի օր առաջ կարելի է հերթագրվել</label><input type="number" min={7} max={120} value={st.horizon_days} onChange={(e) => setSt({ ...st, horizon_days: Number(e.target.value) || 30 })} /></div>
            <div><label>Նվազագույնը քանի րոպե առաջ</label><input type="number" min={0} step={15} value={st.min_notice_minutes} onChange={(e) => setSt({ ...st, min_notice_minutes: Number(e.target.value) || 0 })} /></div>
          </div>
        )}
        <button className="btn" style={{ marginTop: 16 }} onClick={save}>Պահել գրաֆիկը</button>
        <p className="note">Ընդմիջումը թողեք դատարկ, եթե չկա։</p>
      </div>

      <form className="card" onSubmit={addOff}>
        <h3>Ազատ (ոչ աշխատանքային) օրեր</h3>
        <p className="note">Արձակուրդ, տոներ, դասընթացներ․ այս օրերին հերթագրում չի լինի։</p>
        <div className="row">
          <input type="date" required value={offDay} onChange={(e) => setOffDay(e.target.value)} style={{ maxWidth: 200 }} />
          <input placeholder="Նշում (օր.՝ արձակուրդ)" value={offNote} onChange={(e) => setOffNote(e.target.value)} style={{ maxWidth: 260 }} />
          <button className="btn s">Ավելացնել</button>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          {data.daysOff.length === 0 && <span className="note">Չկան</span>}
          {data.daysOff.map((d) => (
            <span key={d.day} className="pill" style={{ padding: "6px 12px" }}>
              {niceDay(d.day)}{d.note ? ` · ${d.note}` : ""}{" "}
              <button type="button" onClick={() => delOff(d.day)} aria-label="Հեռացնել" style={{ border: 0, background: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}>×</button>
            </span>
          ))}
        </div>
      </form>
    </>
  );
}
