"use client";

import { useState } from "react";
import { KIND, niceDay, yerevanNow } from "@/lib/format";
import type { Announcement } from "@/lib/types";
import type { TabProps } from "./AdminApp";

export default function NewsTab({ data, reload, sb, flash }: TabProps) {
  const [kind, setKind] = useState<Announcement["kind"]>("news");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [day, setDay] = useState(yerevanNow().day);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await sb.from("announcements").insert({ kind, title: title.trim(), body: body.trim(), day });
    if (error) flash("Սխալ․ " + error.message); else { setTitle(""); setBody(""); flash("Հրապարակված է"); reload(); }
  }
  async function toggle(n: Announcement) {
    const { error } = await sb.from("announcements").update({ active: !n.active }).eq("id", n.id);
    if (error) flash("Սխալ․ " + error.message); else reload();
  }
  async function remove(id: string) {
    const { error } = await sb.from("announcements").delete().eq("id", id);
    setConfirmDel(null);
    if (error) flash("Սխալ․ " + error.message); else reload();
  }

  return (
    <>
      <form className="card" onSubmit={add}>
        <h3>Նոր հրապարակում</h3>
        <div className="grid2">
          <div><label htmlFor="nK">Տեսակ</label>
            <select id="nK" value={kind} onChange={(e) => setKind(e.target.value as Announcement["kind"])}>
              {Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></div>
          <div><label htmlFor="nD">Ամսաթիվ</label><input id="nD" type="date" value={day} onChange={(e) => setDay(e.target.value)} /></div>
        </div>
        <label htmlFor="nT">Վերնագիր</label><input id="nT" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
        <label htmlFor="nB">Տեքստ</label><textarea id="nB" rows={3} maxLength={1500} value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="btn" style={{ marginTop: 12 }}>Հրապարակել</button>
      </form>
      {data.news.map((n) => (
        <div className="card" key={n.id}>
          <div className="row"><span className="pill">{KIND[n.kind]}</span><span className="note">{niceDay(n.day)}</span>{!n.active && <span className="pill cancelled">Թաքցված</span>}</div>
          <h3 style={{ marginTop: 8 }}>{n.title}</h3>
          <p style={{ whiteSpace: "pre-line" }}>{n.body}</p>
          <div className="row">
            <button className={`btn s ${n.active ? "g" : ""}`} onClick={() => toggle(n)}>{n.active ? "Թաքցնել" : "Ցուցադրել"}</button>
            <button className={`btn s ${confirmDel === n.id ? "r" : "g"}`} onClick={() => (confirmDel === n.id ? remove(n.id) : setConfirmDel(n.id))}>
              {confirmDel === n.id ? "Հաստատե՞լ" : "Ջնջել"}
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
