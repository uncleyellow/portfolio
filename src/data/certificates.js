/**
 * @file Danh mục chứng chỉ (chỉ dữ liệu).
 * Thêm chứng chỉ mới: thêm MỘT object vào {@link CERTIFICATES} và PDF vào `assets/certs/`
 * (nguyên tắc Open/Closed — không cần sửa file khác).
 * `status`: "active" | "upcoming" (upcoming hiện thẻ "Sắp có", không có link).
 * @module data/certificates
 */
/** Tên nhóm chứng chỉ theo ngôn ngữ. */
export const CERT_CATEGORIES = {
  ai: { en: "AI", vi: "AI" },
  data: { en: "Data Engineering", vi: "Kỹ thuật dữ liệu" },
  language: { en: "Language", vi: "Ngôn ngữ" },
  education: { en: "Education", vi: "Học vấn" }
};

/** @type {import("../features/certificates.js").Certificate[]} Danh sách chứng chỉ. */
export const CERTIFICATES = [
  {
    id: "claude-architect-professional",
    category: "ai",
    status: "active",
    icon: "🤖",
    issuer: "Anthropic",
    name: { en: "Claude Certified Architect — Professional", vi: "Claude Certified Architect — Professional" },
    issued: "2026-11-19",
    expires: "2027-11-19",
    verifyUrl: "https://www.credly.com/badges/94a4b33b-dc06-4983-b9bf-60ff3e905977",
    file: "./assets/certs/claude-certified-architect-professional.pdf",
    skills: ["Claude API", "Agent design", "Tool use / MCP", "Prompt engineering", "LLM architecture"]
  },
  {
    id: "claude-associate-foundations",
    category: "ai",
    status: "active",
    icon: "🧠",
    issuer: "Anthropic",
    name: { en: "Claude Certified Associate — Foundations", vi: "Claude Certified Associate — Foundations" },
    issued: "2026-11-19",
    expires: "2027-11-19",
    verifyUrl: "https://www.credly.com/badges/2a24a698-1579-43a2-8526-95a6bdc254c8",
    file: "./assets/certs/claude-certified-associate-foundations.pdf",
    skills: ["Claude fundamentals", "Prompting", "Responsible AI use"]
  },
  {
    id: "databricks-data-engineer-professional",
    category: "data",
    status: "active",
    icon: "🧱",
    issuer: "Databricks",
    name: { en: "Databricks Certified Data Engineer Professional", vi: "Databricks Certified Data Engineer Professional" },
    issued: "2026-09-07",
    expires: "2028-09-07",
    credentialId: "193414002",
    file: "./assets/certs/databricks-data-engineer-professional.pdf",
    skills: ["Spark", "Delta Lake", "Data pipelines", "Lakehouse"]
  },
  {
    id: "ielts",
    category: "language",
    status: "active",
    icon: "🌐",
    issuer: "IELTS",
    name: { en: "IELTS ~6.5 (B2)", vi: "IELTS ~6.5 (B2)" },
    issued: "2023",
    skills: ["English — professional working proficiency"]
  },
  {
    id: "jlpt",
    category: "language",
    status: "active",
    icon: "🇯🇵",
    issuer: "JLPT",
    name: { en: "JLPT N4", vi: "JLPT N4" },
    issued: "2021",
    skills: ["Japanese"]
  }
  // Add future certificates here, e.g. Claude developer-track exams:
  // { id: "...", category: "ai", status: "upcoming", icon: "🛠️", issuer: "Anthropic",
  //   name: { en: "...", vi: "..." }, skills: [] }
];

/** Nhãn giao diện trang chứng chỉ theo ngôn ngữ. */
export const CERT_UI = {
  en: {
    pageTitle: "Certifications — Duong Dinh Khanh",
    back: "← Back to portfolio",
    tag: "Credentials",
    title: "Certifications",
    sub: "Verified credentials in AI, data engineering and languages.",
    all: "All",
    issued: "Issued",
    expires: "Expires",
    credentialId: "Credential ID",
    verify: "Verify on Credly ↗",
    viewPdf: "View certificate (PDF) ↗",
    upcoming: "Coming soon",
    active: "Valid",
    expired: "Expired",
    empty: "No certificates in this category."
  },
  vi: {
    pageTitle: "Chứng chỉ — Dương Đình Khánh",
    back: "← Về trang portfolio",
    tag: "Chứng chỉ",
    title: "Chứng chỉ",
    sub: "Các chứng chỉ đã xác thực về AI, kỹ thuật dữ liệu và ngoại ngữ.",
    all: "Tất cả",
    issued: "Ngày cấp",
    expires: "Hết hạn",
    credentialId: "Mã chứng chỉ",
    verify: "Xác thực trên Credly ↗",
    viewPdf: "Xem chứng chỉ (PDF) ↗",
    upcoming: "Sắp có",
    active: "Còn hiệu lực",
    expired: "Đã hết hạn",
    empty: "Chưa có chứng chỉ trong nhóm này."
  }
};
