import { Logo, Mascot } from "@/components/logo";
import { INSTITUTE } from "@/lib/institute";
import { FEATURES, LOGINS, QUESTIONS, SCREENS, SIZES, STEPS, SWAPS, VIDEOS } from "./content";

const MENU = [["Features", "#features"], ["Demo videos", "#videos"], ["Price", "#price"], ["About", "#about"], ["Questions", "#questions"]];
const PDF = "/site/academy-dost.pdf";
const chat = (text: string) => `${INSTITUTE.whatsapp}?text=${encodeURIComponent(text)}`;

export default function Home() {
  return (
    <div className="ad">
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
            <h1>Run your whole institute from one portal</h1>
            <p>Students, fees, attendance, tests and results in one place. Your staff do less paperwork, and you see everything from your phone.</p>
            <div className="acts"><a className="btn white" href="#demo">Get a free demo</a><a className="btn line" href="#videos"><Play />Watch it work</a></div>
          </div>
          <div className="stage wrap">
            <Mascot onBlue className="friend" />
            <div className="tabs" role="tablist" aria-label="Pages of the portal">{SCREENS.map((s, i) => <button key={s.id} role="tab" type="button" id={`t-${s.id}`} aria-controls={`p-${s.id}`} aria-selected={i === 0} tabIndex={i ? -1 : 0}>{s.tab}</button>)}</div>
            <div className="screen">
              {SCREENS.map((s, i) => (
                <div key={s.id} role="tabpanel" id={`p-${s.id}`} aria-labelledby={`t-${s.id}`} hidden={i > 0}>
                  <picture>
                    <source media="(max-width:700px)" srcSet={`/site/${s.image}-phone.webp`} width={780} height={1240} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/site/${s.image}.webp`} alt={s.alt} width={1700} height={1020} loading={i ? "lazy" : "eager"} />
                  </picture>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="swap">
          <div className="wrap">
            <h2>Put the registers away</h2>
            <dl>{SWAPS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          </div>
        </section>

        <section className="videos" id="videos">
          <div className="wrap">
            <h2>See it work before you decide</h2>
            <p className="lead">Short videos of the real portal, recorded with sample data. No sound needed.</p>
            <div className="cinema">
              <div className="player">
                <video controls muted playsInline preload="none" poster="/site/v-student-d.webp" data-id="student" aria-label="Demo video: Add a student" />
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

        <section className="features" id="features">
          <div className="wrap">
            <h2>Everything an institute does in a day</h2>
            <div className="sets">{FEATURES.map((f) => <div key={f.title}><h3>{f.title}</h3><ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
              <div className="pdf"><h3>Read it later</h3><p>Features, how it starts and how the price works, on two pages. Send it to your partner or principal.</p><a className="btn" href={PDF} download="Academy-Dost.pdf">Download the PDF</a></div>
            </div>
          </div>
        </section>

        <section className="logins">
          <div className="wrap">
            <h2>Three logins, made for the phone</h2>
            <ul>{LOGINS.map((l) => (
              <li key={l.role}>
                <div><h3>{l.role}</h3><p><b>{l.line}.</b> {l.text}</p></div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/site/${l.image}.webp`} alt={`The ${l.role.toLowerCase()} portal on a phone`} width={780} height={1240} loading="lazy" />
              </li>
            ))}</ul>
          </div>
        </section>

        <section className="price" id="price">
          <div className="wrap">
            <div>
              <h2>One price, every feature</h2>
              <p className="lead">There are no locked features. You pay by the number of students, so a small academy pays less than a big one.</p>
              <ul className="ticks"><li>All features on this page</li><li>Logins for all your teachers and students</li><li>Help to start and to bring your student list</li><li>Support on WhatsApp</li></ul>
            </div>
            <form id="ask-price" data-wa={INSTITUTE.whatsapp}>
              <fieldset><legend>How many students do you have?</legend>
                <div className="sizes">{SIZES.map((s, i) => <label key={s}><input type="radio" name="size" value={s} defaultChecked={i === 1} /><span>{s}</span></label>)}</div>
              </fieldset>
              <button className="btn" type="submit">Get my price on WhatsApp</button>
              <p>It opens WhatsApp with your message ready. You press send.</p>
            </form>
          </div>
        </section>

        <section className="start">
          <div className="wrap"><h2>From paper to portal in three steps</h2><ol>{STEPS.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ol></div>
        </section>

        <section className="about" id="about">
          <div className="wrap">
            <Mascot className="friend" />
            <div>
              <h2>Dost means friend</h2>
              <p>An institute is a lot of small jobs: forms, fees, registers, marks, calls. Academy Dost takes those jobs, so teachers can teach and owners can see how things stand.</p>
              <p>It is made and managed by <a href="https://theskilltek.com">SkillTek</a> in Thatta, Sindh. We run an institute ourselves, and this portal grew out of the one we use every day.</p>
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
              <p>Tell us your name and your institute. We reply on WhatsApp and show you the portal.</p>
              <p className="direct"><a href={chat("Assalam o alaikum. I want to know about Academy Dost.")}>WhatsApp {INSTITUTE.phone}</a><a href="mailto:theskilltek@gmail.com">theskilltek@gmail.com</a></p>
            </div>
            <form id="ask-demo" data-wa={INSTITUTE.whatsapp} noValidate>
              <p role="alert" hidden />
              <label htmlFor="d-name">Your name</label><input id="d-name" name="name" autoComplete="name" required />
              <label htmlFor="d-inst">Institute, academy or school</label><input id="d-inst" name="institute" autoComplete="organization" required />
              <label htmlFor="d-city">City</label><input id="d-city" name="city" autoComplete="address-level2" />
              <label htmlFor="d-size">Number of students</label><select id="d-size" name="size" defaultValue={SIZES[1]}>{SIZES.map((s) => <option key={s}>{s}</option>)}</select>
              <button className="btn" type="submit">Ask for a demo on WhatsApp</button>
            </form>
          </div>
        </section>
      </main>

      <footer><div className="wrap"><p>© Academy Dost. Managed by SkillTek.</p><a href={PDF} download="Academy-Dost.pdf">PDF</a><a href="https://theskilltek.com">SkillTek Institute</a><a href="/login">Login</a></div></footer>
      <div className="dock"><a className="btn" href="#demo">Free demo</a><a className="btn dark" href={chat("Assalam o alaikum. I want to know about Academy Dost.")}>WhatsApp</a></div>
    </div>
  );
}

function Play() {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6Z" fill="currentColor" /></svg>;
}
