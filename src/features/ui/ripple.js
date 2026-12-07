/**
 * @file Hiệu ứng gợn sóng khi bấm nút.
 * @module features/ui/ripple
 */

/** Tạo vòng tròn gợn sóng tại vị trí click. */
export class Ripple {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {string} selector CSS selector của các nút.
   * @param {object} [options] Tuỳ chọn.
   * @param {ParentNode} [options.root=document] Nơi tìm nút.
   * @param {number} [options.duration=600] Thời gian tồn tại của vòng tròn (ms).
   */
  constructor(selector, { root = document, duration = 600 } = {}) {
    this.nodes = root.querySelectorAll(selector);
    this.duration = duration;
  }

  /** Gắn sự kiện click cho mọi nút. */
  init() {
    this.nodes.forEach(btn => btn.addEventListener("click", e => this.spawn(btn, e)));
  }

  /**
   * Tạo một vòng tròn trong nút và tự xoá sau `duration`.
   * @param {HTMLElement} btn Nút được bấm.
   * @param {{clientX: number, clientY: number}} e Toạ độ click.
   * @returns {HTMLSpanElement} Vòng tròn vừa tạo.
   */
  spawn(btn, e) {
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const circle = document.createElement("span");
    circle.classList.add("ripple");
    Object.assign(circle.style, {
      width: `${size}px`,
      height: `${size}px`,
      left: `${e.clientX - rect.left - size / 2}px`,
      top: `${e.clientY - rect.top - size / 2}px`
    });
    btn.appendChild(circle);
    setTimeout(() => circle.remove(), this.duration);
    return circle;
  }
}
