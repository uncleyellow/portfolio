/**
 * @file Trang CV: chỉ có nút đổi sáng/tối. Khi in hoặc xuất PDF luôn dùng nền sáng.
 * @module pages/cv
 */
import { mountTheme } from "../core/theme.js";

/**
 * Khởi động theme cho CV (mặc định sáng, không theo hệ điều hành).
 * @param {object} [options] Tuỳ chọn.
 * @param {Storage} [options.storage=localStorage] Nơi lưu theme.
 * @returns {import("../core/theme.js").ThemeService} Dịch vụ theme.
 */
export const bootstrapCv = ({ storage = globalThis.localStorage } = {}) =>
  mountTheme({ storage, useSystem: false, fallback: "light" });
