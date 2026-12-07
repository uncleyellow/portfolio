/**
 * @file Hiệu ứng theo con trỏ chuột: thẻ hero dịch chuyển (parallax) và quả cầu sáng đi theo chuột.
 * @module features/ui/pointer-effects
 */

/** Hiệu ứng parallax và quả cầu theo chuột. */
export class PointerEffects {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} [options] Tuỳ chọn.
   * @param {HTMLElement|null} [options.orb=null] Quả cầu đi theo chuột.
   * @param {string} [options.cards=".hero-avatar-card"] Selector các thẻ parallax.
   * @param {number} [options.factor=25] Hệ số giảm độ dịch chuyển (càng lớn càng nhẹ).
   * @param {Window} [options.win=window] Cửa sổ (để lấy kích thước).
   */
  constructor({ orb = null, cards = ".hero-avatar-card", factor = 25, win = window } = {}) {
    Object.assign(this, { orb, cards, factor, win });
  }

  /** Lắng nghe `mousemove` trên toàn trang. */
  init() {
    document.addEventListener("mousemove", e => this.move(e));
  }

  /**
   * Cập nhật vị trí thẻ và quả cầu theo toạ độ chuột.
   * @param {{clientX: number, clientY: number}} e Toạ độ chuột.
   */
  move(e) {
    const x = (this.win.innerWidth / 2 - e.clientX) / this.factor;
    const y = (this.win.innerHeight / 2 - e.clientY) / this.factor;
    document.querySelectorAll(this.cards).forEach(el => {
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    if (this.orb) {
      this.orb.style.left = `${e.clientX}px`;
      this.orb.style.top = `${e.clientY}px`;
    }
  }
}
