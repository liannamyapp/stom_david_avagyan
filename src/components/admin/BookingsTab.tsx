"use client";

import { useState } from "react";
import { STATUS, hhmm, niceDay, priceRange, toMin, yerevanNow } from "@/lib/format";
import type { BookingStatus } from "@/lib/types";
import type { TabProps } from "./AdminApp";

const FILTERS = [["today", "Այսօր"], ["upcoming", "Առաջիկա"], ["new", "Նոր հայտեր"], ["all", "Բոլորը"]] as const;

export default function BookingsTab({ data, reload, sb, flash }: TabProps) {
  const today = yerevanNow().day;
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("upcoming");
  const [q, setQ] = useState("");
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [form, setForm] = useState({ service: "", day: today, time: "", name: "", phone: "" });
  const [formMsg, setFormMsg] = useState("");

  let list = data.bookings.slice();
  if (filter === "today") list = list.filter((b) => b.day === today);
  if (filter === "upcoming") list = list.filter((b) => b.day >= today && b.status !== "cancelled");
  if (filter === "new") list = list.filter((b) => b.status === "new");
  if (filter !== "all") list.sort((a, b) => (a.day + a.start_time).localeCompare(b.day + b.start_time));
  const s = q.trim().toLowerCase();
  if (s) list = list.filter((b) => `${b.patient_name} ${b.phone} ${b.code}`.toLowerCase().includes(s));

  async function setStatus(id: string, status: BookingStatus) {
    const { error } = await sb.from("bookings").update({ status, cancelled_by: status === "cancelled" ? "admin" : null }).eq("id", id);
    if (error) flash("Սխալ․ " + error.message); else { flash("Պահված է"); reload(); }
  }
  async function remove(id: string) {
    const { error } = await sb.from("bookings").delete().eq("id", id);
    setConfirmDel(null);
    if (error) flash("Սխալ․ " + error.message); else reload();
  }
  async function addManual(e: React.FormEvent) {
    e.preventDefault();
    const svc = data.services.find((x) => x.id === form.service) ?? data.services[0];
    if (!svc) return;
    const st = toMin(form.time), en = st + svc.duration_min;
    const clash = data.bookings.some((b) => b.day === form.day && b.status !== "cancelled" &&
      st < toMin(b.start_time) + b.duration_min && en > toMin(b.start_time));
    if (clash) { setFormMsg("Այս ժամը համընկնում է այլ այցի հետ"); return; }
    const code = Math.random().toString(36).slice(2, 7).toUpperCase();
    const { error } = await sb.from("bookings").insert({
      code, service_id: svc.id, service_name: svc.name, price_from: svc.price_from, price_to: svc.price_to,
      duration_min: svc.duration_min, day: form.day, start_time: form.time, patient_name: form.name.trim(),
      phone: form.phone.trim(), status: "confirmed", source: "admin", note: "Ավելացված է ադմինից",
    });
    if (error) { setFormMsg("Սխալ․ " + error.message); return; }
    setFormMsg(""); setForm({ ...form, time: "", name: "", phone: "" }); flash("Գրանցումն ավելացված է"); reload();
  }

  return (
    <>
      <div className="row" style={{ marginBottom: 12 }}>
        {FILTERS.map(([k, v]) => <button key={k} className={`btn s ${k === filter ? "" : "g"}`} onClick={() => setFilter(k)}>{v}</button>)}
        <button className="btn s g" onClick={() => reload()}>Թարմացնել</button>
        <input placeholder="Որոնել՝ անուն, հեռախոս, կոդ" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 280, marginInlineStart: "auto" }} />
      </div>
      <div className="scroll">
        <table className="stack">
          <thead><tr><th>Օր, ժամ</th><th>Հիվանդ</th><th>Ծառայություն</th><th>Արժեք</th><th>Կարգավիճակ</th><th></th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={6}>Գրանցումներ չկան</td></tr>}
            {list.map((b) => (
              <tr key={b.id}>
                <td data-l="Օր, ժամ"><b>{niceDay(b.day)}</b><br />{hhmm(b.start_time)} · {b.duration_min} րոպե</td>
                <td data-l="Հիվանդ">{b.patient_name}<br /><a href={`tel:${b.phone}`}>{b.phone}</a>{b.note && <><br /><span className="note">{b.note}</span></>}</td>
                <td data-l="Ծառայություն">{b.service_name}<br /><span className="note">կոդ {b.code}{b.source === "admin" ? " · ադմին" : ""}</span></td>
                <td data-l="Արժեք">{priceRange(b.price_from, b.price_to)}</td>
                <td data-l="Կարգավիճակ">
                  <span className={`pill ${b.status}`}>{STATUS[b.status]}</span>
                  {b.cancelled_by === "patient" && <><br /><span className="note">հիվանդը չեղարկեց</span></>}
                </td>
                <td data-l="Գործողություն">
                  <select aria-label="Կարգավիճակ" value={b.status} onChange={(e) => setStatus(b.id, e.target.value as BookingStatus)}>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <button className={`btn s ${confirmDel === b.id ? "r" : "g"}`} style={{ marginTop: 6 }}
                    onClick={() => (confirmDel === b.id ? remove(b.id) : setConfirmDel(b.id))}>
                    {confirmDel === b.id ? "Հաստատե՞լ ջնջումը" : "Ջնջել"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="card" style={{ marginTop: 18 }} onSubmit={addManual}>
        <h3>Ավելացնել գրանցում ձեռքով (հեռախոսազանգ)</h3>
        <div className="grid2">
          <div><label htmlFor="mS">Ծառայություն</label>
            <select id="mS" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
              {data.services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select></div>
          <div><label htmlFor="mD">Օր</label><input id="mD" type="date" required value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} /></div>
          <div><label htmlFor="mT">Ժամ</label><input id="mT" type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></div>
          <div><label htmlFor="mN">Անուն</label><input id="mN" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label htmlFor="mP">Հեռախոս</label><input id="mP" required minLength={6} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        </div>
        <button className="btn" style={{ marginTop: 14 }}>Ավելացնել</button> {formMsg && <span className="err">{formMsg}</span>}
      </form>
    </>
  );
}
