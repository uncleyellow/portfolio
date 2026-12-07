/**
 * @file Hộp thoại xem trước CV.
 * @module features/ui/cv-modal
 */

/** Mở/đóng hộp thoại CV. */
export class CvModal {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} options Tuỳ chọn.
   * @param {HTMLElement|null} options.modal Hộp thoại.
   * @param {HTMLElement|null} [options.openButton=null] Nút mở.
   * @param {HTMLElement|null} [options.closeButton=null] Nút đóng.
   * @param {Window} [options.win=window] Cửa sổ (bấm ra ngoài để đóng).
   */
  constructor({ modal, openButton = null, closeButton = null, win = window }) {
    Object.assign(this, { modal, openButton, closeButton, win });
  }

  /** Gắn sự kiện mở, đóng và bấm nền để đóng. */
  init() {
    if (!this.modal) return;
    this.openButton?.addEventListener("click", () => this.show());
    this.closeButton?.addEventListener("click", () => this.hide());
    this.win.addEventListener("click", e => {
      if (e.target === this.modal) this.hide();
    });
  }

  /** Hiện hộp thoại. */
  show() {
    this.modal.style.display = "block";
  }

  /** Ẩn hộp thoại. */
  hide() {
    this.modal.style.display = "none";
  }
}
