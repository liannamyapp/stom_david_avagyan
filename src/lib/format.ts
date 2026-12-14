export const MONTHS = ["հունվարի","փետրվարի","մարտի","ապրիլի","մայիսի","հունիսի","հուլիսի","օգոստոսի","սեպտեմբերի","հոկտեմբերի","նոյեմբերի","դեկտեմբերի"];
export const WD_SHORT = ["Կիր","Երկ","Երք","Չրք","Հնգ","Ուրբ","Շբթ"];
export const WD_FULL = ["Կիրակի","Երկուշաբթի","Երեքշաբթի","Չորեքշաբթի","Հինգշաբթի","Ուրբաթ","Շաբաթ"];
export const STATUS = { new: "Նոր", confirmed: "Հաստատված", done: "Կատարված", cancelled: "Չեղարկված" } as const;
export const KIND = { news: "Հայտարարություն", greeting: "Շնորհավորանք", promo: "Ակցիա" } as const;

const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDay = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const fromMin = (n: number) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
export const hhmm = (t: string | null | undefined) => (t ? t.slice(0, 5) : "");
export const niceDay = (s: string) => { const d = parseDay(s); return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${WD_FULL[d.getDay()]}`; };
export const amd = (n: number) => `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ֏`;
export const priceRange = (from: number, to: number) => (to > from ? `${amd(from)} – ${amd(to)}` : amd(from));

/** Երևանի ժամանակով այսօրվա ամսաթիվը և րոպեն */
export function yerevanNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Yerevan", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  return { day: `${g("year")}-${g("month")}-${g("day")}`, minutes: Number(g("hour")) * 60 + Number(g("minute")) };
}
