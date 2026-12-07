/**
 * @file Tiện ích xử lý HTML dùng chung.
 * @module core/html
 */

/**
 * Bảng thay thế các ký tự đặc biệt của HTML sang thực thể an toàn.
 * @type {ReadonlyArray<[string, string]>}
 */
const HTML_ENTITIES = Object.freeze([
  ["&", "&amp;"],
  ["<", "&lt;"],
  [">", "&gt;"],
  ['"', "&quot;"],
  ["'", "&#039;"]
]);

/**
 * Escape chuỗi trước khi chèn vào `innerHTML` để tránh lỗi XSS.
 *
 * @param {unknown} [value=""] Giá trị cần escape (sẽ được ép về chuỗi).
 * @returns {string} Chuỗi đã escape, an toàn để chèn vào HTML.
 * @example
 * escapeHTML('<b>"Hi"</b>'); // "&lt;b&gt;&quot;Hi&quot;&lt;/b&gt;"
 */
export function escapeHTML(value = "") {
  return HTML_ENTITIES.reduce((text, [char, entity]) => text.replaceAll(char, entity), String(value));
}
