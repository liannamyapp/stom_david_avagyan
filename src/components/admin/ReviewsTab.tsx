"use client";

import { useState } from "react";
import type { Review } from "@/lib/types";
import type { TabProps } from "./AdminApp";

export default function ReviewsTab({ data, reload, sb, flash }: TabProps) {
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  async function update(r: Review, patch: Partial<Review>) {
    const { error } = await sb.from("reviews").update(patch).eq("id", r.id);
    if (error) flash("Սխալ․ " + error.message); else { flash("Պահված է"); reload(); }
  }
  async function remove(id: string) {
    const { error } = await sb.from("reviews").delete().eq("id", id);
    setConfirmDel(null);
    if (error) flash("Սխալ․ " + error.message); else reload();
  }

  if (!data.reviews.length) return <p className="note">Կարծիքներ դեռ չկան։</p>;
  return (
    <>
      {data.reviews.map((r) => (
        <div className="card" key={r.id}>
          <div className="row">
            <b>{r.author}</b><span className="stars">{"★".repeat(r.stars)}</span>
            <span className={`pill ${r.approved ? "done" : "new"}`}>{r.approved ? "Հրապարակված" : "Սպասում է"}</span>
            <span className="note">{new Date(r.created_at).toLocaleDateString("hy-AM")}</span>
          </div>
          <p>{r.body}</p>
          <label>Բժշկի պատասխան (ոչ պարտադիր)</label>
          <input value={replies[r.id] ?? r.reply} onChange={(e) => setReplies({ ...replies, [r.id]: e.target.value })} />
          <div className="row" style={{ marginTop: 10 }}>
            <button className={`btn s ${r.approved ? "g" : ""}`} onClick={() => update(r, { approved: !r.approved })}>{r.approved ? "Թաքցնել" : "Հաստատել"}</button>
            <button className="btn s g" onClick={() => update(r, { reply: (replies[r.id] ?? r.reply).trim() })}>Պահել պատասխանը</button>
            <button className={`btn s ${confirmDel === r.id ? "r" : "g"}`} onClick={() => (confirmDel === r.id ? remove(r.id) : setConfirmDel(r.id))}>
              {confirmDel === r.id ? "Հաստատե՞լ" : "Ջնջել"}
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
