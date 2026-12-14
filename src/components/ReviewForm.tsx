"use client";

import { useState } from "react";
import { insert } from "@/lib/rest";

export default function ReviewForm() {
  const [stars, setStars] = useState(0);
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("Կարծիքը կհրապարակվի բժշկի հաստատումից հետո։");
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!stars) { setMsg("Ընտրեք գնահատականը (աստղերը)։"); return; }
    setSending(true);
    let failed = false;
    try { await insert("reviews", { author: author.trim(), body: body.trim(), stars }); } catch { failed = true; }
    setSending(false);
    if (failed) { setMsg("Չհաջողվեց ուղարկել։ Փորձեք կրկին։"); return; }
    setStars(0); setAuthor(""); setBody("");
    setMsg("Շնորհակալություն։ Կարծիքը կհրապարակվի հաստատումից հետո։");
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h3>Թողնել կարծիք</h3>
      <div className="rate">
        {[1, 2, 3, 4, 5].map((i) => (
          <button type="button" key={i} className={i <= stars ? "on" : ""} aria-label={`${i} աստղ`} onClick={() => setStars(i)}>★</button>
        ))}
      </div>
      <label htmlFor="rvName">Անուն</label>
      <input id="rvName" required minLength={2} maxLength={60} value={author} onChange={(e) => setAuthor(e.target.value)} />
      <label htmlFor="rvText">Կարծիք</label>
      <textarea id="rvText" rows={4} required minLength={3} maxLength={800} value={body} onChange={(e) => setBody(e.target.value)} />
      <button className="btn" style={{ marginTop: 14 }} disabled={sending}>Ուղարկել</button>
      <p className="note">{msg}</p>
    </form>
  );
}
