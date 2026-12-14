"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) { setMsg("Սխալ էլ. փոստ կամ գաղտնաբառ"); return; }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="adm" style={{ padding: "0 20px" }}>
      <form className="card login" onSubmit={submit}>
        <h2 style={{ fontSize: 26 }}>Ադմին մուտք</h2>
        <label htmlFor="em">Էլ. փոստ</label>
        <input id="em" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="pw">Գաղտնաբառ</label>
        <input id="pw" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn" style={{ marginTop: 16, width: "100%" }} disabled={busy}>{busy ? "Մուտք…" : "Մուտք"}</button>
        {msg && <p className="err">{msg}</p>}
        <p className="note"><a href="/">← Դեպի կայք</a></p>
      </form>
    </main>
  );
}
