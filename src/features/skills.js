/**
 * @file Mục "Technical Skills": hiển thị kỹ năng kèm bằng chứng (năm bắt đầu + dự án đã dùng)
 * thay cho thanh phần trăm tự chấm.
 * @module features/skills
 */
import { escapeHTML } from "../core/html.js";

/**
 * @typedef {object} Skill
 * @property {string} id Mã kỹ năng.
 * @property {string} icon Emoji.
 * @property {string} name Tên hiển thị.
 * @property {number} [since] Năm bắt đầu dùng (không có thì không hiện số năm).
 * @property {string[]} tags Công nghệ liên quan.
 * @property {string[]} projects Dự án đã dùng.
 */

/**
 * @typedef {object} SkillLabels
 * @property {string} yrs Chữ "năm".
 * @property {string} since Chữ "Từ".
 * @property {string} used Chữ "Đã dùng trong".
 */

/**
 * Tạo nhãn kinh nghiệm, ví dụ "Since 2021 · 5+ yrs"; dưới 1 năm thì "<1".
 * @param {Skill} skill Kỹ năng.
 * @param {SkillLabels} ui Nhãn theo ngôn ngữ.
 * @param {number} [year] Năm hiện tại (truyền vào khi test).
 * @returns {string} Nhãn, hoặc chuỗi rỗng nếu không có `since`.
 */
export function experienceLabel(skill, ui, year = new Date().getFullYear()) {
  if (!skill.since) return "";
  const years = year - skill.since;
  const amount = years >= 1 ? String(years) + "+" : "<1";
  return `${ui.since} ${skill.since} · ${amount} ${ui.yrs}`;
}

/** Dựng HTML cho một thẻ kỹ năng. */
export class SkillCardRenderer {
  /**
   * Dựng HTML cho một kỹ năng (tên, nhãn năm, tag, dự án đã dùng).
   * @param {Skill} skill Kỹ năng.
   * @param {SkillLabels} ui Nhãn theo ngôn ngữ.
   * @returns {string} HTML của thẻ.
   */
  render(skill, ui) {
    const exp = experienceLabel(skill, ui);
    const tags = skill.tags.map(tag => `<span>${escapeHTML(tag)}</span>`).join("");
    return `
      <div class="skill-group reveal visible">
        <div class="skill-group-head">
          <span class="skill-icon">${skill.icon}</span>
          <span class="skill-group-name">${escapeHTML(skill.name)}</span>
          ${exp ? `<span class="skill-exp">${escapeHTML(exp)}</span>` : ""}
        </div>
        <div class="skill-group-tags">${tags}</div>
        <div class="skill-group-used"><b>${ui.used}:</b> ${skill.projects.map(escapeHTML).join(" · ")}</div>
      </div>`;
  }
}

/** Điều phối mục kỹ năng: hiển thị và vẽ lại khi đổi ngôn ngữ. */
export class SkillsSection {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} deps Phụ thuộc.
   * @param {Skill[]} deps.skills Danh sách kỹ năng.
   * @param {Record<string, SkillLabels>} deps.ui Nhãn theo từng ngôn ngữ.
   * @param {SkillCardRenderer} deps.renderer Bộ dựng thẻ.
   * @param {HTMLElement} deps.container Nơi hiển thị.
   * @param {() => string} deps.getLang Hàm trả về ngôn ngữ hiện tại.
   */
  constructor({ skills, ui, renderer, container, getLang }) {
    Object.assign(this, { skills, ui, renderer, container, getLang });
  }

  /**
   * Hiển thị lần đầu và lắng nghe `langchange`.
   * @returns {SkillsSection} Chính nó.
   */
  init() {
    this.render();
    document.addEventListener("langchange", () => this.render());
    return this;
  }

  /** Vẽ toàn bộ thẻ theo ngôn ngữ hiện tại (không có nhãn thì dùng tiếng Anh). */
  render() {
    const ui = this.ui[this.getLang()] ?? this.ui.en;
    this.container.innerHTML = this.skills.map(skill => this.renderer.render(skill, ui)).join("");
  }
}
