import { createClient } from "@/lib/supabase/server";
import type { Announcement, DayOff, Review, ScheduleDay, Service, Settings } from "./types";

export async function loadPublicData() {
  const sb = await createClient();
  const [settings, services, schedule, daysOff, news, reviews] = await Promise.all([
    sb.from("settings").select("*").eq("id", 1).single(),
    sb.from("services").select("*").eq("active", true).order("sort").order("created_at"),
    sb.from("schedule").select("*").order("weekday"),
    sb.from("days_off").select("*"),
    sb.from("announcements").select("*").eq("active", true).order("day", { ascending: false }),
    sb.from("reviews").select("*").eq("approved", true).order("created_at", { ascending: false }),
  ]);
  return {
    settings: settings.data as Settings | null,
    services: (services.data ?? []) as Service[],
    schedule: (schedule.data ?? []) as ScheduleDay[],
    daysOff: (daysOff.data ?? []) as DayOff[],
    news: (news.data ?? []) as Announcement[],
    reviews: (reviews.data ?? []) as Review[],
  };
}
