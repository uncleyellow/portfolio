/**
 * @file Chạy đồng bộ trong `<head>` TRƯỚC khi trang hiển thị để gắn `data-theme`, tránh nháy sai màu.
 * Là script thường (không phải module) và nằm trong file riêng để CSP chỉ cần `script-src 'self'`
 * (không phải cho phép inline script). Trang CV đặt `data-theme-default="light"` trên thẻ `<script>`.
 */
/**
 * Đọc theme theo thứ tự URL → localStorage → mặc định cố định → hệ điều hành rồi gắn lên `<html>`.
 * @param {Document} doc Đối tượng document của trang.
 * @param {Window} win Đối tượng window của trang.
 * @returns {void}
 */
(function initTheme(doc, win) {
  const script = doc.currentScript;
  const fixedDefault = script?.dataset.themeDefault;
  const valid = value => value === "light" || value === "dark";
  let theme = fixedDefault || "dark";
  try {
    const fromUrl = new URLSearchParams(win.location.search).get("theme");
    const saved = win.localStorage.getItem("theme");
    const system = win.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
    if (valid(fromUrl)) theme = fromUrl;
    else if (valid(saved)) theme = saved;
    else theme = fixedDefault || system;
  } catch {
    // localStorage có thể bị chặn (chế độ riêng tư) — giữ giá trị mặc định.
  }
  doc.documentElement.dataset.theme = theme;
})(document, window);
