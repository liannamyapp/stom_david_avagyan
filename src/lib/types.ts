export type Settings = {
  id: number; name: string; role: string; about: string; phone: string; address: string; email: string;
  slot_step: number; break_start: string | null; break_end: string | null; horizon_days: number; min_notice_minutes: number;
};
export type Service = {
  id: string; name: string; description: string; price_from: number; price_to: number;
  duration_min: number; active: boolean; sort: number;
};
export type ScheduleDay = { weekday: number; is_working: boolean; start_time: string; end_time: string };
export type DayOff = { day: string; note: string };
export type BookingStatus = "new" | "confirmed" | "done" | "cancelled";
export type Booking = {
  id: string; code: string; service_id: string | null; service_name: string; price_from: number; price_to: number;
  duration_min: number; day: string; start_time: string; patient_name: string; phone: string; note: string;
  status: BookingStatus; cancelled_by: string | null; source: string; created_at: string;
};
export type Announcement = { id: string; kind: "news" | "greeting" | "promo"; title: string; body: string; day: string; active: boolean };
export type Review = { id: string; author: string; body: string; stars: number; approved: boolean; reply: string; created_at: string };
export type Busy = { day: string; start_time: string; duration_min: number };
