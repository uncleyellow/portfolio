/**
 * @file Dịch vụ đa ngôn ngữ (EN / VI) cho trang chủ.
 *
 * SOLID:
 * - S: chỉ tải từ điển và áp vào DOM (`data-i18n`, `data-i18n-placeholder`).
 * - O/D: các tính năng khác lắng nghe sự kiện `langchange`, không bị gọi trực tiếp từ đây.
 * @module core/i18n
 */
import { logger } from "./logger.js";

/**
 * @typedef {object} I18nOptions
 * @property {Storage} [storage=localStorage] Nơi lưu ngôn ngữ đã chọn (khoá `lang`).
 * @property {(url: string) => Promise<Response>} [fetcher=fetch] Hàm tải file JSON.
 * @property {string} [basePath="./assets/i18n"] Thư mục chứa `en.json`, `vi.json`.
 * @property {string} [defaultLang="en"] Ngôn ngữ khi chưa lưu lựa chọn.
 * @property {string} [fallbackLang="en"] Ngôn ngữ dự phòng khi tải lỗi.
 * @property {Document} [root=document] Tài liệu cần dịch.
 */

/** Tải và áp dụng từ điển ngôn ngữ. */
export class I18nService {
  /** @type {Record<string, unknown>} Từ điển đang dùng. */
  dict = {};

  /**
   * Khởi tạo đối tượng.
   * @param {I18nOptions} [options] Cấu hình (xem {@link I18nOptions}).
   */
  constructor({
    storage = globalThis.localStorage,
    fetcher = (...args) => globalThis.fetch(...args),
    basePath = "./assets/i18n",
    defaultLang = "en",
    fallbackLang = "en",
    root = document
  } = {}) {
    Object.assign(this, { storage, fetcher, basePath, fallbackLang, root });
    /** @type {string} Ngôn ngữ hiện tại. */
    this.lang = storage.getItem("lang") || defaultLang;
  }

  /**
   * Tải file JSON của một ngôn ngữ.
   * @param {string} lang Mã ngôn ngữ.
   * @returns {Promise<Record<string, unknown>>} Từ điển.
   * @throws {Error} Khi server trả về lỗi.
   */
  async fetchDict(lang) {
    const res = await this.fetcher(`${this.basePath}/${lang}.json`);
    if (!res.ok) throw new Error(`i18n load failed: ${lang}`);
    return res.json();
  }

  /**
   * Tải ngôn ngữ (lỗi thì dùng ngôn ngữ dự phòng), áp vào DOM và phát `langchange`.
   * @param {string} [lang=this.lang] Mã ngôn ngữ cần tải.
   * @returns {Promise<void>}
   * @fires Document#langchange
   */
  async load(lang = this.lang) {
    this.lang = lang;
    try {
      this.dict = await this.fetchDict(lang);
    } catch (error) {
      logger.error("i18n fallback", error);
      this.dict = await this.fetchDict(this.fallbackLang);
    }
    this.apply();
    this.root.dispatchEvent(new CustomEvent("langchange", { detail: { lang: this.lang, dict: this.dict } }));
  }

  /**
   * Đổi ngôn ngữ và lưu lựa chọn.
   * @param {string} lang Mã ngôn ngữ mới.
   * @returns {Promise<void>}
   */
  async set(lang) {
    this.storage.setItem("lang", lang);
    await this.load(lang);
  }

  /**
   * Lấy bản dịch theo khoá.
   * @param {string} key Khoá trong file JSON.
   * @param {string} [fallback=""] Giá trị trả về khi không có bản dịch.
   * @returns {string} Bản dịch hoặc `fallback`.
   */
  t(key, fallback = "") {
    return this.dict[key] || fallback;
  }

  /** Ghi bản dịch vào các phần tử có `data-i18n`, `data-i18n-placeholder` và bật nút ngôn ngữ. */
  apply() {
    this.root.documentElement.lang = this.lang;
    this.root.querySelectorAll("[data-i18n]").forEach(el => {
      const value = this.dict[el.dataset.i18n];
      if (value) el.innerHTML = value;
    });
    this.root.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const value = this.dict[el.dataset.i18nPlaceholder];
      if (value) el.placeholder = value;
    });
    this.root.querySelectorAll(".lang-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === this.lang);
    });
  }
}
