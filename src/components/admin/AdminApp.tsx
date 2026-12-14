"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Announcement, Booking, DayOff, Review, ScheduleDay, Service, Settings } from "@/lib/types";
import BookingsTab from "./BookingsTab";
import StatsTab from "./StatsTab";
import ServicesTab from "./ServicesTab";
import ScheduleTab from "./ScheduleTab";
import NewsTab from "./NewsTab";
import ReviewsTab from "./ReviewsTab";
import SettingsTab from "./SettingsTab";

export type AdminData = {
  settings: Settings | null; services: Service[]; schedule: ScheduleDay[]; daysOff: DayOff[];
  bookings: Booking[]; news: Announcement[]; reviews: Review[];
};
export type TabProps = { data: AdminData; reload: () => Promise<void>; sb: ReturnType<typeof createClient>; flash: (m: string) => void };

const TABS = [
  ["bookings", "Գրանցումներ"], ["stats", "Վիճակագրություն"], ["services", "Ծառայություններ և գներ"],
  ["schedule", "Գրաֆիկ և ազատ օրեր"], ["news", "Հայտարարություններ"], ["reviews", "Կարծիքներ"], ["settings", "Կարգավորումներ"],
] as const;
type Tab = (typeof TABS)[number][0];

export default function AdminApp({ email }: { email: string }) {
  const sb = useMemo(() => createClient(), []);
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("bookings");
  const [msg, setMsg] = useState("");
  const [data, setData] = useState<AdminData>({ settings: null, services: [], schedule: [], daysOff: [], bookings: [], news: [], reviews: [] });

  const reload = useCallback(async () => {
    const [s, sv, sc, off, b, n, r] = await Promise.all([
      sb.from("settings").select("*").eq("id", 1).single(),
      sb.from("services").select("*").order("sort").order("created_at"),
      sb.from("schedule").select("*").order("weekday"),
      sb.from("days_off").select("*").order("day"),
      sb.from("bookings").select("*").order("day", { ascending: false }).order("start_time").limit(2000),
      sb.from("announcements").select("*").order("day", { ascending: false }),
      sb.from("reviews").select("*").order("created_at", { ascending: false }),
    ]);
    setData({
      settings: s.data as Settings, services: (sv.data ?? []) as Service[], schedule: (sc.data ?? []) as ScheduleDay[],
      daysOff: (off.data ?? []) as DayOff[], bookings: (b.data ?? []) as Booking[], news: (n.data ?? []) as Announcement[],
      reviews: (r.data ?? []) as Review[],
    });
  }, [sb]);

  // Փոփոխությունից հետո թարմացնում ենք նաև հանրային էջը
  const reloadAndPublish = useCallback(async () => {
    await reload();
    fetch("/api/revalidate", { method: "POST" }).catch(() => {});
  }, [reload]);

  useEffect(() => {
    reload();
    const t = setInterval(reload, 60_000);
    return () => clearInterval(t);
  }, [reload]);

  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };
  async function logout() { await sb.auth.signOut(); router.replace("/admin/login"); router.refresh(); }

  const props: TabProps = { data, reload: reloadAndPublish, sb, flash };
  const newCount = data.bookings.filter((b) => b.status === "new").length;
  const pendingRv = data.reviews.filter((r) => !r.approved).length;

  return (
    <main className="adm">
      <div className="ah"><div className="w">
        <b style={{ marginInlineEnd: "auto" }}>Կառավարման վահանակ</b>
        <span className="note" style={{ color: "#9fb0ba" }}>{email}</span>
        <a className="btn s" href="/" target="_blank" rel="noreferrer">Կայք</a>
        <button className="btn s g" style={{ color: "#fff" }} onClick={logout}>Ելք</button>
      </div></div>
      <div className="w" style={{ paddingBottom: 60 }}>
        <div className="tabs">
          {TABS.map(([k, v]) => (
            <button key={k} className={k === tab ? "on" : ""} onClick={() => setTab(k)}>
              {v}{k === "bookings" && newCount ? ` (${newCount})` : ""}{k === "reviews" && pendingRv ? ` (${pendingRv})` : ""}
            </button>
          ))}
        </div>
        {msg && <p className="card" style={{ borderColor: "var(--ok)" }}>{msg}</p>}
        {tab === "bookings" && <BookingsTab {...props} />}
        {tab === "stats" && <StatsTab {...props} />}
        {tab === "services" && <ServicesTab {...props} />}
        {tab === "schedule" && <ScheduleTab {...props} />}
        {tab === "news" && <NewsTab {...props} />}
        {tab === "reviews" && <ReviewsTab {...props} />}
        {tab === "settings" && <SettingsTab {...props} />}
      </div>
    </main>
  );
}
