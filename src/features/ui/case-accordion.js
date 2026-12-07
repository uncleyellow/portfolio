/**
 * @file Accordion cho mục "How I Deliver Features": mỗi lúc chỉ mở một thẻ; hỗ trợ bàn phím.
 * @module features/ui/case-accordion
 */

/** Accordion một-thẻ-mở. */
export class CaseAccordion {
  /**
   * Khởi tạo đối tượng.
   * @param {HTMLElement|null} grid Khung chứa các `.case-item`.
   */
  constructor(grid) {
    this.grid = grid;
  }

  /** Gắn sự kiện click và bàn phím (Enter / Space). */
  init() {
    if (!this.grid) return;
    this.grid.addEventListener("click", e => this.toggle(e.target.closest(".case-item")));
    this.grid.addEventListener("keydown", e => this.onKey(e));
  }

  /**
   * Enter hoặc Space trên một thẻ thì mở/đóng thẻ đó.
   * @param {KeyboardEvent} e Sự kiện bàn phím.
   */
  onKey(e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    const item = e.target.closest(".case-item");
    if (!item) return;
    e.preventDefault();
    item.click();
  }

  /**
   * Đổi biểu tượng +/− của thẻ.
   * @param {HTMLElement} item Thẻ.
   * @param {boolean} open Đang mở hay không.
   */
  static setIcon(item, open) {
    const toggle = item.querySelector(".case-toggle");
    if (toggle) toggle.textContent = open ? "−" : "+";
  }

  /**
   * Đóng mọi thẻ, rồi mở `item` nếu trước đó nó đang đóng.
   * @param {HTMLElement|null} item Thẻ được bấm.
   */
  toggle(item) {
    if (!item) return;
    const wasActive = item.classList.contains("active");
    this.grid.querySelectorAll(".case-item.active").forEach(el => {
      el.classList.remove("active");
      el.setAttribute("aria-expanded", "false");
      CaseAccordion.setIcon(el, false);
    });
    if (wasActive) return;
    item.classList.add("active");
    item.setAttribute("aria-expanded", "true");
    CaseAccordion.setIcon(item, true);
    item.scrollIntoView?.({ behavior: "smooth", block: "center" });
  }
}
