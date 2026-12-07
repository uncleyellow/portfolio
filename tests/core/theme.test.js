import { describe, it, expect, vi, beforeEach } from "vitest";
import { ThemeService, ThemeToggle, mountTheme, THEMES, isTheme, systemPrefersLight, THEME_STORAGE_KEY }
  from "../../src/core/theme.js";
import { memoryStorage } from "../helpers.js";

const make = (opts = {}) => new ThemeService({ storage: memoryStorage(), search: "", prefersLight: () => false, ...opts });

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  document.body.innerHTML = "";
});

describe("isTheme / systemPrefersLight", () => {
  it("nhận diện theme hợp lệ", () => {
    expect(isTheme("light")).toBe(true);
    expect(isTheme("blue")).toBe(false);
  });
  it("đọc matchMedia khi có", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    expect(systemPrefersLight()).toBe(true);
    vi.unstubAllGlobals();
  });
  it("không có matchMedia thì trả false", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(systemPrefersLight()).toBe(false);
    vi.unstubAllGlobals();
  });
});

describe("ThemeService.resolve", () => {
  it("ưu tiên query string", () => {
    expect(make({ search: "?theme=light" }).resolve()).toBe("light");
  });
  it("sau đó tới giá trị đã lưu", () => {
    expect(make({ storage: memoryStorage({ [THEME_STORAGE_KEY]: "light" }) }).resolve()).toBe("light");
  });
  it("sau đó theo hệ điều hành", () => {
    expect(make({ prefersLight: () => true }).resolve()).toBe("light");
    expect(make({ prefersLight: () => false }).resolve()).toBe("dark");
  });
  it("tắt useSystem thì dùng fallback", () => {
    expect(make({ useSystem: false, fallback: "light" }).resolve()).toBe("light");
  });
  it("dùng giá trị mặc định của constructor", () => {
    vi.stubGlobal("localStorage", memoryStorage());
    const service = new ThemeService();
    expect([THEMES.LIGHT, THEMES.DARK]).toContain(service.resolve());
    vi.unstubAllGlobals();
  });
  it("không có location vẫn chạy", () => {
    vi.stubGlobal("location", undefined);
    expect(make({ search: undefined }).resolve()).toBe("dark");
    vi.unstubAllGlobals();
  });
});

describe("ThemeService apply / set / toggle", () => {
  it("apply gắn data-theme và phát sự kiện", () => {
    const listener = vi.fn();
    document.addEventListener("themechange", listener);
    expect(make().apply("light")).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(listener).toHaveBeenCalled();
    expect(make().apply()).toBe("dark");
  });
  it("current đọc từ DOM hoặc tính lại", () => {
    const service = make();
    expect(service.current).toBe("dark");
    document.documentElement.dataset.theme = "light";
    expect(service.current).toBe("light");
  });
  it("set lưu và toggle đảo theme", () => {
    const storage = memoryStorage();
    const service = make({ storage });
    service.set("dark");
    expect(storage.getItem("theme")).toBe("dark");
    expect(service.toggle()).toBe("light");
    expect(service.toggle()).toBe("dark");
  });
});

describe("ThemeToggle & mountTheme", () => {
  it("render icon và aria theo theme, click thì đổi", () => {
    document.body.innerHTML = '<button class="theme-toggle"></button>';
    const button = document.querySelector("button");
    const service = make();
    service.apply("dark");
    const toggle = new ThemeToggle(service, [button]).init();
    expect(toggle).toBeInstanceOf(ThemeToggle);
    expect(button.textContent).toBe("☀️");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    button.click();
    expect(button.textContent).toBe("🌙");
    expect(button.getAttribute("aria-label")).toBe("Switch to dark theme");
  });
  it("mountTheme tạo service và gắn nút", () => {
    document.body.innerHTML = '<button class="theme-toggle"></button>';
    const service = mountTheme({ storage: memoryStorage(), search: "?theme=light", prefersLight: () => false });
    expect(service.current).toBe("light");
    expect(document.querySelector("button").textContent).toBe("🌙");
  });
  it("mountTheme dùng tham số mặc định", () => {
    vi.stubGlobal("localStorage", memoryStorage());
    expect(mountTheme()).toBeInstanceOf(ThemeService);
    vi.unstubAllGlobals();
  });
});
