import { select } from "./rest";
import type { Announcement, DayOff, Review, ScheduleDay, Service, Settings } from "./types";

const opts = { next: { revalidate: 60, tags: ["public"] } };

export async function loadPublicData() {
  try {
    const [settings, services, schedule, daysOff, news, reviews] = await Promise.all([
      select<Settings[]>("settings?id=eq.1&select=*", opts),
      select<Service[]>("services?active=eq.true&select=*&order=sort,created_at", opts),
      select<ScheduleDay[]>("schedule?select=*&order=weekday", opts),
      select<DayOff[]>("days_off?select=*", opts),
      select<Announcement[]>("announcements?active=eq.true&select=*&order=day.desc", opts),
      select<Review[]>("reviews?approved=eq.true&select=*&order=created_at.desc", opts),
    ]);
    return { settings: settings[0] ?? null, services, schedule, daysOff, news, reviews };
  } catch {
    return { settings: null, services: [], schedule: [], daysOff: [], news: [], reviews: [] };
  }
}
