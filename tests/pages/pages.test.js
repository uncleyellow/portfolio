import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { bootstrapHome } from "../../src/pages/home.js";
import { bootstrapCertificates } from "../../src/pages/certificates.js";
import { bootstrapCv } from "../../src/pages/cv.js";
import { CertificatesPage } from "../../src/features/certificates.js";
import { memoryStorage, jsonResponse } from "../helpers.js";

const en = JSON.parse(readFileSync("assets/i18n/en.json", "utf8"));
const vi_ = JSON.parse(readFileSync("assets/i18n/vi.json", "utf8"));

/**
 * fetch giả: trả từ điển i18n và danh sách repo GitHub.
 * @param {string} url URL được gọi.
 * @returns {Promise<object>} Response giả.
 */
const fakeFetch = async url => {
  if (url.endsWith("/en.json")) return jsonResponse(en);
  if (url.endsWith("/vi.json")) return jsonResponse(vi_);
  return jsonResponse([{ name: "r", description: "d", language: "JavaScript", html_url: "https://x",
    stargazers_count: 0, forks_count: 0, fork: false, updated_at: "2026-01-01" }]);
};

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("localStorage", memoryStorage());
});

describe("bootstrapHome", () => {
  it("chạy với trang đầy đủ: i18n, GitHub, đổi ngôn ngữ đổi tiêu đề", async () => {
    document.body.innerHTML = `
      <span id="year"></span><span id="typewriter"></span><div id="githubRepos"></div>
      <div id="skillsGrid"></div><button class="theme-toggle"></button>
      <button class="lang-btn" data-lang="en"></button><button class="lang-btn" data-lang="vi"></button>`;
    const app = bootstrapHome({ storage: memoryStorage() });
    await app.ready;
    expect(document.getElementById("year").textContent).toBe(String(new Date().getFullYear()));
    expect(document.getElementById("githubRepos").textContent).toContain("r");
    expect(document.getElementById("skillsGrid").children.length).toBeGreaterThan(0);
    expect(app.typewriter.getPhrases().length).toBeGreaterThan(0);
    document.querySelector('.lang-btn[data-lang="vi"]').click();
    await vi.waitFor(() => expect(document.title).toContain("Dương"));
    await app.i18n.set("en");
    expect(document.title).toContain("Duong");
    expect(app.github.renderer.getLocale()).toBe("en-US");
  });
  it("trang tối giản (thiếu phần tử, từ điển không có tw) vẫn chạy", async () => {
    document.body.innerHTML = '<div id="githubRepos"></div>';
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({})));
    const app = bootstrapHome();
    await app.ready;
    expect(app.typewriter.getPhrases()).toEqual([]);
    expect(document.getElementById("githubRepos").textContent).toContain("could not be loaded");
  });
});

describe("bootstrapCertificates / bootstrapCv", () => {
  it("trang chứng chỉ", () => {
    document.body.innerHTML = '<div id="certFilters"></div><div id="certGrid"></div>';
    expect(bootstrapCertificates({ storage: memoryStorage() })).toBeInstanceOf(CertificatesPage);
    expect(bootstrapCertificates()).toBeInstanceOf(CertificatesPage);
  });
  it("trang CV mặc định sáng", () => {
    delete document.documentElement.dataset.theme;
    history.replaceState(null, "", "/");
    expect(bootstrapCv({ storage: memoryStorage() }).current).toBe("light");
    expect(bootstrapCv().current).toBe("light");
  });
});
