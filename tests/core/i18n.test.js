import { describe, it, expect, vi, beforeEach } from "vitest";
import { I18nService } from "../../src/core/i18n.js";
import { memoryStorage, jsonResponse } from "../helpers.js";

const DICTS = {
  en: { hello: "Hello", ph: "Name", tw: ["a"] },
  vi: { hello: "Xin chào", ph: "Tên" }
};
const fetcher = vi.fn(async url => {
  const lang = url.split("/").pop().replace(".json", "");
  return DICTS[lang] ? jsonResponse(DICTS[lang]) : jsonResponse({}, false, 404);
});

beforeEach(() => {
  fetcher.mockClear();
  document.body.innerHTML = `
    <p data-i18n="hello">x</p><p data-i18n="missing">keep</p>
    <input data-i18n-placeholder="ph"><input data-i18n-placeholder="nope" placeholder="old">
    <button class="lang-btn" data-lang="en"></button><button class="lang-btn" data-lang="vi"></button>`;
});

describe("I18nService", () => {
  it("dùng ngôn ngữ đã lưu", () => {
    expect(new I18nService({ storage: memoryStorage({ lang: "vi" }), fetcher }).lang).toBe("vi");
  });
  it("load áp bản dịch, placeholder, nút và phát langchange", async () => {
    const listener = vi.fn();
    document.addEventListener("langchange", listener, { once: true });
    const i18n = new I18nService({ storage: memoryStorage(), fetcher });
    await i18n.load();
    expect(document.querySelector('[data-i18n="hello"]').innerHTML).toBe("Hello");
    expect(document.querySelector('[data-i18n="missing"]').innerHTML).toBe("keep");
    expect(document.querySelector('[data-i18n-placeholder="ph"]').placeholder).toBe("Name");
    expect(document.querySelector('[data-i18n-placeholder="nope"]').placeholder).toBe("old");
    expect(document.querySelector('[data-lang="en"]').classList.contains("active")).toBe(true);
    expect(document.documentElement.lang).toBe("en");
    expect(listener).toHaveBeenCalled();
  });
  it("set lưu ngôn ngữ và tải lại", async () => {
    const storage = memoryStorage();
    const i18n = new I18nService({ storage, fetcher });
    await i18n.set("vi");
    expect(storage.getItem("lang")).toBe("vi");
    expect(i18n.t("hello")).toBe("Xin chào");
  });
  it("tải lỗi thì dùng ngôn ngữ dự phòng", async () => {
    const i18n = new I18nService({ storage: memoryStorage(), fetcher });
    await i18n.load("jp");
    expect(i18n.lang).toBe("jp");
    expect(i18n.t("hello")).toBe("Hello");
  });
  it("t trả fallback khi thiếu khoá", () => {
    const i18n = new I18nService({ storage: memoryStorage(), fetcher });
    expect(i18n.t("x", "fb")).toBe("fb");
    expect(i18n.t("x")).toBe("");
  });
  it("tham số mặc định dùng localStorage và fetch toàn cục", async () => {
    vi.stubGlobal("localStorage", memoryStorage());
    vi.stubGlobal("fetch", fetcher);
    const i18n = new I18nService();
    await i18n.load();
    expect(i18n.t("hello")).toBe("Hello");
    vi.unstubAllGlobals();
  });
});
