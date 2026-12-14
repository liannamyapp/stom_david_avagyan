import Image from "next/image";
import { loadPublicData } from "@/lib/data";
import { KIND, WD_FULL, hhmm, niceDay, priceRange } from "@/lib/format";
import BookingWizard from "@/components/BookingWizard";
import ReviewForm from "@/components/ReviewForm";

export const revalidate = 60;

export default async function Home() {
  const { settings, services, schedule, daysOff, news, reviews } = await loadPublicData();
  if (!settings) {
    return (
      <main className="w" style={{ padding: "80px 20px" }}>
        <h1>Կայքը կարգավորվում է</h1>
        <p className="note">Տվյալների բազան դեռ միացված չէ։ Տես README.md-ի քայլերը։</p>
      </main>
    );
  }
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.stars, 0) / reviews.length : 0;
  const order = [1, 2, 3, 4, 5, 6, 0];

  return (
    <>
      <nav className="nav">
        <div className="w">
          <a className="logo" href="#top"><b>ԴԱ</b><span>{settings.name}</span></a>
          <div className="links">
            <a href="#services">Ծառայություններ</a><a href="#book">Հերթագրում</a>
            <a href="#news">Նորություններ</a><a href="#reviews">Կարծիքներ</a><a href="#contact">Կապ</a>
          </div>
          <a className="btn s" href="#book">Հերթագրվել</a>
        </div>
      </nav>

      <main>
      <section className="hero" id="top">
        <div className="w">
          <div style={{ padding: "40px 0" }}>
            <div className="role">{settings.role}</div>
            <h1>{settings.name}</h1>
            <p>{settings.about}</p>
            <div className="cta">
              <a className="btn" href="#book">Ամրագրել այցը առցանց</a>
              <a className="btn g" href="#services">Ծառայություններ և գներ</a>
            </div>
            <div className="facts">
              <div><b>{services.length}</b>ծառայություն</div>
              <div><b>{reviews.length ? `${avg.toFixed(1)} ★` : "Նոր"}</b>հիվանդների գնահատական</div>
              <div><b>24/7</b>առցանց հերթագրում</div>
            </div>
          </div>
          <div className="ph">
            <Image src="/doctor.jpg" alt={settings.name} width={720} height={716} priority fetchPriority="high" sizes="(max-width: 820px) 92vw, 600px" quality={70} />
          </div>
        </div>
      </section>

      {news.length > 0 && (
        <div className="ann"><div className="w">
          {news.map((n) => (
            <div className="it" key={n.id}><span className="tag">{KIND[n.kind]}</span><span>{n.title}</span></div>
          ))}
        </div></div>
      )}

      <section id="services"><div className="w">
        <h2>Ծառայություններ և մոտավոր գներ</h2>
        <p className="note">Վերջնական արժեքը որոշվում է զննումից հետո։</p>
        <div className="svc">
          {services.map((s) => (
            <div className="c" key={s.id}>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <div className="pr">{priceRange(s.price_from, s.price_to)}</div>
              <span className="note">≈ {s.duration_min} րոպե</span>
              <a className="btn s" href={`?service=${s.id}#book`}>Հերթագրվել<span className="vh">․ {s.name}</span></a>
            </div>
          ))}
        </div>
      </div></section>

      <section id="book" className="book"><div className="w">
        <h2>Առցանց հերթագրում</h2>
        <p className="note">Ընտրեք ծառայությունը, ազատ օրն ու ժամը։ Զբաղված ժամերը ցուցադրված չեն։</p>
        <BookingWizard settings={settings} services={services} schedule={schedule} daysOff={daysOff} />
      </div></section>

      <section id="news"><div className="w">
        <h2>Հայտարարություններ և շնորհավորանքներ</h2>
        {news.length ? (
          <div className="news">
            {news.map((n) => (
              <article key={n.id} className={n.kind}>
                <span className="k">{KIND[n.kind]}</span>
                <h3>{n.title}</h3>
                <p>{n.body}</p>
                <time>{niceDay(n.day)}</time>
              </article>
            ))}
          </div>
        ) : <p className="note">Այս պահին հայտարարություններ չկան։</p>}
      </div></section>

      <section id="reviews" className="reviews"><div className="w">
        <h2>Հիվանդների կարծիքներ</h2>
        <div className="rv">
          <div>
            <div className="row" style={{ gap: 16, marginBottom: 16 }}>
              <div className="big">{reviews.length ? avg.toFixed(1) : "—"}</div>
              <div>
                <div className="stars">{"★".repeat(Math.round(avg))}{"☆".repeat(5 - Math.round(avg))}</div>
                <div className="note">{reviews.length ? `${reviews.length} կարծիք` : "Դեռ կարծիքներ չկան․ եղեք առաջինը"}</div>
              </div>
            </div>
            <div className="rvl">
              {reviews.map((r) => (
                <div className="r" key={r.id}>
                  <div className="row" style={{ justifyContent: "space-between" }}><b>{r.author}</b><span className="stars">{"★".repeat(r.stars)}</span></div>
                  <p style={{ margin: "6px 0 0" }}>{r.body}</p>
                  {r.reply && <p className="note" style={{ marginTop: 8 }}>Բժշկի պատասխանը․ {r.reply}</p>}
                </div>
              ))}
            </div>
          </div>
          <ReviewForm />
        </div>
      </div></section>

      </main>

      <footer id="contact"><div className="w">
        <div>
          <h3>Կապ</h3>
          {settings.phone && <div>Հեռ․ <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></div>}
          {settings.address && <div>Հասցե․ {settings.address}</div>}
          {settings.email && <div>Էլ․ փոստ․ <a href={`mailto:${settings.email}`}>{settings.email}</a></div>}
        </div>
        <div>
          <h3>Աշխատանքային ժամեր</h3>
          <div className="hrs">
            {order.map((i) => {
              const w = schedule.find((s) => s.weekday === i);
              return [<span key={`a${i}`}>{WD_FULL[i]}</span>,
                <span key={`b${i}`}>{w?.is_working ? `${hhmm(w.start_time)} – ${hhmm(w.end_time)}` : "Հանգստյան օր"}</span>];
            })}
          </div>
        </div>
        <div>
          <h3>{settings.name}</h3>
          <p style={{ margin: 0 }}>Առցանց հերթագրում 24/7։ Այցը հաստատվում է հեռախոսազանգով։</p>
          <p className="note" style={{ color: "#7d8b95", marginTop: 18 }}>© {new Date().getFullYear()} {settings.name}</p>
        </div>
      </div></footer>
    </>
  );
}
