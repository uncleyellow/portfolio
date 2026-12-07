/**
 * @file Hiệu ứng gõ chữ ở phần hero.
 * Không phụ thuộc i18n: danh sách câu được lấy qua hàm `getPhrases` truyền vào (D trong SOLID).
 * @module features/typewriter
 */

/**
 * @typedef {object} TypewriterOptions
 * @property {HTMLElement|null} element Phần tử hiển thị chữ.
 * @property {() => string[]} getPhrases Hàm trả về danh sách câu hiện tại.
 * @property {number} [typeMs=90] Thời gian giữa hai ký tự khi gõ (ms).
 * @property {number} [deleteMs=50] Thời gian giữa hai ký tự khi xoá (ms).
 * @property {number} [holdMs=1800] Thời gian dừng khi gõ xong một câu (ms).
 * @property {number} [retryMs=200] Thời gian chờ khi chưa có câu nào (ms).
 * @property {(fn: () => void, ms: number) => unknown} [schedule=setTimeout] Hàm hẹn giờ (thay được khi test).
 */

/** Gõ rồi xoá lần lượt từng câu, lặp vô hạn. */
export class Typewriter {
  /**
   * Khởi tạo đối tượng.
   * @param {TypewriterOptions} options Cấu hình.
   */
  constructor({ element, getPhrases, typeMs = 90, deleteMs = 50, holdMs = 1800, retryMs = 200,
                schedule = (fn, ms) => setTimeout(fn, ms) }) {
    Object.assign(this, { element, getPhrases, typeMs, deleteMs, holdMs, retryMs, schedule });
    this.reset();
  }

  /** Đưa về câu đầu tiên (gọi khi đổi ngôn ngữ). */
  reset() {
    /** @type {number} Vị trí câu hiện tại. */
    this.index = 0;
    /** @type {number} Số ký tự đang hiển thị. */
    this.char = 0;
    /** @type {boolean} Đang xoá hay đang gõ. */
    this.deleting = false;
  }

  /** Bắt đầu vòng lặp hiệu ứng. */
  start() {
    this.tick();
  }

  /**
   * Thực hiện một bước gõ/xoá và hẹn bước tiếp theo.
   * @returns {number} Thời gian (ms) đến bước kế tiếp.
   */
  tick() {
    const phrases = this.getPhrases();
    const delay = this.element && phrases.length ? this.step(phrases) : this.retryMs;
    this.schedule(() => this.tick(), delay);
    return delay;
  }

  /**
   * Cập nhật chữ trên màn hình một ký tự.
   * @param {string[]} phrases Danh sách câu.
   * @returns {number} Thời gian chờ cho bước tiếp theo (ms).
   */
  step(phrases) {
    const phrase = phrases[this.index % phrases.length];
    if (this.deleting) {
      this.char -= 1;
      this.element.textContent = phrase.slice(0, this.char);
      if (this.char === 0) {
        this.deleting = false;
        this.index += 1;
      }
      return this.deleteMs;
    }
    this.char += 1;
    this.element.textContent = phrase.slice(0, this.char);
    if (this.char === phrase.length) {
      this.deleting = true;
      return this.holdMs;
    }
    return this.typeMs;
  }
}
