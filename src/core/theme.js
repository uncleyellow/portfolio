/**
 * @file Quản lý giao diện sáng / tối cho mọi trang (portfolio, chứng chỉ, CV).
 *
 * Thứ tự ưu tiên khi chọn theme:
 * `?theme=light|dark` trên URL → lựa chọn đã lưu → theme hệ điều hành → giá trị mặc định.
 *
 * SOLID:
 * - S: {@link ThemeService} chỉ lo trạng thái + lưu trữ; {@link ThemeToggle} chỉ lo nút bấm.
 * - D: storage, root, query string và hàm đọc theme hệ điều hành đều được truyền vào (dễ test).
 * @module core/theme
 */

/**
 * Các theme được hỗ trợ.
 * @readonly
 * @enum {string}
 */
export const THEMES = Object.freeze({ LIGHT: "light", DARK: "dark" });

/** Khoá lưu theme trong localStorage. */
export const THEME_STORAGE_KEY = "theme";

/**
 * Kiểm tra một giá trị có phải theme hợp lệ không.
 * @param {unknown} value Giá trị cần kiểm tra.
 * @returns {value is string} `true` nếu là "light" hoặc "dark".
 */
export const isTheme = value => Object.values(THEMES).includes(value);

/**
 * Đọc theme ưu tiên của hệ điều hành.
 * @returns {boolean} `true` nếu hệ điều hành đang dùng giao diện sáng.
 */
export const systemPrefersLight = () =>
  typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-color-scheme: light)").matches;

/**
 * @typedef {object} ThemeServiceOptions
 * @property {Storage} [storage=localStorage] Nơi lưu lựa chọn của người dùng.
 * @property {HTMLElement} [root=document.documentElement] Phần tử gắn thuộc tính `data-theme`.
 * @property {string} [search=location.search] Query string để đọc `?theme=`.
 * @property {() => boolean} [prefersLight] Hàm cho biết hệ điều hành có dùng theme sáng không.
 * @property {string} [fallback="dark"] Theme dùng khi không có thông tin nào khác.
 * @property {boolean} [useSystem=true] Có theo theme hệ điều hành hay không.
 */

/** Trạng thái theme: tính toán, áp dụng lên `<html>` và lưu lại. */
export class ThemeService {
  /**
   * Khởi tạo đối tượng.
   * @param {ThemeServiceOptions} [options] Cấu hình (xem {@link ThemeServiceOptions}).
   */
  constructor({
    storage = globalThis.localStorage,
    root = document.documentElement,
    search = globalThis.location?.search ?? "",
    prefersLight = systemPrefersLight,
    fallback = THEMES.DARK,
    useSystem = true
  } = {}) {
    Object.assign(this, { storage, root, search, prefersLight, fallback, useSystem });
  }

  /**
   * Tính theme cần dùng theo thứ tự ưu tiên của module.
   * @returns {string} "light" hoặc "dark".
   */
  resolve() {
    const fromUrl = new URLSearchParams(this.search).get("theme");
    if (isTheme(fromUrl)) return fromUrl;
    const saved = this.storage.getItem(THEME_STORAGE_KEY);
    if (isTheme(saved)) return saved;
    if (this.useSystem) return this.prefersLight() ? THEMES.LIGHT : THEMES.DARK;
    return this.fallback;
  }

  /**
   * Theme đang hiển thị (đọc từ `data-theme`, nếu chưa có thì tính lại).
   * @returns {string} Theme hiện tại.
   */
  get current() {
    return this.root.dataset.theme || this.resolve();
  }

  /**
   * Gắn theme lên `<html data-theme>` và phát sự kiện `themechange`.
   * @param {string} [theme] Theme cần áp dụng; mặc định là kết quả {@link ThemeService#resolve}.
   * @returns {string} Theme vừa áp dụng.
   * @fires Document#themechange
   */
  apply(theme = this.resolve()) {
    this.root.dataset.theme = theme;
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
    return theme;
  }

  /**
   * Lưu lựa chọn của người dùng rồi áp dụng.
   * @param {string} theme Theme muốn chuyển sang.
   * @returns {string} Theme vừa áp dụng.
   */
  set(theme) {
    this.storage.setItem(THEME_STORAGE_KEY, theme);
    return this.apply(theme);
  }

  /**
   * Đảo giữa sáng và tối.
   * @returns {string} Theme mới.
   */
  toggle() {
    return this.set(this.current === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK);
  }
}

/** Gắn một hoặc nhiều nút bấm với {@link ThemeService} (chỉ lo phần giao diện nút). */
export class ThemeToggle {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {ThemeService} service Dịch vụ theme.
   * @param {Iterable<HTMLElement>} buttons Các nút chuyển theme.
   */
  constructor(service, buttons) {
    this.service = service;
    this.buttons = [...buttons];
  }

  /**
   * Đăng ký sự kiện click và cập nhật icon khi theme đổi.
   * @returns {ThemeToggle} Chính nó (để viết chuỗi).
   */
  init() {
    this.buttons.forEach(button => button.addEventListener("click", () => this.service.toggle()));
    document.addEventListener("themechange", () => this.render());
    this.render();
    return this;
  }

  /** Cập nhật icon, `aria-label`, `aria-pressed` cho từng nút theo theme hiện tại. */
  render() {
    const dark = this.service.current === THEMES.DARK;
    const label = dark ? "Switch to light theme" : "Switch to dark theme";
    this.buttons.forEach(button => {
      button.setAttribute("aria-pressed", String(!dark));
      button.setAttribute("aria-label", label);
      button.title = label;
      button.textContent = dark ? "☀️" : "🌙";
    });
  }
}

/**
 * Hàm tiện ích cho các trang: tạo service, áp dụng theme và gắn nút `.theme-toggle`.
 * @param {ThemeServiceOptions & {selector?: string}} [options] Cấu hình service + selector của nút.
 * @returns {ThemeService} Service đã khởi tạo.
 */
export function mountTheme({ selector = ".theme-toggle", ...options } = {}) {
  const service = new ThemeService(options);
  service.apply();
  new ThemeToggle(service, document.querySelectorAll(selector)).init();
  return service;
}
