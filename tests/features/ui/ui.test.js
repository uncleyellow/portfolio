import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Ripple } from "../../../src/features/ui/ripple.js";
import { PointerEffects } from "../../../src/features/ui/pointer-effects.js";
import { ScrollProgress } from "../../../src/features/ui/scroll-progress.js";
import { NavController } from "../../../src/features/ui/nav-controller.js";
import { Reveal } from "../../../src/features/ui/reveal.js";
import { CaseAccordion } from "../../../src/features/ui/case-accordion.js";
import { CvModal } from "../../../src/features/ui/cv-modal.js";

/**
 * Cửa sổ giả để điều khiển scrollY / kích thước.
 * @param {object} over Giá trị ghi đè.
 * @returns {EventTarget & {scrollY: number, innerWidth: number, innerHeight: number}} Cửa sổ giả.
 */
const fakeWin = (over = {}) => Object.assign(new EventTarget(), { scrollY: 0, innerWidth: 1000, innerHeight: 800 }, over);

beforeEach(() => { document.body.innerHTML = ""; });
afterEach(() => vi.useRealTimers());

describe("Ripple", () => {
  it("tạo vòng tròn tại vị trí click và tự xoá", () => {
    vi.useFakeTimers();
    document.body.innerHTML = '<button class="b"></button>';
    const ripple = new Ripple(".b");
    ripple.init();
    const btn = document.querySelector(".b");
    btn.getBoundingClientRect = () => ({ width: 100, height: 40, left: 10, top: 20 });
    btn.dispatchEvent(new MouseEvent("click", { clientX: 60, clientY: 40 }));
    const circle = btn.querySelector(".ripple");
    expect(circle.style.width).toBe("100px");
    expect(circle.style.left).toBe("0px");
    vi.advanceTimersByTime(600);
    expect(btn.querySelector(".ripple")).toBeNull();
  });
});

describe("PointerEffects", () => {
  it("di chuyển thẻ và orb", () => {
    document.body.innerHTML = '<div class="hero-avatar-card"></div><div id="orb"></div>';
    const orb = document.getElementById("orb");
    new PointerEffects({ orb, win: fakeWin() }).init();
    document.dispatchEvent(new MouseEvent("mousemove", { clientX: 250, clientY: 150 }));
    expect(document.querySelector(".hero-avatar-card").style.transform).toBe("translate(10px, 10px)");
    expect(orb.style.left).toBe("250px");
  });
  it("không có orb vẫn chạy (mặc định)", () => {
    const fx = new PointerEffects();
    expect(() => fx.move({ clientX: 0, clientY: 0 })).not.toThrow();
  });
});

describe("ScrollProgress", () => {
  it("không có thanh thì bỏ qua", () => {
    expect(new ScrollProgress(null).init()).toBeUndefined();
  });
  it("tính phần trăm, chiều cao 0 thì 0%", () => {
    const bar = document.createElement("div");
    const win = fakeWin({ scrollY: 100, innerHeight: 0 });
    Object.defineProperty(document.body, "scrollHeight", { configurable: true, value: 400 });
    const sp = new ScrollProgress(bar, win);
    sp.init();
    win.dispatchEvent(new Event("scroll"));
    expect(bar.style.width).toBe("25%");
    Object.defineProperty(document.body, "scrollHeight", { configurable: true, value: 0 });
    expect(sp.update()).toBe(0);
    expect(new ScrollProgress(bar).win).toBe(window);
  });
});

describe("NavController", () => {
  const setup = () => {
    document.body.innerHTML = `
      <nav id="nav"><ul class="nav-links"><li><a href="#a">A</a></li><li><a href="#b">B</a></li></ul></nav>
      <div id="h"></div><div id="m"><a href="#a">A</a><span>x</span></div>
      <section id="a"></section><section id="b"></section>`;
    const [a, b] = document.querySelectorAll("section");
    Object.defineProperty(a, "offsetTop", { value: 0 });
    Object.defineProperty(b, "offsetTop", { value: 500 });
  };
  it("cuộn: thêm scrolled và active đúng link", () => {
    setup();
    const win = fakeWin({ scrollY: 450 });
    new NavController({ navbar: document.getElementById("nav"), win }).init();
    win.dispatchEvent(new Event("scroll"));
    expect(document.getElementById("nav").classList.contains("scrolled")).toBe(true);
    expect(document.querySelector('.nav-links a[href="#b"]').classList.contains("active")).toBe(true);
  });
  it("ở đầu trang không có link active", () => {
    setup();
    const win = fakeWin({ scrollY: -200 });
    const nav = new NavController({ win });
    nav.onScroll();
    expect(nav.currentSection()).toBe("");
    expect(document.querySelectorAll(".nav-links a.active")).toHaveLength(0);
  });
  it("menu mobile: click, bàn phím, bấm link tự đóng", () => {
    setup();
    const hamburger = document.getElementById("h");
    const mobileMenu = document.getElementById("m");
    new NavController({ hamburger, mobileMenu, win: fakeWin() }).init();
    hamburger.click();
    expect(mobileMenu.classList.contains("open")).toBe(true);
    expect(hamburger.getAttribute("aria-expanded")).toBe("true");
    hamburger.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(mobileMenu.classList.contains("open")).toBe(false);
    hamburger.dispatchEvent(new KeyboardEvent("keydown", { key: " " }));
    hamburger.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
    expect(mobileMenu.classList.contains("open")).toBe(true);
    mobileMenu.querySelector("span").click();
    expect(mobileMenu.classList.contains("open")).toBe(true);
    mobileMenu.querySelector("a").click();
    expect(mobileMenu.classList.contains("open")).toBe(false);
  });
  it("không có menu thì bỏ qua, dùng tham số mặc định", () => {
    const nav = new NavController();
    expect(() => nav.init()).not.toThrow();
    expect(nav.win).toBe(window);
  });
});

describe("Reveal", () => {
  it("không có IntersectionObserver thì hiện ngay", () => {
    document.body.innerHTML = '<div class="r"></div>';
    expect(new Reveal({ selector: ".r", Observer: undefined }).init()).toBeNull();
    expect(document.querySelector(".r").classList.contains("visible")).toBe(true);
  });
  it("hiện so le khi vào khung nhìn", () => {
    vi.useFakeTimers();
    document.body.innerHTML = '<div class="r"></div><div class="r"></div>';
    let callback;
    const observed = [];
    class FakeObserver {
      constructor(cb) { callback = cb; }
      observe(el) { observed.push(el); }
      unobserve = vi.fn();
    }
    const io = new Reveal({ selector: ".r", Observer: FakeObserver }).init();
    const [a, b] = observed;
    callback([{ isIntersecting: true, target: a }, { isIntersecting: false, target: b }]);
    vi.advanceTimersByTime(0);
    expect(a.classList.contains("visible")).toBe(true);
    expect(b.classList.contains("visible")).toBe(false);
    expect(io.unobserve).toHaveBeenCalledWith(a);
  });
  it("Observer mặc định lấy từ global", () => {
    vi.stubGlobal("IntersectionObserver", class { observe() {} });
    expect(new Reveal({ selector: ".x" }).init()).not.toBeNull();
    vi.unstubAllGlobals();
  });
});

describe("CaseAccordion", () => {
  const setup = () => {
    document.body.innerHTML = `<div class="case-grid">
      <div class="case-item" tabindex="0"><span class="case-toggle">+</span></div>
      <div class="case-item" tabindex="0"></div><p class="other"></p></div>`;
    return document.querySelector(".case-grid");
  };
  it("không có grid thì bỏ qua", () => {
    expect(() => new CaseAccordion(null).init()).not.toThrow();
  });
  it("mở một thẻ, đóng khi bấm lại, chỉ một thẻ mở", () => {
    const grid = setup();
    new CaseAccordion(grid).init();
    const [first, second] = grid.querySelectorAll(".case-item");
    first.click();
    expect(first.classList.contains("active")).toBe(true);
    expect(first.querySelector(".case-toggle").textContent).toBe("−");
    second.scrollIntoView = vi.fn();
    second.click();
    expect(first.classList.contains("active")).toBe(false);
    expect(second.scrollIntoView).toHaveBeenCalled();
    second.click();
    expect(second.classList.contains("active")).toBe(false);
    grid.querySelector(".other").click();
  });
  it("bàn phím Enter / Space / phím khác / ngoài thẻ", () => {
    const grid = setup();
    new CaseAccordion(grid).init();
    const first = grid.querySelector(".case-item");
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(first.classList.contains("active")).toBe(true);
    first.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(first.classList.contains("active")).toBe(false);
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "x", bubbles: true }));
    grid.querySelector(".other").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(first.classList.contains("active")).toBe(false);
  });
});

describe("CvModal", () => {
  it("không có modal thì bỏ qua", () => {
    expect(() => new CvModal({ modal: null }).init()).not.toThrow();
  });
  it("mở, đóng, bấm nền để đóng; bấm chỗ khác không đóng", () => {
    document.body.innerHTML = '<div id="m"></div><a id="o"></a><span id="c"></span><p id="x"></p>';
    const modal = document.getElementById("m");
    new CvModal({ modal, openButton: document.getElementById("o"), closeButton: document.getElementById("c") }).init();
    document.getElementById("o").click();
    expect(modal.style.display).toBe("block");
    document.getElementById("c").click();
    expect(modal.style.display).toBe("none");
    modal.style.display = "block";
    document.getElementById("x").click();
    expect(modal.style.display).toBe("block");
    modal.click();
    expect(modal.style.display).toBe("none");
  });
  it("chỉ có modal, không có nút", () => {
    const modal = document.createElement("div");
    const m = new CvModal({ modal, win: fakeWin() });
    m.init();
    m.show();
    expect(modal.style.display).toBe("block");
  });
});
