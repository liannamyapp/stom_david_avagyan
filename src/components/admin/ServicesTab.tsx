"use client";

import { useEffect, useState } from "react";
import type { Service } from "@/lib/types";
import type { TabProps } from "./AdminApp";

export default function ServicesTab({ data, reload, sb, flash }: TabProps) {
  const [rows, setRows] = useState<Service[]>(data.services);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  useEffect(() => setRows(data.services), [data.services]);

  const edit = (id: string, patch: Partial<Service>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  async function save(s: Service) {
    const { error } = await sb.from("services").update({
      name: s.name.trim(), description: s.description.trim(), price_from: s.price_from, price_to: s.price_to,
      duration_min: s.duration_min, active: s.active, sort: s.sort,
    }).eq("id", s.id);
    if (error) flash("Սխալ․ " + error.message); else { flash("Պահված է"); reload(); }
  }
  async function add() {
    const { error } = await sb.from("services").insert({ name: "Նոր ծառայություն", price_from: 10000, duration_min: 60, active: false, sort: rows.length + 1 });
    if (error) flash("Սխալ․ " + error.message); else reload();
  }
  async function remove(id: string) {
    const { error } = await sb.from("services").delete().eq("id", id);
    setConfirmDel(null);
    if (error) flash("Սխալ․ " + error.message); else reload();
  }
  const num = (v: string) => Math.max(0, Number(v) || 0);

  return (
    <>
      {rows.map((s) => (
        <div className="card" key={s.id}>
          <div className="grid2">
            <div><label>Անվանում</label><input value={s.name} onChange={(e) => edit(s.id, { name: e.target.value })} /></div>
            <div><label>Գին՝ սկսած (֏)</label><input type="number" min={0} step={500} value={s.price_from} onChange={(e) => edit(s.id, { price_from: num(e.target.value) })} /></div>
            <div><label>Գին՝ մինչև (֏, 0՝ ֆիքսված)</label><input type="number" min={0} step={500} value={s.price_to} onChange={(e) => edit(s.id, { price_to: num(e.target.value) })} /></div>
            <div><label>Տևողություն (րոպե)</label><input type="number" min={5} step={5} value={s.duration_min} onChange={(e) => edit(s.id, { duration_min: num(e.target.value) || 5 })} /></div>
            <div><label>Հերթականություն</label><input type="number" value={s.sort} onChange={(e) => edit(s.id, { sort: Number(e.target.value) || 0 })} /></div>
          </div>
          <label>Նկարագրություն</label>
          <textarea rows={2} value={s.description} onChange={(e) => edit(s.id, { description: e.target.value })} />
          <div className="row" style={{ marginTop: 10 }}>
            <label className="inline"><input type="checkbox" checked={s.active} onChange={(e) => edit(s.id, { active: e.target.checked })} /> Ցուցադրել կայքում</label>
            <button className="btn s" onClick={() => save(s)} style={{ marginInlineStart: "auto" }}>Պահել</button>
            <button className={`btn s ${confirmDel === s.id ? "r" : "g"}`} onClick={() => (confirmDel === s.id ? remove(s.id) : setConfirmDel(s.id))}>
              {confirmDel === s.id ? "Հաստատե՞լ" : "Ջնջել"}
            </button>
          </div>
        </div>
      ))}
      <button className="btn" onClick={add}>+ Նոր ծառայություն</button>
      <p className="note">Հին գրանցումները պահպանում են իրենց գինը․ նոր գինը կիրառվում է նոր հերթագրումների համար։</p>
    </>
  );
}
