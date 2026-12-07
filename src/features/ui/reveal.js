/**
 * @file Hiện dần các phần tử khi cuộn tới (IntersectionObserver), có độ trễ so le.
 * @module features/ui/reveal
 */

/** Thêm class `visible` khi phần tử xuất hiện trong khung nhìn. */
export class Reveal {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} options Tuỳ chọn.
   * @param {string} options.selector Selector các phần tử cần hiệu ứng.
   * @param {string} [options.visibleClass="visible"] Class thêm vào khi hiện.
   * @param {number} [options.threshold=0.12] Tỷ lệ hiển thị để kích hoạt.
   * @param {number} [options.stagger=80] Độ trễ giữa các phần tử (ms).
   * @param {typeof IntersectionObserver} [options.Observer] Lớp observer (thay được khi test).
   */
  constructor({ selector, visibleClass = "visible", threshold = 0.12, stagger = 80,
                Observer = globalThis.IntersectionObserver }) {
    Object.assign(this, { selector, visibleClass, threshold, stagger, Observer });
  }

  /**
   * Bắt đầu quan sát. Trình duyệt không hỗ trợ observer thì hiện ngay toàn bộ.
   * @returns {IntersectionObserver|null} Observer đã tạo, hoặc `null`.
   */
  init() {
    const nodes = document.querySelectorAll(this.selector);
    if (!this.Observer) {
      nodes.forEach(el => el.classList.add(this.visibleClass));
      return null;
    }
    const io = new this.Observer(entries => this.handle(entries, io), { threshold: this.threshold });
    nodes.forEach(el => io.observe(el));
    return io;
  }

  /**
   * Xử lý các phần tử vừa vào khung nhìn.
   * @param {IntersectionObserverEntry[]} entries Kết quả observer.
   * @param {IntersectionObserver} io Observer (để ngừng theo dõi).
   */
  handle(entries, io) {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      setTimeout(() => entry.target.classList.add(this.visibleClass), i * this.stagger);
      io.unobserve(entry.target);
    });
  }
}
