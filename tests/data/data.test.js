import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { CERTIFICATES, CERT_UI, CERT_CATEGORIES } from "../../src/data/certificates.js";
import { SKILLS, SKILL_UI } from "../../src/data/skills.js";
import { CONFIG, localeFor } from "../../src/data/config.js";

describe("dữ liệu", () => {
  it("chứng chỉ: id duy nhất, nhóm hợp lệ, file PDF tồn tại", () => {
    const ids = CERTIFICATES.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    CERTIFICATES.forEach(c => {
      expect(CERT_CATEGORIES[c.category]).toBeDefined();
      if (c.file) expect(existsSync(c.file)).toBe(true);
    });
    expect(Object.keys(CERT_UI.en)).toEqual(Object.keys(CERT_UI.vi));
  });
  it("kỹ năng: mọi kỹ năng có dự án chứng minh", () => {
    SKILLS.forEach(s => expect(s.projects.length).toBeGreaterThan(0));
    expect(Object.keys(SKILL_UI.en)).toEqual(Object.keys(SKILL_UI.vi));
  });
  it("i18n: en và vi có cùng bộ khoá", () => {
    const en = JSON.parse(readFileSync("assets/i18n/en.json", "utf8"));
    const vi = JSON.parse(readFileSync("assets/i18n/vi.json", "utf8"));
    expect(Object.keys(vi).sort()).toEqual(Object.keys(en).sort());
  });
  it("localeFor", () => {
    expect(localeFor(CONFIG.VI_LANG)).toBe("vi-VN");
    expect(localeFor("en")).toBe("en-US");
  });
});
