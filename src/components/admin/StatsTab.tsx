"use client";

import { MONTHS, amd, parseDay, yerevanNow } from "@/lib/format";
import type { TabProps } from "./AdminApp";

export default function StatsTab({ data }: TabProps) {
  const today = yerevanNow().day;
  const month = today.slice(0, 7);
  const active = data.bookings.filter((b) => b.status !== "cancelled");
  const inMonth = active.filter((b) => b.day.startsWith(month));
  const done = inMonth.filter((b) => b.status === "done");
  const revMin = inMonth.reduce((a, b) => a + b.price_from, 0);
  const revMax = inMonth.reduce((a, b) => a + Math.max(b.price_to, b.price_from), 0);
  const doneRev = done.reduce((a, b) => a + b.price_from, 0);
  const cancelled = data.bookings.filter((b) => b.status === "cancelled" && b.day.startsWith(month)).length;
  const counts = new Map<string, number>();
  active.forEach((b) => counts.set(b.service_name, (counts.get(b.service_name) ?? 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const max = top[0]?.[1] ?? 1;
  const m = parseDay(today);

  const kpi: [string, string][] = [
    [String(inMonth.length), `այց ${MONTHS[m.getMonth()].replace(/ի$/, "")} ամսին`],
    [String(active.filter((b) => b.day === today).length), "այց այսօր"],
    [String(done.length), "կատարված այս ամիս"],
    [amd(doneRev), "կատարվածների եկամուտ (նվազ.)"],
    [`${amd(revMin)} – ${amd(revMax)}`, "ամսվա սպասվող եկամուտ"],
    [String(cancelled), "չեղարկված այս ամիս"],
  ];

  return (
    <>
      <div className="kpi">{kpi.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
      <div className="card">
        <h3>Ամենապահանջված ծառայությունները</h3>
        {top.length === 0 ? <p className="note">Տվյալներ դեռ չկան։</p> : top.map(([n, c]) => (
          <div key={n} style={{ margin: "10px 0" }}>
            <div className="row" style={{ justifyContent: "space-between" }}><span>{n}</span><b>{c}</b></div>
            <div className="bar"><i style={{ width: `${(c / max) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="note">Եկամուտը հաշվարկվում է ծառայությունների մոտավոր գներով։</p>
    </>
  );
}
