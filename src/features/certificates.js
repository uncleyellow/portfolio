/**
 * @file Trang chứng chỉ: lọc theo nhóm, song ngữ, link xác thực Credly và PDF.
 *
 * SOLID:
 * - S: {@link CertificateRepository} (dữ liệu), {@link LanguageService} (ngôn ngữ),
 *   {@link CertificateRenderer} (HTML), {@link CertificatesPage} (sự kiện DOM).
 * - O: mỗi trạng thái thẻ là một strategy trong {@link cardStrategies}; thêm trạng thái mới không sửa renderer.
 * - D: trang nhận mọi phụ thuộc qua constructor.
 * @module features/certificates
 */
import { escapeHTML } from "../core/html.js";

/**
 * @typedef {object} Certificate
 * @property {string} id Mã (dùng làm anchor `#id`).
 * @property {string} category Nhóm (ai, data, language…).
 * @property {"active"|"upcoming"} status Trạng thái.
 * @property {string} icon Emoji.
 * @property {string} issuer Đơn vị cấp.
 * @property {Record<string, string>} name Tên theo ngôn ngữ.
 * @property {string} [issued] Ngày cấp (ISO hoặc năm).
 * @property {string} [expires] Ngày hết hạn (ISO).
 * @property {string} [credentialId] Mã chứng chỉ.
 * @property {string} [verifyUrl] Link xác thực.
 * @property {string} [file] Đường dẫn PDF.
 * @property {string[]} [skills] Kỹ năng liên quan.
 */

/** Truy cập danh sách chứng chỉ (có thể thay bằng nguồn API sau này). */
export class CertificateRepository {
  /**
   * Khởi tạo đối tượng.
   * @param {Certificate[]} items Danh sách chứng chỉ.
   */
  constructor(items) {
    this.items = items;
  }

  /**
   * Toàn bộ chứng chỉ.
   * @returns {Certificate[]} Toàn bộ chứng chỉ.
   */
  all() {
    return this.items;
  }

  /**
   * Lọc theo nhóm.
   * @param {string} category Mã nhóm, hoặc "all".
   * @returns {Certificate[]} Danh sách đã lọc.
   */
  byCategory(category) {
    return category === "all" ? this.items : this.items.filter(c => c.category === category);
  }

  /**
   * Các nhóm có trong dữ liệu (không trùng, giữ thứ tự).
   * @returns {string[]} Các nhóm có trong dữ liệu (không trùng, giữ thứ tự).
   */
  categories() {
    return [...new Set(this.items.map(c => c.category))];
  }
}

/** Ngôn ngữ của trang chứng chỉ (dùng chung khoá `lang` với trang chủ). */
export class LanguageService {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {Storage} storage Nơi lưu ngôn ngữ.
   * @param {Record<string, Record<string, string>>} ui Nhãn theo từng ngôn ngữ.
   * @param {string} fallback Ngôn ngữ mặc định.
   */
  constructor(storage, ui, fallback) {
    Object.assign(this, { storage, ui, fallback });
  }

  /**
   * Ngôn ngữ hiện tại (nếu lưu sai thì dùng mặc định).
   * @returns {string} Ngôn ngữ hiện tại (nếu lưu sai thì dùng mặc định).
   */
  get lang() {
    const saved = this.storage.getItem("lang");
    return this.ui[saved] ? saved : this.fallback;
  }

  /**
   * Ghi giá trị mới.
   * @param {string} value Ngôn ngữ mới.
   */
  set lang(value) {
    this.storage.setItem("lang", value);
  }

  /**
   * Bộ nhãn của ngôn ngữ hiện tại.
   * @returns {Record<string, string>} Bộ nhãn của ngôn ngữ hiện tại.
   */
  t() {
    return this.ui[this.lang];
  }
}

/**
 * Định dạng ngày theo ngôn ngữ; nếu chỉ có năm thì giữ nguyên.
 * @param {string|undefined} iso Ngày ISO hoặc năm "2023".
 * @param {string} lang Mã ngôn ngữ.
 * @returns {string} Ngày đã định dạng.
 */
export function fmtDate(iso, lang) {
  if (!iso) return "";
  if (/^\d{4}$/.test(iso)) return iso;
  return new Date(iso).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US",
    { year: "numeric", month: "short", day: "numeric" });
}

/**
 * Chứng chỉ đã hết hạn chưa.
 * @param {Certificate} cert Chứng chỉ.
 * @param {Date} [now] Thời điểm so sánh.
 * @returns {boolean} `true` nếu đã hết hạn.
 */
export const isExpired = (cert, now = new Date()) => Boolean(cert.expires) && new Date(cert.expires) < now;

/**
 * @typedef {object} CardParts Các phần HTML của thẻ theo từng trạng thái.
 * @property {string} state Class trạng thái.
 * @property {string} stateLabel Nhãn trạng thái.
 * @property {string} dates HTML ngày.
 * @property {string} links HTML các nút.
 */

/**
 * Strategy theo trạng thái chứng chỉ.
 * @type {Record<string, (cert: Certificate, t: Record<string,string>, lang: string) => CardParts>}
 */
export const cardStrategies = Object.freeze({
  active: (cert, t, lang) => {
    const state = isExpired(cert) ? "expired" : "active";
    const dates = [
      cert.issued && `<span>${t.issued}: <b>${fmtDate(cert.issued, lang)}</b></span>`,
      cert.expires && `<span>${t.expires}: <b>${fmtDate(cert.expires, lang)}</b></span>`,
      cert.credentialId && `<span>${t.credentialId}: <b>${escapeHTML(cert.credentialId)}</b></span>`
    ].filter(Boolean).join("");
    const links = [
      cert.verifyUrl && `<a class="cert-btn" href="${escapeHTML(cert.verifyUrl)}" target="_blank" rel="noopener noreferrer">${t.verify}</a>`,
      cert.file && `<a class="cert-btn ghost" href="${escapeHTML(cert.file)}" target="_blank" rel="noopener noreferrer">${t.viewPdf}</a>`
    ].filter(Boolean).join("");
    return { state, stateLabel: t[state], dates, links };
  },
  upcoming: (_cert, t) => ({ state: "upcoming", stateLabel: t.upcoming, dates: "", links: "" })
});

/** Dựng HTML thẻ chứng chỉ và thanh lọc. */
export class CertificateRenderer {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {typeof cardStrategies} strategies Strategy theo trạng thái.
   * @param {Record<string, Record<string, string>>} categories Tên nhóm theo ngôn ngữ.
   */
  constructor(strategies, categories) {
    this.strategies = strategies;
    this.categories = categories;
  }

  /**
   * Dựng một thẻ chứng chỉ.
   * @param {Certificate} cert Chứng chỉ.
   * @param {Record<string, string>} t Nhãn theo ngôn ngữ.
   * @param {string} lang Mã ngôn ngữ.
   * @returns {string} HTML.
   */
  card(cert, t, lang) {
    const build = this.strategies[cert.status] ?? this.strategies.active;
    const { state, stateLabel, dates, links } = build(cert, t, lang);
    const skills = (cert.skills ?? []).map(s => `<span>${escapeHTML(s)}</span>`).join("");
    return `
      <article class="cert-card ${state}" id="${escapeHTML(cert.id)}">
        <div class="cert-card-top">
          <span class="cert-card-icon">${cert.icon}</span>
          <span class="cert-state ${state}">${stateLabel}</span>
        </div>
        <h2 class="cert-card-name">${escapeHTML(cert.name[lang] ?? cert.name.en)}</h2>
        <div class="cert-card-issuer">${escapeHTML(cert.issuer)}</div>
        ${dates ? `<div class="cert-card-dates">${dates}</div>` : ""}
        ${skills ? `<div class="cert-card-skills">${skills}</div>` : ""}
        ${links ? `<div class="cert-card-links">${links}</div>` : ""}
      </article>`;
  }

  /**
   * Dựng thanh nút lọc.
   * @param {string[]} categories Các nhóm.
   * @param {string} active Nhóm đang chọn.
   * @param {Record<string, string>} t Nhãn theo ngôn ngữ.
   * @param {string} lang Mã ngôn ngữ.
   * @returns {string} HTML.
   */
  filters(categories, active, t, lang) {
    const btn = (key, label) =>
      `<button type="button" class="cert-filter${key === active ? " active" : ""}" data-cat="${key}">${label}</button>`;
    return btn("all", t.all) + categories.map(k => btn(k, this.categories[k]?.[lang] ?? k)).join("");
  }
}

/** Điều phối trang chứng chỉ: sự kiện lọc, đổi ngôn ngữ, cuộn tới `#id`. */
export class CertificatesPage {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} deps Phụ thuộc.
   * @param {CertificateRepository} deps.repo Dữ liệu.
   * @param {LanguageService} deps.language Ngôn ngữ.
   * @param {CertificateRenderer} deps.renderer Bộ dựng HTML.
   * @param {{grid: HTMLElement, filters: HTMLElement}} deps.root Phần tử lưới và thanh lọc.
   */
  constructor({ repo, language, renderer, root }) {
    Object.assign(this, { repo, language, renderer, root });
    /** @type {string} Nhóm đang lọc. */
    this.category = "all";
  }

  /**
   * Gắn sự kiện, vẽ trang và cuộn tới chứng chỉ trên URL.
   * @returns {CertificatesPage} Chính nó.
   */
  init() {
    this.root.filters.addEventListener("click", e => {
      const button = e.target.closest(".cert-filter");
      if (!button) return;
      this.category = button.dataset.cat;
      this.render();
    });
    document.querySelectorAll(".lang-btn").forEach(button => button.addEventListener("click", () => {
      this.language.lang = button.dataset.lang;
      this.render();
    }));
    this.render();
    this.scrollToHash();
    return this;
  }

  /** Vẽ lại tiêu đề, nhãn, thanh lọc và lưới chứng chỉ. */
  render() {
    const t = this.language.t();
    const lang = this.language.lang;
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    document.querySelectorAll("[data-t]").forEach(el => {
      el.textContent = t[el.dataset.t];
    });
    document.querySelectorAll(".lang-btn").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
    this.root.filters.innerHTML = this.renderer.filters(this.repo.categories(), this.category, t, lang);
    const items = this.repo.byCategory(this.category);
    this.root.grid.innerHTML = items.length
      ? items.map(c => this.renderer.card(c, t, lang)).join("")
      : `<p class="cert-empty">${t.empty}</p>`;
  }

  /**
   * Cuộn tới và làm nổi bật chứng chỉ có id trùng `#hash`.
   * @param {string} [hash=location.hash] Chuỗi hash, ví dụ "#jlpt".
   * @returns {HTMLElement|null} Phần tử được làm nổi bật.
   */
  scrollToHash(hash = location.hash) {
    const id = hash.slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!el) return null;
    el.scrollIntoView?.({ block: "center" });
    el.classList.add("highlight");
    return el;
  }
}
