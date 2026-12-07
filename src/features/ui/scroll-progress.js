/**
 * @file Thanh tiến độ đọc ở đầu trang.
 * @module features/ui/scroll-progress
 */

/** Cập nhật độ rộng thanh tiến độ theo vị trí cuộn. */
export class ScrollProgress {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {HTMLElement|null} bar Thanh tiến độ.
   * @param {Window} [win=window] Cửa sổ.
   */
  constructor(bar, win = window) {
    this.bar = bar;
    this.win = win;
  }

  /** Lắng nghe sự kiện cuộn (bỏ qua nếu trang không có thanh). */
  init() {
    if (!this.bar) return;
    this.win.addEventListener("scroll", () => this.update(), { passive: true });
  }

  /**
   * Tính và áp phần trăm đã cuộn.
   * @returns {number} Phần trăm (0..100).
   */
  update() {
    const height = document.body.scrollHeight - this.win.innerHeight;
    const pct = height > 0 ? (this.win.scrollY / height) * 100 : 0;
    this.bar.style.width = `${pct}%`;
    return pct;
  }
}
