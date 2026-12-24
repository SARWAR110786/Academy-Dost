// Small behaviours of the product website: menu, tabs, videos and the two WhatsApp forms.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $(".ad"); if (!root || root.dataset.ready) return; root.dataset.ready = "1";
  const burger = $(".burger"), menu = $("#menu");
  const open = (v) => { menu.hidden = !v; burger.setAttribute("aria-expanded", v); };
  burger.onclick = () => open(menu.hidden);
  menu.onclick = (e) => e.target.closest("a") && open(false);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { open(false); burger.focus(); } });

  $$("[role=tablist]").forEach((list) => {
    const tabs = $$("[role=tab]", list);
    const show = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
      if (focus) t.focus({ preventScroll: true });
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
    };
    tabs.forEach((t, i) => { t.onclick = () => show(t); t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); } }; });
  });

  const video = $(".player video"), box = $(".player"), phone = matchMedia("(max-width:700px)");
  const file = (id, ext) => `${root.dataset.base || "/site/"}v-${id}${id === "full" ? "" : phone.matches ? "-p" : "-d"}.${ext}`;
  const load = (id, play) => {
    video.dataset.id = id; box.classList.toggle("wide", id === "full"); video.poster = file(id, "webp");
    const b = $(`[data-video=${id}]`); $$("[data-video]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    video.setAttribute("aria-label", "Demo video: " + $("b", b).textContent); box.classList.toggle("on", !!play); video.controls = !!play;
    if (play) { video.src = file(id, "mp4"); video.play().catch(() => {}); } else { video.removeAttribute("src"); video.load(); }
  };
  load("full"); phone.addEventListener("change", () => load(video.dataset.id));
  $(".bigplay").onclick = () => load(video.dataset.id, true);
  $$("[data-video]").forEach((b) => (b.onclick = () => { load(b.dataset.video, true); const r = box.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight + 200) box.scrollIntoView({ block: "center" }); }));

  $$("[data-play]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); load(a.dataset.play, true); box.scrollIntoView({ block: "center" }); }));

  let sent = 0; // a double tap opens WhatsApp once
  const send = (form, text) => { if (Date.now() - sent < 1500) return; sent = Date.now(); const a = document.createElement("a"); a.href = `${form.dataset.wa}?text=${encodeURIComponent(text)}`; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); };
  $("#ask-price").onsubmit = (e) => { e.preventDefault(); const f = e.target; send(f, `Assalam o alaikum. Please send me the price of Academy Dost. Number of students: ${f.size.value}.`); };
  $("#ask-demo").onsubmit = (e) => {
    e.preventDefault(); const f = e.target, al = $("[role=alert]", f), v = (n) => f.elements[n].value.trim();
    const miss = !v("name") ? "name" : !v("institute") ? "institute" : "";
    al.hidden = !miss; if (miss) { al.textContent = miss === "name" ? "Please write your name." : "Please write the name of your institute."; f.elements[miss].focus(); return; }
    send(f, `Assalam o alaikum. I want a free demo of Academy Dost.\nName: ${v("name")}\nInstitute: ${v("institute")}${v("city") ? `\nCity: ${v("city")}` : ""}\nStudents: ${v("size")}`);
  };

  // The register and the portal: the line follows the hand. It moves once by itself, so people see that it can move.
  $$(".wipe").forEach((w) => { const r = $("input", w); r.oninput = () => { w.dataset.used = "1"; w.style.setProperty("--at", r.value + "%"); }; });
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, first = $(".wipe");
  if (!calm) new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const r = $("input", first), t0 = performance.now(); const step = (t) => { if (first.dataset.used) return; const k = Math.min(1, (t - t0) / 2200), v = 50 + Math.sin(k * Math.PI * 2) * 32 * (1 - k * .25); first.style.setProperty("--at", v + "%"); r.value = v; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { threshold: .5 }).observe(first);

  // Each picture plays its little story once, when people reach it.
  if (!calm) {
    const go = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { go.unobserve(x.target); x.target.classList.replace("wait", "play"); } }), { threshold: .35 });
    $$(".mock,.phones").forEach((m) => { if (m.getBoundingClientRect().top > innerHeight * .8) { m.classList.add("wait"); go.observe(m); } });
  }

  // The app. Chrome lets us open its own install window; other browsers have the two steps on the page.
  let ask; const install = $("#install"), done = $("#installed");
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ask = e; });
  addEventListener("appinstalled", () => { done.hidden = false; install.hidden = true; });
  install.onclick = async () => { if (ask) { ask.prompt(); await ask.userChoice; ask = null; return; } const s = $(".steps"); s.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); s.classList.add("look"); setTimeout(() => s.classList.remove("look"), 1600); };

  if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
    const eyes = $$(".friend .ad-eyes");
    addEventListener("pointermove", (e) => eyes.forEach((g) => { const r = g.ownerSVGElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 200); g.setAttribute("transform", `translate(${(x / d) * 9 * k - 3} ${(y / d) * 13 * k + 5})`); }), { passive: true });
  }
})();
