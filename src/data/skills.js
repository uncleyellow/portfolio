/**
 * @file Danh mục kỹ năng (chỉ dữ liệu).
 * Thêm kỹ năng = thêm một object (nguyên tắc Open/Closed).
 * `since` (năm) được đổi thành "N+ năm" lúc hiển thị nên không bao giờ lỗi thời.
 * Chỉ ghi kỹ năng có dự án chứng minh trong `projects`.
 * @module data/skills
 */

/** @type {import("../features/skills.js").Skill[]} Danh sách kỹ năng. */
export const SKILLS = [
  { id: "angular", icon: "🅰️", name: "Angular", since: 2021,
    tags: ["NgRx", "AngularJS", "Enterprise UI"],
    projects: ["GEHC FMT", "Cebu Pacific Air", "Techcombank", "Hospital LIS", "Viettel", "RATRACO"] },
  { id: "ts", icon: "💛", name: "TypeScript / JavaScript", since: 2021,
    tags: ["ES2022", "Type-safe APIs", "SOLID"],
    projects: ["All production projects"] },
  { id: "formio", icon: "🧩", name: "Form.io", since: 2026,
    tags: ["Schema-driven forms", "Custom components", "Validation"],
    projects: ["GEHC FMT"] },
  { id: "ai", icon: "🤖", name: "AI / LLM", since: 2024,
    tags: ["Claude API", "Ollama", "YOLOv8", "Agents"],
    projects: ["GEHC FMT — Fleet Intelligent", "RATRACO", "Freelance AI automation"] },
  { id: "react", icon: "⚛️", name: "React / React Native",
    tags: ["Mobile", "Cross-platform"],
    projects: ["Japanese Learning App"] },
  { id: "backend", icon: "🟢", name: "Node.js & Python",
    tags: ["REST API", "Microservices", "SQL / MongoDB"],
    projects: ["RATRACO", "Driving School System", "Freelance (Canada)"] },
  { id: "quality", icon: "✅", name: "Code Quality",
    tags: ["Code review", "SonarQube", "Unit testing", "SOLID"],
    projects: ["Cebu Pacific Air", "Techcombank", "GEHC FMT"] }
];

/** @type {Record<string, import("../features/skills.js").SkillLabels>} Nhãn theo ngôn ngữ. */
export const SKILL_UI = {
  en: { yrs: "yrs", since: "Since", used: "Used in" },
  vi: { yrs: "năm", since: "Từ", used: "Đã dùng trong" }
};
