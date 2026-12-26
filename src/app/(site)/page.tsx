import { Download, Smartphone } from "lucide-react";
import { Logo, Mascot, MascotAtWork } from "@/components/logo";
import { INSTITUTE, SITE_URL } from "@/lib/institute";
import { FEATURES, LOGINS, PLANS, QUESTIONS, REGISTERS, SIZES, STEPS, VIDEOS } from "./content";

const MENU = [["Features", "#features"], ["Demo videos", "#videos"], ["The app", "#app"], ["Price", "#price"], ["Questions", "#questions"]];
const PDF = "/site/academy-dost.pdf";
export const metadata = { alternates: { canonical: "/" } };

const LENGTH: Record<string, string> = Object.fromEntries(VIDEOS.map((v) => { const [m, s] = v.time.split(":").map(Number); return [v.id, `PT${m ? `${m}M` : ""}${s}S`]; }));
/** For search engines: what this is, the demo videos and the questions, all as they stand on the page. */
const ABOUT = [{
  "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Academy Dost", applicationCategory: "EducationalApplication", operatingSystem: "Web, Android, iOS",
  description: "Institute management software: fee challans, attendance, quizzes, results and reports.", url: SITE_URL, image: `${SITE_URL}/og-image.png`,
  publisher: { "@type": "Organization", name: "SkillTek", url: "https://theskilltek.com" },
  downloadUrl: `${SITE_URL}/downloads/academy-dost.apk`, areaServed: "PK", inLanguage: "en",
  offers: PLANS.map((p) => ({ "@type": "Offer", name: `${p.name}, ${p.students.toLowerCase()}`, price: p.monthly, priceCurrency: "PKR", description: "Per month", url: `${SITE_URL}/#price` })),
}, ...VIDEOS.map((v) => ({
  "@context": "https://schema.org", "@type": "VideoObject", name: `Academy Dost: ${v.title}`, description: v.text, duration: LENGTH[v.id], uploadDate: "2026-12-24T18:37:00+05:00",
  thumbnailUrl: `${SITE_URL}/site/v-${v.id}${v.id === "full" ? "" : "-d"}.webp`, contentUrl: `${SITE_URL}/site/v-${v.id}${v.id === "full" ? "" : "-d"}.mp4`,
})), {
  "@context": "https://schema.org", "@type": "FAQPage", mainEntity: QUESTIONS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
}];
const HELLO = "Assalam o alaikum. I want to know about Academy Dost for my institute. Please show me a demo and tell me the price.";
const rs = (n: number) => `Rs ${n.toLocaleString("en-US")}`;
const chat = (text: string) => `${INSTITUTE.whatsapp}?text=${encodeURIComponent(text)}`;

export default function Home() {
  return (
    <div className="ad">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT) }} />
      <a className="skip" href="#main">Skip to the page</a>
      <header className="bar">
        <div className="wrap">
          <a href="#top" className="brand" aria-label="Academy Dost, top of the page"><Logo /></a>
          <nav aria-label="Main">{MENU.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
          <a className="login" href="/login">Login</a>
          <a className="btn" href="#demo">Free demo</a>
          <button className="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i /><i /></button>
        </div>
        <nav id="menu" aria-label="Menu" hidden>{[...MENU, ["Login", "/login"]].map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap">
            <div className="say">
              <h1>Your whole institute in your hand</h1>
              <p>Fees, attendance, tests and results in one app for the admin, teachers and students.</p>
              <div className="acts"><a className="btn white" href="#demo">Get a free demo</a><a className="btn line" href="#videos"><Play />Watch it work</a></div>
            </div>
            <div className="scene">
              <div className="disc" />
              <Phone className="one" src="m-a-home" alt="The first page of the admin on a phone: fees, expenses and what is left" first />
              <Phone className="two" src="m-t-att" alt="A teacher marks the attendance of a class on a phone" first tap={[71.5, 88.6]} then="m-t-saved" />
              <Mascot className="friend" />
            </div>
          </div>
        </section>

        <div className="features" id="features">
          {FEATURES.map((f) => (
            <section key={f.id} className={`f-${f.id}`}>
              <div className="wrap">
                <div className="say">
                  <h2>{f.title}</h2>
                  <ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul>
                  {f.video && <a className="see" href="#videos" data-play={f.video}><Play />Watch the video</a>}
                </div>
                <div className="mock">{MOCKS[f.id]}</div>
              </div>
            </section>
          ))}
        </div>

        <section className="swap" id="registers">
          <div className="wrap">
            <div className="top">
              <h2>Put the registers away</h2>
              <div className="picks" role="tablist" aria-label="Registers">{REGISTERS.map((x, i) => <button key={x.id} role="tab" type="button" id={`m-${x.id}`} aria-controls={`q-${x.id}`} aria-selected={i === 0} tabIndex={i ? -1 : 0}>{x.tab}</button>)}</div>
            </div>
            {REGISTERS.map((x, i) => (
              <div className="wipe" key={x.id} role="tabpanel" id={`q-${x.id}`} aria-labelledby={`m-${x.id}`} hidden={i > 0}>
                <Shot name={`now-${x.id}`} alt={`After: ${x.alt}`} />
                <div className="was"><Shot name={`was-${x.id}`} alt="Before: a paper register written by hand, with corrections" /></div>
                <b className="l">Your register</b><b className="r">Academy Dost</b>
                <span className="bar2"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="m9 6-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                <input type="range" min="0" max="100" defaultValue="50" aria-label="Drag to compare the paper register with the portal" />
              </div>
            ))}
          </div>
        </section>

        <section className="videos" id="videos">
          <div className="wrap">
            <h2>See it work before you decide</h2>
            <p className="lead">Start with the full demo, or open the part you want. This is the real portal with sample data.</p>
            <div className="cinema">
              <div className="player wide">
                <video playsInline preload="none" poster="/site/v-full.webp" data-id="full" aria-label="Demo video: The full demo" />
                <button type="button" className="bigplay" aria-label="Play the video"><Play /></button>
              </div>
              <ul>{VIDEOS.map((v, i) => (
                <li key={v.id}><button type="button" data-video={v.id} aria-pressed={i === 0}>
                  <span className="ico"><Play /></span><b>{v.title}</b><small>{v.text}</small><time>{v.time}</time>
                </button></li>
              ))}</ul>
            </div>
          </div>
        </section>

        <section className="logins">
          <div className="wrap">
            <div>
              <h2>Each person gets their own login</h2>
              <dl>{LOGINS.map((l) => <div key={l.role}><dt>{l.role}</dt><dd>{l.text}</dd></div>)}</dl>
            </div>
            <div className="phones">{LOGINS.map((l) => <Phone key={l.role} src={l.image} alt={`The ${l.role.toLowerCase()} portal on a phone`} />)}</div>
          </div>
        </section>

        <section className="app" id="app">
          <div className="wrap">
            <div className="say">
              <h2>Keep it on your phone</h2>
              <p className="lead">Install the app and it opens on your login. No website, no menus.</p>
              <button type="button" className="btn" id="install"><Smartphone />Install the app</button>
              <a className="more" href="/downloads/academy-dost.apk" download="Academy-Dost.apk"><Download />Android app file, 1.3 MB</a>
              <p id="installed" role="status" hidden>The app is on this phone. Open it from your home screen.</p>
              <dl className="steps">
                <div><dt>Android</dt><dd>Open this page in Chrome, tap the three dots, then <b>Install app</b>.</dd></div>
                <div><dt>iPhone</dt><dd>Open this page in Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>.</dd></div>
              </dl>
            </div>
            <div className="mock">
              <div className="ph home" aria-hidden="true"><div>{Array.from({ length: 9 }, (_, i) => <span key={i} />)}{/* eslint-disable-next-line @next/next/no-img-element */}<em><img src="/icons/icon-192.png" alt="" width={192} height={192} />Academy Dost<span className="tap" /></em>{Array.from({ length: 10 }, (_, i) => <span key={i} />)}</div></div>
              <Phone className="two" src="m-login" alt="The app opens on the login page" />
            </div>
          </div>
        </section>

        <section className="price" id="price">
          <div className="wrap">
            <h2>Pay for 10 months, use it for 12.</h2>
            <p className="lead">Every plan has every feature, logins for all your people, help to start and support on WhatsApp.</p>
            <ul className="plans">
              {PLANS.map((p) => (
                <li key={p.name} className={p.name === "Standard" ? "main" : undefined}>
                  <h3>{p.name}</h3><p>{p.students}</p>
                  <p className="sum"><b>{rs(p.monthly)}</b> a month</p>
                  <p className="year"><b>{rs(p.monthly * 10)}</b> a year<span>You save {rs(p.monthly * 2)}</span></p>
                  <a className={p.name === "Standard" ? "btn white" : "btn"} href={chat(`Assalam o alaikum. I want a free demo of Academy Dost for the ${p.name} plan (${p.students.toLowerCase()}).`)} target="_blank" rel="noopener">Start with a free demo</a>
                </li>
              ))}
            </ul>
            <a className="file" href={PDF} download="Academy-Dost-Pitch.pdf"><b>Download the pitch (PDF)</b> Pictures of everything, to read later or send to your partner</a>
          </div>
        </section>

        <section className="about" id="about">
          <div className="wrap">
            <h2>Dost means friend</h2>
            <div>
              <p>An institute is a lot of small jobs: forms, fees, registers, marks, calls. Academy Dost takes those jobs, so teachers can teach and owners can see how things stand.</p>
              <p>We run an institute ourselves in Thatta, Sindh. This portal grew out of the one we use every day.</p>
              <a className="maker" href="https://theskilltek.com">A product by
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/site/skilltek-light.svg" alt="SkillTek" width={3060} height={492} />
              </a>
            </div>
          </div>
        </section>

        <section className="questions" id="questions">
          <div className="wrap"><h2>Questions people ask</h2><div>{QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div>
        </section>

        <section className="demo" id="demo">
          <div className="wrap">
            <div>
              <h2>Get a free demo for your institute</h2>
              <ol>{STEPS.map(([t, x]) => <li key={t}><b>{t}.</b> {x}</li>)}</ol>
              <p className="direct"><a href={chat(HELLO)}>WhatsApp {INSTITUTE.phone}</a><a href="mailto:theskilltek@gmail.com">theskilltek@gmail.com</a></p>
            </div>
            <form id="ask-demo" data-wa={INSTITUTE.whatsapp} noValidate>
              <p role="alert" hidden />
              <label htmlFor="d-name">Your name</label><input id="d-name" name="name" autoComplete="name" maxLength={80} required />
              <label htmlFor="d-inst">Institute, academy or school</label><input id="d-inst" name="institute" autoComplete="organization" maxLength={120} required />
              <label htmlFor="d-city">City</label><input id="d-city" name="city" autoComplete="address-level2" maxLength={60} />
              <label htmlFor="d-size">Number of students</label><select id="d-size" name="size" defaultValue={SIZES[1]}>{SIZES.map((s) => <option key={s}>{s}</option>)}</select>
              <button className="btn" type="submit">Ask for a demo on WhatsApp</button>
            </form>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <a className="maker" href="https://theskilltek.com">Created by
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/skilltek-light.svg" alt="SkillTek" width={3060} height={492} />theskilltek.com
          </a>
          <a href={PDF} download="Academy-Dost-Pitch.pdf">Download the pitch</a><a href="/privacy">Privacy</a><a href="/login">Login</a><p>© Academy Dost</p>
        </div>
      </footer>
      <aside aria-label="WhatsApp"><a className="wa" href={chat(HELLO)} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><WhatsApp /></a></aside>
    </div>
  );
}

/** A picture of the real portal in a phone. With "tap" a finger presses that spot once and the page "then" follows, as in the portal. */
function Phone({ src, alt, className = "", first, tap, then }: { src: string; alt: string; className?: string; first?: boolean; tap?: [number, number]; then?: string }) {
  return (
    <div className={`ph ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/site/${src}.webp`} alt={alt} width={640} height={1385} loading={first ? "eager" : "lazy"} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {then && <img className="then" src={`/site/${then}.webp`} alt="" width={640} height={1385} loading={first ? "eager" : "lazy"} />}
      {tap && <span className="tap" style={{ left: `${tap[0]}%`, top: `${tap[1]}%` }} />}
    </div>
  );
}

function Win({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <div className="win"><img src={`/site/${src}.webp`} alt={alt} width={1500} height={938} loading="lazy" /></div>;
}

function Shot({ name, alt }: { name: string; alt: string }) {
  return (
    <picture>
      <source media="(max-width:700px)" srcSet={`/site/${name}-phone.webp`} width={780} height={1000} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/site/${name}.webp`} alt={alt} width={1280} height={800} loading="lazy" draggable={false} />
    </picture>
  );
}

const MOCKS = {
  fees: <><Win src="w-a-fees" alt="Fee challans of every student with what is paid and what is due" /><Phone src="m-a-paid" alt="A challan on a phone with the Mark as paid button" tap={[29.5, 55.7]} then="m-a-done" /></>,
  attendance: <><Phone className="one" src="m-t-att" alt="A teacher marks students present or absent" tap={[71.5, 88.6]} then="m-t-saved" /><Phone className="two" src="m-s-att" alt="A student sees their own attendance, day by day" /></>,
  tests: <><Win src="w-a-perf" alt="The ten best students of a course, ranked by quizzes, tests and attendance" /><MascotAtWork className="winner" /></>,
  admissions: <><Win src="w-a-forms" alt="Admission forms with name, phone, course and status" /><Phone src="m-form" alt="The admission form of the institute on a phone" /></>,
  control: <><Win src="w-a-report" alt="Monthly finance report with fees received, expenses and what is left" /><Phone src="m-a-activity" alt="The record of who added, changed or deleted something" /></>,
};

function WhatsApp() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6c-2 0-3.900-.55-5.550-1.550l-.4-.24-3.900 1.020 1.040-3.800-.26-.4A10.600 10.600 0 1 1 16 26.600Zm5.900-7.900c-.32-.16-1.900-.94-2.200-1.050-.3-.1-.5-.16-.72.16-.2.32-.82 1.050-1 1.260-.19.2-.37.24-.7.08-.32-.16-1.360-.5-2.600-1.600a9.700 9.700 0 0 1-1.800-2.230c-.19-.32-.02-.5.14-.66.15-.14.33-.37.490-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.740-.99-2.380-.26-.62-.52-.54-.72-.55h-.62c-.21 0-.56.08-.85.4-.29.32-1.120 1.090-1.120 2.660s1.150 3.090 1.310 3.300c.16.21 2.260 3.450 5.470 4.840.76.33 1.360.53 1.830.68.77.24 1.470.21 2.020.13.62-.09 1.900-.78 2.170-1.530.27-.75.27-1.390.19-1.530-.08-.13-.29-.21-.61-.37Z" /></svg>;
}

function Play() {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6Z" fill="currentColor" /></svg>;
}
