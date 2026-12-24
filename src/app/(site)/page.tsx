import { Logo, MascotAtWork } from "@/components/logo";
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
            <div className="acts"><a className="btn" href="#demo">Get a free demo</a><a className="btn line" href="#videos"><Play />Watch it work</a></div>
          </div>
          <div className="desk">
            <div className="stage wrap" data-show={SCREENS[0].id}>
              <MascotAtWork className="friend" />
              <div className="tabs" role="tablist" aria-label="Pages of the portal">{SCREENS.map((s, i) => <button key={s.id} role="tab" type="button" id={`t-${s.id}`} aria-controls={`p-${s.id}`} aria-selected={i === 0} tabIndex={i ? -1 : 0}>{s.tab}</button>)}</div>
              <div className="screen">
                {SCREENS.map((s, i) => (
                  <div key={s.id} role="tabpanel" id={`p-${s.id}`} aria-labelledby={`t-${s.id}`} hidden={i > 0}>
                    <picture>
                      <source media="(max-width:700px)" srcSet={`/site/${s.image}-phone.webp`} width={780} height={1240} />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/site/${s.image}.webp`} alt={s.alt} width={1700} height={1020} loading={i ? "lazy" : "eager"} />
                    </picture>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="phone" src={`/site/${s.image}-phone.webp`} alt="" width={780} height={1240} loading={i ? "lazy" : "eager"} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="swap">
          <div className="wrap">
            <h2>Put the registers away</h2>
            <dl>{SWAPS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          </div>
        </section>

        <section className="features" id="features">
          <div className="wrap">
            <h2>What it does for you</h2>
            <p className="lead">Pick a part of your work and see how the portal does it.</p>
            <div className="picks" role="tablist" aria-label="Parts of the portal">{FEATURES.map((f, i) => <button key={f.piece} role="tab" type="button" id={`m-${f.piece}`} aria-controls={`q-${f.piece}`} aria-selected={i === 0} tabIndex={i ? -1 : 0}>{f.tab}</button>)}</div>
            {FEATURES.map((f, i) => (
              <div className="part" key={f.piece} role="tabpanel" id={`q-${f.piece}`} aria-labelledby={`m-${f.piece}`} hidden={i > 0}>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.say}</p>
                  <ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul>
                  {f.video && <a className="see" href="#videos" data-play={f.video}><Play />Watch the video</a>}
                </div>
                <figure className={f.piece}>
                  <picture>
                    {f.piece !== "challan" && <source media="(max-width:700px)" srcSet={`/site/piece-${f.piece}-phone.webp`} />}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/site/piece-${f.piece}.webp`} alt={f.alt} />
                  </picture>
                </figure>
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
            <div className="phones">{LOGINS.map((l) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={l.role} src={`/site/${l.image}.webp`} alt={`The ${l.role.toLowerCase()} portal on a phone`} width={780} height={1240} loading="lazy" />
            ))}</div>
          </div>
        </section>

        <section className="price" id="price">
          <div className="wrap">
            <div>
              <h2>One price, every feature</h2>
              <p className="lead">There are no locked features. You pay by the number of students, so a small academy pays less than a big one.</p>
              <ul className="ticks"><li>Everything you see on this page</li><li>Logins for all your teachers and students</li><li>Help to start and to bring your student list</li><li>Support on WhatsApp</li></ul>
              <a className="file" href={PDF} download="Academy-Dost-Pitch.pdf"><b>Download the pitch (PDF)</b> What it is, how it works and how to start, to read later or send to your partner</a>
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

      <footer>
        <div className="wrap">
          <a className="maker" href="https://theskilltek.com">Created by
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/skilltek-dark.svg" alt="SkillTek" width={3060} height={492} />theskilltek.com
          </a>
          <a href={PDF} download="Academy-Dost-Pitch.pdf">Download the pitch</a><a href="/login">Login</a><p>© Academy Dost</p>
        </div>
      </footer>
      <nav className="dock" aria-label="Quick contact"><a className="btn" href="#demo">Free demo</a><a className="btn dark" href={chat("Assalam o alaikum. I want to know about Academy Dost.")}>WhatsApp</a></nav>
    </div>
  );
}

function Play() {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6Z" fill="currentColor" /></svg>;
}
