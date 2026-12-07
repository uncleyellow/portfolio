/**
 * @file Thanh điều hướng: đổi nền khi cuộn, tô sáng mục đang xem, đóng/mở menu mobile.
 * @module features/ui/nav-controller
 */

/** Điều khiển thanh điều hướng. */
export class NavController {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} [options] Tuỳ chọn.
   * @param {HTMLElement|null} [options.navbar=null] Thanh điều hướng.
   * @param {HTMLElement|null} [options.hamburger=null] Nút mở menu mobile.
   * @param {HTMLElement|null} [options.mobileMenu=null] Menu mobile.
   * @param {string} [options.linkSelector=".nav-links a"] Selector các link trên desktop.
   * @param {Window} [options.win=window] Cửa sổ.
   * @param {number} [options.offset=100] Khoảng bù khi xác định section đang xem (px).
   * @param {number} [options.scrolledAt=40] Cuộn quá bao nhiêu px thì thêm class `scrolled`.
   */
  constructor({ navbar = null, hamburger = null, mobileMenu = null,
                linkSelector = ".nav-links a", win = window, offset = 100, scrolledAt = 40 } = {}) {
    Object.assign(this, { navbar, hamburger, mobileMenu, linkSelector, win, offset, scrolledAt });
  }

  /** Gắn sự kiện cuộn và menu mobile. */
  init() {
    this.win.addEventListener("scroll", () => this.onScroll(), { passive: true });
    this.bindMobileMenu();
  }

  /**
   * Tìm section đang hiển thị.
   * @returns {string} Id của section, hoặc chuỗi rỗng khi đang ở đầu trang.
   */
  currentSection() {
    let current = "";
    document.querySelectorAll("section[id]").forEach(section => {
      if (this.win.scrollY >= section.offsetTop - this.offset) current = section.id;
    });
    return current;
  }

  /** Cập nhật class `scrolled` và link đang active. */
  onScroll() {
    this.navbar?.classList.toggle("scrolled", this.win.scrollY > this.scrolledAt);
    const current = this.currentSection();
    document.querySelectorAll(this.linkSelector).forEach(link => {
      link.classList.toggle("active", current !== "" && link.getAttribute("href") === `#${current}`);
    });
  }

  /** Mở/đóng menu mobile bằng chuột hoặc bàn phím; bấm link thì tự đóng. */
  bindMobileMenu() {
    const { hamburger, mobileMenu } = this;
    if (!hamburger || !mobileMenu) return;
    hamburger.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", String(open));
    });
    hamburger.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        hamburger.click();
      }
    });
    mobileMenu.addEventListener("click", e => {
      if (e.target.closest("a")) {
        mobileMenu.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
      }
    });
  }
}
