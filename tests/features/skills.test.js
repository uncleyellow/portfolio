import { describe, it, expect } from "vitest";
import { experienceLabel, SkillCardRenderer, SkillsSection } from "../../src/features/skills.js";
import { SKILLS, SKILL_UI } from "../../src/data/skills.js";

const ui = SKILL_UI.en;

describe("experienceLabel", () => {
  it("nhiều năm, dưới 1 năm và không có since", () => {
    expect(experienceLabel({ since: 2021 }, ui, 2026)).toBe("Since 2021 · 5+ yrs");
    expect(experienceLabel({ since: 2026 }, ui, 2026)).toBe("Since 2026 · <1 yrs");
    expect(experienceLabel({}, ui, 2026)).toBe("");
    expect(experienceLabel({ since: 2000 }, ui)).toMatch(/^Since 2000/);
  });
});

describe("SkillCardRenderer", () => {
  it("escape và ẩn nhãn năm khi không có since", () => {
    const r = new SkillCardRenderer();
    expect(r.render({ icon: "x", name: "<b>", tags: ["t"], projects: ["p"] }, ui)).toContain("&lt;b&gt;");
    expect(r.render({ icon: "x", name: "n", tags: [], projects: [] }, ui)).not.toContain("skill-exp");
  });
});

describe("SkillsSection", () => {
  it("render theo ngôn ngữ, vẽ lại khi langchange, thiếu ngôn ngữ thì dùng en", () => {
    const container = document.createElement("div");
    let lang = "vi";
    const section = new SkillsSection({ skills: SKILLS, ui: SKILL_UI, renderer: new SkillCardRenderer(),
      container, getLang: () => lang }).init();
    expect(section).toBeInstanceOf(SkillsSection);
    expect(container.textContent).toContain("Đã dùng trong");
    lang = "jp";
    document.dispatchEvent(new CustomEvent("langchange"));
    expect(container.textContent).toContain("Used in");
    expect(container.querySelectorAll(".skill-group")).toHaveLength(SKILLS.length);
  });
});
