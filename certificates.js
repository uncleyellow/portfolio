import { CERTIFICATES, CERT_CATEGORIES, CERT_UI } from "./constants/certificates.js";
import { CONFIG } from "./constants/constants.js";

/* ── S: each class has ONE reason to change ─────────────────────────────── */

/** Data access. Swap for an API-backed repo without touching the rest (D). */
class CertificateRepository {
  constructor(items) { this.items = items; }
  all() { return this.items; }
  byCategory(category) {
    return category === "all" ? this.items : this.items.filter(c => c.category === category);
  }
  categories() { return [...new Set(this.items.map(c => c.category))]; }
}

/** Language state only. */
class LanguageService {
  constructor(storage, ui, fallback) {
    this.storage = storage; this.ui = ui; this.fallback = fallback;
  }
  get lang() {
    const saved = this.storage.getItem("lang");
    return this.ui[saved] ? saved : this.fallback;
  }
  set lang(value) { this.storage.setItem("lang", value); }
  t() { return this.ui[this.lang]; }
}

const escapeHTML = (v = "") => String(v)
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;").replaceAll("'", "&#39;");

/** Pure formatting helpers. */
const fmtDate = (iso, lang) => {
  if (!iso) return "";
  if (/^\d{4}$/.test(iso)) return iso;
  return new Date(iso).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US",
    { year: "numeric", month: "short", day: "numeric" });
};
const isExpired = (c, now = new Date()) => !!c.expires && new Date(c.expires) < now;

/* ── O: card variants are strategies; add a new one without editing the renderer ── */
const cardStrategies = {
  active: (c, t, lang) => {
    const state = isExpired(c) ? "expired" : "active";
    const dates = [
      c.issued && `<span>${t.issued}: <b>${fmtDate(c.issued, lang)}</b></span>`,
      c.expires && `<span>${t.expires}: <b>${fmtDate(c.expires, lang)}</b></span>`,
      c.credentialId && `<span>${t.credentialId}: <b>${escapeHTML(c.credentialId)}</b></span>`
    ].filter(Boolean).join("");
    const links = [
      c.verifyUrl && `<a class="cert-btn" href="${escapeHTML(c.verifyUrl)}" target="_blank" rel="noopener noreferrer">${t.verify}</a>`,
      c.file && `<a class="cert-btn ghost" href="${escapeHTML(c.file)}" target="_blank" rel="noopener noreferrer">${t.viewPdf}</a>`
    ].filter(Boolean).join("");
    return { state, stateLabel: t[state], dates, links };
  },
  upcoming: (c, t) => ({ state: "upcoming", stateLabel: t.upcoming, dates: "", links: "" })
};

/** View: turns a certificate into HTML. Depends on abstractions (strategies), not concretions. */
class CertificateRenderer {
  constructor(strategies) { this.strategies = strategies; }
  card(c, t, lang) {
    const build = this.strategies[c.status] ?? this.strategies.active;
    const { state, stateLabel, dates, links } = build(c, t, lang);
    const skills = (c.skills ?? []).map(s => `<span>${escapeHTML(s)}</span>`).join("");
    return `
      <article class="cert-card ${state}" id="${escapeHTML(c.id)}">
        <div class="cert-card-top">
          <span class="cert-card-icon">${c.icon}</span>
          <span class="cert-state ${state}">${stateLabel}</span>
        </div>
        <h2 class="cert-card-name">${escapeHTML(c.name[lang] ?? c.name.en)}</h2>
        <div class="cert-card-issuer">${escapeHTML(c.issuer)}</div>
        ${dates ? `<div class="cert-card-dates">${dates}</div>` : ""}
        ${skills ? `<div class="cert-card-skills">${skills}</div>` : ""}
        ${links ? `<div class="cert-card-links">${links}</div>` : ""}
      </article>`;
  }
  filters(categories, active, t, lang) {
    const btn = (key, label) =>
      `<button class="cert-filter${key === active ? " active" : ""}" data-cat="${key}">${label}</button>`;
    return btn("all", t.all) + categories.map(k => btn(k, CERT_CATEGORIES[k][lang])).join("");
  }
}

/** Orchestrator: wires the pieces together and owns DOM events. */
class CertificatesPage {
  constructor({ repo, language, renderer, root }) {
    Object.assign(this, { repo, language, renderer, root, category: "all" });
  }
  init() {
    this.root.filters.addEventListener("click", e => {
      const b = e.target.closest(".cert-filter");
      if (b) { this.category = b.dataset.cat; this.render(); }
    });
    document.querySelectorAll(".lang-btn").forEach(b =>
      b.addEventListener("click", () => { this.language.lang = b.dataset.lang; this.render(); }));
    this.render();
    this.scrollToHash();
  }
  render() {
    const t = this.language.t(), lang = this.language.lang;
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t[el.dataset.t]; });
    document.querySelectorAll(".lang-btn").forEach(b =>
      b.classList.toggle("active", b.dataset.lang === lang));
    this.root.filters.innerHTML =
      this.renderer.filters(this.repo.categories(), this.category, t, lang);
    const items = this.repo.byCategory(this.category);
    this.root.grid.innerHTML = items.length
      ? items.map(c => this.renderer.card(c, t, lang)).join("")
      : `<p class="cert-empty">${t.empty}</p>`;
  }
  scrollToHash() {
    const id = location.hash.slice(1);
    const el = id && document.getElementById(id);
    if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("highlight"); }
  }
}

new CertificatesPage({
  repo: new CertificateRepository(CERTIFICATES),
  language: new LanguageService(localStorage, CERT_UI, CONFIG.DEFAULT_LANG),
  renderer: new CertificateRenderer(cardStrategies),
  root: { grid: document.getElementById("certGrid"), filters: document.getElementById("certFilters") }
}).init();
