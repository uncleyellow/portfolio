import { describe, it, expect, vi, beforeEach } from "vitest";
import { memoryStorage } from "../helpers.js";

/**
 * Chạy theme-init.js như trình duyệt.
 * @param {object} [options] Tuỳ chọn.
 * @param {string} [options.search=""] Query string.
 * @param {string} [options.fixedDefault] Giá trị data-theme-default.
 * @param {boolean} [options.light=false] Hệ điều hành dùng theme sáng.
 * @returns {Promise<string|undefined>} Theme được gắn.
 */
async function run({ search = "", fixedDefault, light = false } = {}) {
  history.replaceState(null, "", `/${search}`);
  const script = document.createElement("script");
  if (fixedDefault) script.dataset.themeDefault = fixedDefault;
  Object.defineProperty(document, "currentScript", { configurable: true, get: () => script });
  vi.stubGlobal("matchMedia", () => ({ matches: light }));
  await load();
  return document.documentElement.dataset.theme;
}

/**
 * Nạp lại script theme-init (bỏ cache module) để nó chạy lại.
 * @returns {Promise<void>}
 */
async function load() {
  vi.resetModules();
  await import("../../src/theme-init.js");
}

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  vi.stubGlobal("localStorage", memoryStorage());
});

describe("theme-init", () => {
  it("URL > đã lưu > mặc định cố định > hệ điều hành", async () => {
    expect(await run({ search: "?theme=light" })).toBe("light");
    localStorage.setItem("theme", "light");
    expect(await run()).toBe("light");
    localStorage.clear();
    expect(await run({ fixedDefault: "light" })).toBe("light");
    expect(await run({ light: true })).toBe("light");
    expect(await run()).toBe("dark");
  });
  it("localStorage bị chặn thì dùng mặc định", async () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("blocked"); } });
    expect(await run({ fixedDefault: "light" })).toBe("light");
    expect(await run()).toBe("dark");
  });
  it("không có matchMedia / currentScript", async () => {
    vi.stubGlobal("matchMedia", undefined);
    Object.defineProperty(document, "currentScript", { configurable: true, get: () => null });
    await load();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
