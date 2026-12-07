/**
 * @file Mục "GitHub Projects": tải repo công khai và hiển thị dạng thẻ.
 *
 * SOLID:
 * - {@link GithubClient}: chỉ gọi API.
 * - {@link FeaturedRepoPolicy}: chỉ quyết định repo nào được hiển thị (thay policy không ảnh hưởng phần khác).
 * - {@link RepoCardRenderer}: chỉ dựng HTML.
 * - {@link GithubSection}: điều phối 3 phần trên, các phụ thuộc được truyền vào.
 * @module features/github
 */
import { escapeHTML } from "../core/html.js";
import { logger } from "../core/logger.js";

/** Màu chấm ngôn ngữ lập trình hiển thị trên thẻ repo. */
export const LANGUAGE_COLORS = Object.freeze({
  JavaScript: "#f7df1e", TypeScript: "#3178c6", Python: "#3776ab", HTML: "#e34f26", CSS: "#38bdf8",
  Java: "#f97316", CSharp: "#a855f7", PHP: "#777bb4", Vue: "#42b883", React: "#61dafb"
});

/** Màu mặc định khi ngôn ngữ không có trong {@link LANGUAGE_COLORS}. */
export const DEFAULT_LANGUAGE_COLOR = "#38bdf8";

/**
 * @typedef {object} GithubRepo Một repo trả về từ GitHub REST API (chỉ các trường dùng tới).
 * @property {string} name Tên repo.
 * @property {string|null} description Mô tả.
 * @property {string|null} language Ngôn ngữ chính.
 * @property {string} html_url Link repo.
 * @property {number} stargazers_count Số sao.
 * @property {number} forks_count Số fork.
 * @property {boolean} fork Repo có phải fork không.
 * @property {string} updated_at Thời điểm cập nhật (ISO).
 */

/** Gọi GitHub REST API. */
export class GithubClient {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} options Cấu hình.
   * @param {string} options.username Tài khoản GitHub.
   * @param {string} options.apiBase Địa chỉ API, ví dụ `https://api.github.com/users/`.
   * @param {(url: string, init?: object) => Promise<Response>} [options.fetcher=fetch] Hàm gọi HTTP.
   */
  constructor({ username, apiBase, fetcher = (...args) => globalThis.fetch(...args) }) {
    Object.assign(this, { username, apiBase, fetcher });
  }

  /**
   * Lấy tối đa 100 repo, sắp theo thời gian cập nhật.
   * @returns {Promise<GithubRepo[]>} Danh sách repo.
   * @throws {Error} Khi API trả lỗi.
   */
  async repos() {
    const res = await this.fetcher(`${this.apiBase}${this.username}/repos?sort=updated&per_page=100`,
      { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
    return res.json();
  }
}

/** Chính sách chọn repo nổi bật: bỏ fork, bỏ repo không mô tả, ưu tiên nhiều sao rồi mới cập nhật gần nhất. */
export class FeaturedRepoPolicy {
  /**
   * Khởi tạo đối tượng.
   * @param {number} [limit=6] Số repo tối đa.
   */
  constructor(limit = 6) {
    this.limit = limit;
  }

  /**
   * So sánh hai repo để sắp xếp.
   * @param {GithubRepo} a Repo thứ nhất.
   * @param {GithubRepo} b Repo thứ hai.
   * @returns {number} Số âm nếu `a` đứng trước `b`.
   */
  static compare(a, b) {
    return (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at));
  }

  /**
   * Lọc và sắp xếp repo.
   * @param {GithubRepo[]} repos Danh sách gốc.
   * @returns {GithubRepo[]} Danh sách đã chọn.
   */
  select(repos) {
    return repos.filter(repo => !repo.fork && repo.description)
      .sort(FeaturedRepoPolicy.compare)
      .slice(0, this.limit);
  }
}

/** Dựng HTML cho thẻ repo. */
export class RepoCardRenderer {
  /**
   * Khởi tạo đối tượng.
   * @param {() => string} getLocale Hàm trả về locale hiện tại (vd. "vi-VN") để định dạng ngày.
   */
  constructor(getLocale) {
    this.getLocale = getLocale;
  }

  /**
   * Định dạng ngày cập nhật dạng "Thg 12, 2026".
   * @param {string|undefined} iso Ngày ISO.
   * @returns {string} Chuỗi ngày hoặc chuỗi rỗng.
   */
  formatDate(iso) {
    if (!iso) return "";
    return new Intl.DateTimeFormat(this.getLocale(), { year: "numeric", month: "short" }).format(new Date(iso));
  }

  /**
   * Dựng HTML một thẻ repo (mọi dữ liệu ngoài đều đã escape).
   * @param {GithubRepo} repo Repo.
   * @returns {string} HTML của thẻ.
   */
  card(repo) {
    const name = escapeHTML(repo.name);
    const color = LANGUAGE_COLORS[repo.language] || DEFAULT_LANGUAGE_COLOR;
    const updated = this.formatDate(repo.updated_at);
    return `
      <article class="github-card visible">
        <div class="github-card-top"><div class="github-icon">⌘</div>
          <div class="github-meta"><span>⭐ ${repo.stargazers_count}</span><span>🍴 ${repo.forks_count}</span></div></div>
        <h3 class="github-title">${name}</h3>
        <p class="github-desc">${escapeHTML(repo.description)}</p>
        <div class="github-footer">
          <div class="github-language"><span class="github-language-dot" style="background:${color}"></span>
            <span>${escapeHTML(repo.language || "Code")}</span>${updated ? `<span>· ${updated}</span>` : ""}</div>
          <a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="github-link"
             aria-label="Open ${name} repository">→</a>
        </div>
      </article>`;
  }
}

/** Điều phối việc tải và hiển thị mục GitHub. */
export class GithubSection {
  /**
   * Khởi tạo đối tượng với các phụ thuộc / tuỳ chọn được truyền vào.
   * @param {object} deps Các phụ thuộc.
   * @param {GithubClient} deps.client Client gọi API.
   * @param {FeaturedRepoPolicy} deps.policy Chính sách chọn repo.
   * @param {RepoCardRenderer} deps.renderer Bộ dựng HTML.
   * @param {HTMLElement|null} deps.container Nơi hiển thị.
   * @param {(key: string, fallback: string) => string} deps.t Hàm dịch.
   */
  constructor({ client, policy, renderer, container, t }) {
    Object.assign(this, { client, policy, renderer, container, t });
  }

  /**
   * Tải repo và hiển thị; lỗi hoặc không có repo thì hiện thông báo.
   * @returns {Promise<void>}
   */
  async load() {
    if (!this.container) return;
    this.container.classList.add("loading");
    try {
      const items = this.policy.select(await this.client.repos());
      this.container.innerHTML = items.length
        ? items.map(repo => this.renderer.card(repo)).join("")
        : this.message("github.empty", "No public repositories with descriptions found.");
    } catch (error) {
      logger.error("GitHub error", error);
      this.container.innerHTML = this.message("github.error", "GitHub repositories could not be loaded right now.");
    } finally {
      this.container.classList.remove("loading");
    }
  }

  /**
   * HTML thông báo trạng thái (rỗng / lỗi).
   * @param {string} key Khoá i18n.
   * @param {string} fallback Nội dung khi chưa có bản dịch.
   * @returns {string} HTML.
   */
  message(key, fallback) {
    return `<div class="github-empty">${this.t(key, fallback)}</div>`;
  }
}
