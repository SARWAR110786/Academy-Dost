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
      const stage = list.closest("[data-show]"); if (stage) stage.dataset.show = t.id.slice(2);
      if (focus) t.focus({ preventScroll: true });
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
    };
    // The first screen shows its pages by itself, once, until somebody touches it.
    if (list.closest("[data-show]") && matchMedia("(prefers-reduced-motion:no-preference)").matches) {
      const stage = list.closest("[data-show]"); let i = 0;
      const next = setInterval(() => { if (document.hidden || stage.matches(":hover") || stage.getBoundingClientRect().bottom < 0) return; i += 1; show(tabs[i % tabs.length]); if (i >= tabs.length) clearInterval(next); }, 3200);
      ["pointerdown", "keydown", "focusin"].forEach((e) => stage.addEventListener(e, () => clearInterval(next), { once: true }));
    }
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

  const send = (form, text) => { const a = document.createElement("a"); a.href = `${form.dataset.wa}?text=${encodeURIComponent(text)}`; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); };
  $("#ask-price").onsubmit = (e) => { e.preventDefault(); const f = e.target; send(f, `Assalam o alaikum. Please send me the price of Academy Dost. Number of students: ${f.size.value}.`); };
  $("#ask-demo").onsubmit = (e) => {
    e.preventDefault(); const f = e.target, al = $("[role=alert]", f), v = (n) => f.elements[n].value.trim();
    const miss = !v("name") ? "name" : !v("institute") ? "institute" : "";
    al.hidden = !miss; if (miss) { al.textContent = miss === "name" ? "Please write your name." : "Please write the name of your institute."; f.elements[miss].focus(); return; }
    send(f, `Assalam o alaikum. I want a free demo of Academy Dost.\nName: ${v("name")}\nInstitute: ${v("institute")}${v("city") ? `\nCity: ${v("city")}` : ""}\nStudents: ${v("size")}`);
  };

  const dock = $(".dock"), hero = $(".hero .acts"), last = $("#demo");
  new IntersectionObserver((es) => { es.forEach((x) => (x.target.seen = x.isIntersecting)); dock.classList.toggle("on", !hero.seen && !last.seen && scrollY > 200); }).observe(hero);
  new IntersectionObserver((es) => { es.forEach((x) => (last.seen = x.isIntersecting)); dock.classList.toggle("on", !hero.seen && !last.seen && scrollY > 200); }).observe(last);

  if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
    const eyes = $$(".friend .ad-eyes");
    addEventListener("pointermove", (e) => eyes.forEach((g) => { const r = g.ownerSVGElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 200); g.setAttribute("transform", `translate(${(x / d) * 9 * k - 3} ${(y / d) * 13 * k + 5})`); }), { passive: true });
  }
})();
