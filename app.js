/*
 * Silicium — moteur du site. Le contenu vient de content.js (window.SITE).
 * Aucune dépendance.
 */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  const LANGS = ["fr", "en", "ar"];
  const LOCALE = { fr: "fr-FR", en: "en-GB", ar: "ar-MA" };
  const state = { lang: "fr", device: null, issue: null, ticket: null, rendered: false };

  const t = (key) => SITE.i18n[state.lang][key] ?? SITE.i18n.fr[key] ?? key;
  const pick = (v) => (v && typeof v === "object" ? v[state.lang] ?? v.fr : v);
  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const money = (n) => n.toLocaleString(LOCALE[state.lang]) + " " + pick(SITE.config.currency);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const device = () => SITE.devices.find((d) => d.id === state.device);
  const issue = () => (device() ? device().issues.find((i) => i.id === state.issue) : null);

  /** « 6 mois », « 1 month », « 12 شهرًا » : l'accord dépend du nombre, surtout en arabe. */
  function months(n) {
    if (state.lang === "en") return n === 1 ? "1 month" : n + " months";
    if (state.lang === "ar") {
      if (n === 1) return "شهر واحد";
      if (n === 2) return "شهران";
      if (n >= 3 && n <= 10) return n + " أشهر";
      return n + " شهرًا";
    }
    return n + " mois";
  }

  /* ---------- Icônes d'appareils (traits simples, décoratifs) ---------- */
  const ICONS = {
    phone: '<rect x="15" y="5" width="18" height="38" rx="3"/><path d="M21 9h6M22 38h4"/>',
    tablet: '<rect x="9" y="7" width="30" height="34" rx="3"/><path d="M22 36h4"/>',
    laptop: '<rect x="10" y="10" width="28" height="19" rx="2"/><path d="M5 35h38l-3-6H8z"/>',
    console: '<path d="M10 19h28a6 6 0 0 1 6 6l-1 8a5 5 0 0 1-8 3l-4-4H17l-4 4a5 5 0 0 1-8-3l-1-8a6 6 0 0 1 6-6z"/><path d="M15 23v6M12 26h6M32 25h.1M35 28h.1"/>'
  };
  const icon = (id) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 48 48");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    s.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[id] || ICONS.phone) + "</g>";
    return s;
  };

  /* ---------- Langue ---------- */
  function initialLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try { const s = localStorage.getItem("silicium-lang"); if (LANGS.includes(s)) return s; } catch (e) {}
    return "fr";
  }

  function setLang(next) {
    state.lang = next;
    try { localStorage.setItem("silicium-lang", next); } catch (e) {}
    const root = document.documentElement;
    root.lang = next;
    root.dir = next === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll("[data-i18n-attr]").forEach((n) => {
      n.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":");
        n.setAttribute(attr, t(key));
      });
    });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === next)));
    document.querySelector(".js-courier").textContent = fill(t("est.modeCourier"), { fee: money(SITE.config.courierFee) });
    renderDevices();
    renderIssues();
    renderReadout();
    renderServices();
    renderTrack();
    renderHours();
    renderReviews();
    renderCredits();
  }

  /* ---------- Estimateur ---------- */
  function renderDevices() {
    const box = document.querySelector(".devices");
    box.replaceChildren();
    SITE.devices.forEach((d) => {
      const id = "d-" + d.id;
      const input = el("input");
      input.type = "radio"; input.name = "device"; input.id = id; input.value = d.id;
      input.checked = state.device === d.id;
      input.addEventListener("change", () => {
        state.device = d.id;
        state.issue = null;
        renderIssues();
        renderReadout();
      });
      const label = el("label", "device");
      label.htmlFor = id;
      label.append(icon(d.id), el("span", null, pick(d.name)));
      box.append(input, label);
    });
  }

  function renderIssues() {
    const box = document.querySelector(".issues");
    box.replaceChildren();
    const d = device();
    if (!d) { box.appendChild(el("p", "est-empty", t("est.pickDevice"))); return; }
    d.issues.forEach((i) => {
      const id = "i-" + d.id + "-" + i.id;
      const input = el("input");
      input.type = "radio"; input.name = "issue"; input.id = id; input.value = i.id;
      input.checked = state.issue === i.id;
      input.addEventListener("change", () => { state.issue = i.id; renderReadout(); });
      const label = el("label", "issue", pick(i.name));
      label.htmlFor = id;
      box.append(input, label);
    });
  }

  /** « 600 – 1 400 DH » : la devise une seule fois, et aucun sens forcé — en arabe le
   *  navigateur ordonne seul « 350 – 1.500 درهم » de droite à gauche. */
  function rangeText(i) {
    if (i.max == null) return fill(t("est.from"), { min: money(i.min) });
    const n = (x) => x.toLocaleString(LOCALE[state.lang]);
    return n(i.min) + " – " + n(i.max) + " " + pick(SITE.config.currency);
  }

  function renderReadout() {
    const box = document.querySelector(".readout");
    const i = issue();
    const range = box.querySelector(".readout-range");
    box.classList.toggle("is-live", !!i);
    box.querySelector("button[type=submit]").disabled = !i;
    if (!i) {
      range.textContent = "— — —";
      box.querySelector(".r-time").textContent = "—";
      box.querySelector(".r-warranty").textContent = "—";
      box.querySelector(".readout-note").textContent = "";
      return;
    }
    range.textContent = rangeText(i);
    box.querySelector(".r-time").textContent = pick(i.time);
    box.querySelector(".r-warranty").textContent = i.warranty ? months(i.warranty) : t("est.noWarranty");
    box.querySelector(".readout-note").textContent = i.note ? pick(i.note) : "";
  }

  function initEstimator() {
    const form = document.querySelector(".estimator");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = device(), i = issue();
      if (!d || !i) return;
      const model = form.elements.model.value.trim();
      const courier = form.elements.mode.value === "courier";
      const msg = fill(t("est.msg"), {
        device: pick(d.name),
        model: model ? fill(t("est.msgModel"), { model }) : "",
        issue: pick(i.name),
        range: rangeText(i),
        mode: t(courier ? "est.msgCourier" : "est.msgShop")
      });
      window.open(waUrl(msg), "_blank", "noopener");
    });
  }

  /* ---------- Services ---------- */
  function renderServices() {
    const ul = document.querySelector(".services");
    ul.replaceChildren();
    SITE.services.forEach((s, n) => {
      const li = el("li", "service chip reveal");
      li.style.setProperty("--i", n);
      if (state.rendered) li.classList.add("is-visible");
      const ref = el("span", "ref mono", s.ref);
      ref.setAttribute("aria-hidden", "true");
      const photo = el("div", "photo");
      photo.setAttribute("aria-hidden", "true");
      if (s.photo) { photo.style.backgroundImage = `url("${s.photo}")`; photo.classList.add("has-image"); }
      const body = el("div", "service-body");
      body.append(el("h3", null, pick(s.name)), el("p", null, pick(s.desc)));
      li.append(ref, photo, body);
      ul.appendChild(li);
    });
    if (!state.rendered) observeReveal(ul.querySelectorAll(".reveal"));
  }

  /* ---------- Suivi ---------- */
  function normalise(raw) {
    const v = raw.trim().toUpperCase().replace(/\s+/g, "");
    if (/^\d+$/.test(v)) return "SIL-" + v;
    return v.replace(/^SIL(?=\d)/, "SIL-");
  }

  function renderTrack() {
    const box = document.querySelector(".track-result");
    box.replaceChildren();
    if (state.ticket == null) return;
    if (state.ticket === "") { box.appendChild(el("p", "track-msg", t("track.empty"))); return; }
    const tk = SITE.tickets.find((x) => x.id === state.ticket);
    if (!tk) { box.appendChild(el("p", "track-msg", t("track.notFound"))); return; }
    const head = el("p", "track-head");
    const id = el("span", "mono", tk.id);
    id.dir = "ltr";
    head.append(id, " · ", pick(tk.device));
    const ol = el("ol", "timeline");
    for (let s = 0; s < 4; s++) {
      const li = el("li", s < tk.step ? "is-done" : s === tk.step ? "is-current" : "is-todo");
      if (s === tk.step) li.setAttribute("aria-current", "step");
      li.append(el("span", "dot"), el("span", "t-label", t("track.s" + s)));
      if (s < tk.step) li.append(el("span", "visually-hidden", " — " + t("track.done")));
      if (s === tk.step) li.append(el("span", "t-state", t("track.current")));
      ol.appendChild(li);
    }
    box.append(head, ol, el("p", "track-note", pick(tk.note)));
  }

  function initTrack() {
    const form = document.querySelector(".track-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.elements.ticket;
      state.ticket = normalise(input.value);
      if (state.ticket) input.value = state.ticket;
      renderTrack();
    });
  }

  /* ---------- Horaires, avis, contact, crédits ---------- */
  function renderHours() {
    const dl = document.querySelector(".hours");
    dl.replaceChildren();
    SITE.hours.forEach((h) => {
      const row = el("div", "hours-row");
      const dd = el("dd", "mono", h.closed ? t("info.closed") : h.open + " – " + h.close);
      if (!h.closed) dd.dir = "ltr";
      row.append(el("dt", null, pick(h.label)), dd);
      dl.appendChild(row);
    });
  }

  function renderReviews() {
    const list = SITE.reviews || [];
    const section = document.getElementById("avis");
    section.hidden = list.length === 0;
    const box = section.querySelector(".reviews");
    box.replaceChildren();
    list.forEach((r) => {
      const q = el("blockquote", "review");
      q.append(el("p", null, pick(r.text)), el("cite", null, r.name));
      box.appendChild(q);
    });
  }

  function waUrl(text) {
    const num = (SITE.config.whatsapp || "").replace(/\D/g, "");
    const base = "https://wa.me/" + num;
    return text ? base + "?text=" + encodeURIComponent(text) : base;
  }

  function initContact() {
    const phone = document.querySelector(".js-phone");
    phone.textContent = SITE.config.phone;
    phone.href = "tel:" + SITE.config.phone.replace(/\s/g, "");
    const mail = document.querySelector(".js-email");
    mail.textContent = SITE.config.email;
    mail.href = "mailto:" + SITE.config.email;
    document.querySelectorAll(".js-wa").forEach((a) => { a.href = waUrl(""); });
    document.querySelector(".js-year").textContent = new Date().getFullYear();
  }

  function renderCredits() {
    const box = document.querySelector(".js-credits");
    box.replaceChildren();
    const credits = SITE.credits || [];
    box.closest(".credits").hidden = credits.length === 0;
    credits.forEach((c, i) => {
      if (i) box.append(" · ");
      const a = el("a", null, c.author);
      a.href = c.url; a.target = "_blank"; a.rel = "noopener";
      box.append(a, " (" + pick(c.license) + ")");
    });
  }

  function initPhotos() {
    const p = SITE.config.photos || {};
    document.querySelectorAll("[data-photo]").forEach((n) => {
      const src = p[n.dataset.photo];
      if (!src) return;
      n.style.backgroundImage = `url("${src}")`;
      n.classList.add("has-image");
    });
  }

  /* ---------- Navigation, apparition ---------- */
  function initNav() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("nav");
    const close = () => { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

    const header = document.querySelector(".site-header");
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const links = [...nav.querySelectorAll("ul a")];
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => a.setAttribute("aria-current", String(a.hash === "#" + en.target.id)));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((a) => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });
  }

  let io = null;
  function observeReveal(items) {
    if (reduced() || !("IntersectionObserver" in window)) {
      items.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    io = io || new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach((n) => io.observe(n));
  }

  initPhotos();
  initContact();
  initNav();
  initEstimator();
  initTrack();
  setLang(initialLang());
  state.rendered = true;
})();
