"use client";

import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import type { TabProps } from "./AdminApp";

export default function SettingsTab({ data, reload, sb, flash }: TabProps) {
  const [s, setS] = useState<Settings | null>(data.settings);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  useEffect(() => setS(data.settings), [data.settings]);
  if (!s) return null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!s) return;
    const { error } = await sb.from("settings").update({
      name: s.name.trim(), role: s.role.trim(), about: s.about.trim(), phone: s.phone.trim(), address: s.address.trim(), email: s.email.trim(),
    }).eq("id", 1);
    if (error) flash("Սխալ․ " + error.message); else { flash("Պահված է"); reload(); }
  }
  async function changePw(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) { setPwMsg("Նվազագույնը 8 նիշ"); return; }
    if (pw !== pw2) { setPwMsg("Գաղտնաբառերը չեն համընկնում"); return; }
    const { error } = await sb.auth.updateUser({ password: pw });
    setPwMsg(error ? "Սխալ․ " + error.message : "Գաղտնաբառը փոխված է");
    if (!error) { setPw(""); setPw2(""); }
  }
  const f = (k: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setS({ ...s, [k]: e.target.value });

  return (
    <>
      <form className="card" onSubmit={save}>
        <h3>Կայքի տվյալներ</h3>
        <div className="grid2">
          <div><label>Անուն</label><input value={s.name} onChange={f("name")} /></div>
          <div><label>Մասնագիտություն</label><input value={s.role} onChange={f("role")} /></div>
          <div><label>Հեռախոս</label><input value={s.phone} onChange={f("phone")} /></div>
          <div><label>Էլ. փոստ</label><input type="email" value={s.email} onChange={f("email")} /></div>
        </div>
        <label>Հասցե</label><input value={s.address} onChange={f("address")} />
        <label>Իմ մասին (գլխավոր էջ)</label><textarea rows={3} value={s.about} onChange={f("about")} />
        <button className="btn" style={{ marginTop: 14 }}>Պահել</button>
      </form>
      <form className="card" onSubmit={changePw}>
        <h3>Փոխել գաղտնաբառը</h3>
        <div className="grid2">
          <div><label>Նոր գաղտնաբառ</label><input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
          <div><label>Կրկնել</label><input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></div>
        </div>
        <button className="btn s" style={{ marginTop: 12 }}>Փոխել</button> {pwMsg && <span className="note">{pwMsg}</span>}
      </form>
    </>
  );
}
