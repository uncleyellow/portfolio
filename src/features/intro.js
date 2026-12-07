/**
 * @file Màn chào nhiều ngôn ngữ khi mở trang; bấm chuột hoặc phím Escape để bỏ qua.
 * @module features/intro
 */

/** Các câu chào hiển thị lần lượt. */
export const GREETINGS = Object.freeze([
  "Hello there", "Xin chào", "Bonjour", "こんにちは", "안녕하세요",
  "Welcome to my portfolio", "Let’s build something meaningful"
]);

/** Điều khiển màn chào. */
export class IntroSequence {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} options Tuỳ chọn.
   * @param {HTMLElement|null} options.screen Lớp phủ màn chào.
   * @param {HTMLElement|null} options.label Phần tử hiển thị câu chào.
   * @param {readonly string[]} [options.greetings=GREETINGS] Danh sách câu chào.
   * @param {number} [options.stepMs=1350] Thời gian mỗi câu (ms).
   * @param {number} [options.endMs=800] Thời gian chờ sau câu cuối (ms).
   */
  constructor({ screen, label, greetings = GREETINGS, stepMs = 1350, endMs = 800 }) {
    Object.assign(this, { screen, label, greetings, stepMs, endMs });
    /** @type {number} Câu đang hiển thị. */
    this.index = 0;
    /** @type {boolean} Đã kết thúc hay chưa. */
    this.stopped = false;
  }

  /**
   * Bắt đầu màn chào và gắn sự kiện bỏ qua.
   * @returns {boolean} `false` nếu trang không có màn chào.
   */
  start() {
    if (!this.screen || !this.label) return false;
    this.screen.addEventListener("click", () => this.finish());
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") this.finish();
    });
    this.next();
    return true;
  }

  /** Hiển thị câu tiếp theo, hoặc kết thúc sau câu cuối. */
  next() {
    if (this.stopped) return;
    this.label.textContent = this.greetings[this.index];
    this.label.classList.remove("show");
    IntroSequence.restartAnimation(this.label);
    this.label.classList.add("show");
    this.index += 1;
    const more = this.index < this.greetings.length;
    setTimeout(() => (more ? this.next() : this.finish()), more ? this.stepMs : this.endMs);
  }

  /**
   * Ép trình duyệt tính lại layout để animation CSS chạy lại từ đầu.
   * @param {HTMLElement} el Phần tử có animation.
   * @returns {number} Độ rộng đo được (chỉ dùng để kích hoạt reflow).
   */
  static restartAnimation(el) {
    return el.getBoundingClientRect().width;
  }

  /** Ẩn màn chào và đánh dấu đã kết thúc. */
  finish() {
    this.stopped = true;
    this.screen.classList.add("hidden");
    this.screen.setAttribute("aria-hidden", "true");
  }
}
