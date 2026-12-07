/**
 * @file Cấu hình ứng dụng (chỉ dữ liệu, không có logic).
 * @module data/config
 */

/** Cấu hình chung. */
export const CONFIG = Object.freeze({
  /** Tài khoản GitHub để lấy repo. */
  GITHUB_USERNAME: "uncleyellow",
  /** Địa chỉ GitHub REST API. */
  GITHUB_API: "https://api.github.com/users/",
  /** Ngôn ngữ mặc định. */
  DEFAULT_LANG: "en",
  /** Mã tiếng Việt. */
  VI_LANG: "vi",
  /** Số repo GitHub tối đa hiển thị. */
  GITHUB_REPO_LIMIT: 6
});

/** Tiêu đề tab theo ngôn ngữ. */
export const TEXT = Object.freeze({
  TITLE_EN: "Duong Dinh Khanh | Frontend & AI-Integrated Fullstack Developer",
  TITLE_VI: "Dương Đình Khánh | Lập trình viên Frontend & Fullstack tích hợp AI"
});

/** Id / selector của các phần tử DOM dùng trong code. */
export const SELECTORS = Object.freeze({
  githubContainer: "githubRepos",
  typewriter: "typewriter",
  cvModal: "cvModal",
  openCV: "openCV",
  cvClose: ".cv-close",
  year: "year",
  skillsGrid: "skillsGrid"
});

/** Các phần tử có hiệu ứng hiện dần khi cuộn. */
export const REVEAL_SELECTOR = ".reveal, .timeline-item, .timeline-item2, .project-card, .case-item";

/**
 * Locale dùng cho `Intl` theo ngôn ngữ giao diện.
 * @param {string} lang Mã ngôn ngữ.
 * @returns {string} "vi-VN" hoặc "en-US".
 */
export const localeFor = lang => (lang === CONFIG.VI_LANG ? "vi-VN" : "en-US");
