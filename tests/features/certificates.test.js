import { describe, it, expect, beforeEach, vi } from "vitest";
import { CertificateRepository, LanguageService, CertificateRenderer, CertificatesPage, cardStrategies,
  fmtDate, isExpired } from "../../src/features/certificates.js";
import { CERTIFICATES, CERT_CATEGORIES, CERT_UI } from "../../src/data/certificates.js";
import { memoryStorage } from "../helpers.js";

const t = CERT_UI.en;

describe("helpers", () => {
  it("fmtDate", () => {
    expect(fmtDate(undefined, "en")).toBe("");
    expect(fmtDate("2023", "en")).toBe("2023");
    expect(fmtDate("2026-11-19", "en")).toContain("2026");
    expect(fmtDate("2026-11-19", "vi")).toContain("2026");
  });
  it("isExpired", () => {
    expect(isExpired({}, new Date())).toBe(false);
    expect(isExpired({ expires: "2000-01-01" })).toBe(true);
    expect(isExpired({ expires: "2999-01-01" }, new Date("2026-01-01"))).toBe(false);
  });
});

describe("CertificateRepository", () => {
  const repo = new CertificateRepository(CERTIFICATES);
  it("all / byCategory / categories", () => {
    expect(repo.all()).toBe(CERTIFICATES);
    expect(repo.byCategory("all")).toHaveLength(CERTIFICATES.length);
    expect(repo.byCategory("ai").every(c => c.category === "ai")).toBe(true);
    expect(repo.categories()).toContain("data");
  });
});

describe("LanguageService", () => {
  it("đọc / ghi ngôn ngữ, sai thì dùng mặc định", () => {
    const storage = memoryStorage({ lang: "jp" });
    const lang = new LanguageService(storage, CERT_UI, "en");
    expect(lang.lang).toBe("en");
    lang.lang = "vi";
    expect(lang.lang).toBe("vi");
    expect(lang.t()).toBe(CERT_UI.vi);
  });
});

describe("cardStrategies & CertificateRenderer", () => {
  const renderer = new CertificateRenderer(cardStrategies, CERT_CATEGORIES);
  it("thẻ đầy đủ có ngày, mã, link", () => {
    const html = renderer.card({ id: "a", category: "ai", status: "active", icon: "x", issuer: "I",
      name: { en: "N" }, issued: "2026-01-01", expires: "2999-01-01", credentialId: "1",
      verifyUrl: "https://v", file: "f.pdf", skills: ["s"] }, t, "en");
    expect(html).toContain("cert-card-dates");
    expect(html).toContain("Verify");
    expect(html).toContain("cert-card-skills");
  });
  it("thẻ tối giản, hết hạn, trạng thái lạ, tên theo ngôn ngữ thiếu", () => {
    const html = renderer.card({ id: "b", status: "weird", icon: "x", issuer: "I", name: { en: "N" },
      expires: "2000-01-01" }, t, "vi");
    expect(html).toContain("expired");
    expect(html).not.toContain("cert-card-links");
    const min = renderer.card({ id: "c", status: "active", icon: "x", issuer: "I", name: { en: "N" } }, t, "en");
    expect(min).not.toContain("cert-card-dates");
    expect(min).not.toContain("cert-card-skills");
  });
  it("thẻ upcoming", () => {
    expect(renderer.card({ id: "u", status: "upcoming", icon: "x", issuer: "I", name: { en: "N" } }, t, "en"))
      .toContain("Coming soon");
  });
  it("thanh lọc, nhóm lạ thì hiện mã nhóm", () => {
    const html = renderer.filters(["ai", "zzz"], "ai", t, "en");
    expect(html).toContain('cert-filter active" data-cat="ai"');
    expect(html).toContain(">zzz<");
  });
});

describe("CertificatesPage", () => {
  beforeEach(() => {
    document.body.innerHTML = `<span data-t="title"></span>
      <button class="lang-btn" data-lang="en"></button><button class="lang-btn" data-lang="vi"></button>
      <div id="f"></div><div id="g"></div>`;
  });
  const page = (items = CERTIFICATES) => new CertificatesPage({
    repo: new CertificateRepository(items),
    language: new LanguageService(memoryStorage(), CERT_UI, "en"),
    renderer: new CertificateRenderer(cardStrategies, CERT_CATEGORIES),
    root: { filters: document.getElementById("f"), grid: document.getElementById("g") }
  });

  it("init vẽ trang, lọc và đổi ngôn ngữ", () => {
    const p = page().init();
    expect(document.title).toBe(CERT_UI.en.pageTitle);
    expect(document.querySelectorAll(".cert-card")).toHaveLength(CERTIFICATES.length);
    document.querySelector('[data-cat="data"]').click();
    expect(p.category).toBe("data");
    document.getElementById("f").click();
    expect(p.category).toBe("data");
    document.querySelector('.lang-btn[data-lang="vi"]').click();
    expect(document.querySelector('[data-t="title"]').textContent).toBe(CERT_UI.vi.title);
  });
  it("không có chứng chỉ thì hiện thông báo rỗng", () => {
    page([]).init();
    expect(document.getElementById("g").textContent).toContain(CERT_UI.en.empty);
  });
  it("scrollToHash: có id, không có id, không có hash", () => {
    const p = page().init();
    const el = p.scrollToHash("#ielts");
    expect(el.classList.contains("highlight")).toBe(true);
    expect(p.scrollToHash("#nope")).toBeNull();
    expect(p.scrollToHash("")).toBeNull();
    const spy = vi.fn();
    el.scrollIntoView = spy;
    p.scrollToHash("#ielts");
    expect(spy).toHaveBeenCalled();
  });
});
