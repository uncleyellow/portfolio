import { SKILLS, SKILL_UI } from "./constants/skills.js";

const esc = (v = "") => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Pure: experience label for a skill, or "" when no start year is known. */
export const experienceLabel = (skill, ui, year = new Date().getFullYear()) =>
  skill.since
    ? `${ui.since} ${skill.since} · ${year - skill.since >= 1 ? `${year - skill.since}+` : "<1"} ${ui.yrs}`
    : "";

/** View: one skill -> HTML. */
export class SkillCardRenderer {
  render(skill, ui) {
    const exp = experienceLabel(skill, ui);
    return `
      <div class="skill-group reveal visible">
        <div class="skill-group-head">
          <span class="skill-icon">${skill.icon}</span>
          <span class="skill-group-name">${esc(skill.name)}</span>
          ${exp ? `<span class="skill-exp">${esc(exp)}</span>` : ""}
        </div>
        <div class="skill-group-tags">${skill.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
        <div class="skill-group-used"><b>${ui.used}:</b> ${skill.projects.map(esc).join(" · ")}</div>
      </div>`;
  }
}

/** Orchestrator: depends on injected data/renderer, re-renders on language change. */
export class SkillsSection {
  constructor({ skills, ui, renderer, container, getLang }) {
    Object.assign(this, { skills, ui, renderer, container, getLang });
  }
  init() {
    this.render();
    document.addEventListener("langchange", () => this.render());
  }
  render() {
    const ui = this.ui[this.getLang()] ?? this.ui.en;
    this.container.innerHTML = this.skills.map(s => this.renderer.render(s, ui)).join("");
  }
}

const container = document.getElementById("skillsGrid");
if (container) {
  new SkillsSection({
    skills: SKILLS, ui: SKILL_UI, renderer: new SkillCardRenderer(), container,
    getLang: () => localStorage.getItem("lang") || "en"
  }).init();
}
