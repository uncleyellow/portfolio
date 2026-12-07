/**
 * @file Composition root của trang chủ: tạo từng tính năng với phụ thuộc của nó rồi khởi chạy.
 * Không chứa logic nghiệp vụ (Dependency Inversion) — xem `src/core` và `src/features`.
 * @module pages/home
 */
import { CONFIG, TEXT, SELECTORS, REVEAL_SELECTOR, localeFor } from "../data/config.js";
import { SKILLS, SKILL_UI } from "../data/skills.js";
import { I18nService } from "../core/i18n.js";
import { mountTheme } from "../core/theme.js";
import { Typewriter } from "../features/typewriter.js";
import { GithubClient, FeaturedRepoPolicy, RepoCardRenderer, GithubSection } from "../features/github.js";
import { FileValidator, FileUploadWidget } from "../features/file-upload.js";
import { SkillCardRenderer, SkillsSection } from "../features/skills.js";
import { IntroSequence } from "../features/intro.js";
import { Ripple } from "../features/ui/ripple.js";
import { PointerEffects } from "../features/ui/pointer-effects.js";
import { ScrollProgress } from "../features/ui/scroll-progress.js";
import { NavController } from "../features/ui/nav-controller.js";
import { Reveal } from "../features/ui/reveal.js";
import { CaseAccordion } from "../features/ui/case-accordion.js";
import { CvModal } from "../features/ui/cv-modal.js";

/**
 * Lấy phần tử theo id.
 * @param {string} id Id phần tử.
 * @returns {HTMLElement|null} Phần tử hoặc `null`.
 */
const byId = id => document.getElementById(id);

/**
 * Khởi động toàn bộ trang chủ.
 * @param {object} [options] Tuỳ chọn.
 * @param {Storage} [options.storage=localStorage] Nơi lưu ngôn ngữ và theme.
 * @returns {{i18n: I18nService, theme: import("../core/theme.js").ThemeService,
 *   typewriter: Typewriter, github: GithubSection, ready: Promise<void>}} Các dịch vụ đã tạo
 *   (`ready` hoàn tất khi ngôn ngữ và GitHub đã tải xong).
 */
export function bootstrapHome({ storage = globalThis.localStorage } = {}) {
  const yearEl = byId(SELECTORS.year);
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const i18n = new I18nService({ storage, defaultLang: CONFIG.DEFAULT_LANG, fallbackLang: CONFIG.DEFAULT_LANG });
  const t = (key, fallback) => i18n.t(key, fallback);
  const theme = mountTheme({ storage });

  new IntroSequence({ screen: byId("introScreen"), label: byId("introGreeting") }).start();
  new Ripple(".btn-primary, .contact-cv").init();
  new PointerEffects({ orb: byId("orb") }).init();
  new ScrollProgress(byId("progressBar")).init();
  new NavController({ navbar: byId("navbar"), hamburger: byId("hamburger"), mobileMenu: byId("mobileMenu") }).init();
  new Reveal({ selector: REVEAL_SELECTOR }).init();
  new CaseAccordion(document.querySelector(".case-grid")).init();
  new CvModal({
    modal: byId(SELECTORS.cvModal),
    openButton: byId(SELECTORS.openCV),
    closeButton: document.querySelector(SELECTORS.cvClose)
  }).init();
  new FileUploadWidget({ validator: new FileValidator(), t }).init();

  const skillsGrid = byId(SELECTORS.skillsGrid);
  if (skillsGrid) {
    new SkillsSection({ skills: SKILLS, ui: SKILL_UI, renderer: new SkillCardRenderer(),
      container: skillsGrid, getLang: () => i18n.lang }).init();
  }

  const typewriter = new Typewriter({ element: byId(SELECTORS.typewriter), getPhrases: () => i18n.dict.tw || [] });
  const github = new GithubSection({
    client: new GithubClient({ username: CONFIG.GITHUB_USERNAME, apiBase: CONFIG.GITHUB_API }),
    policy: new FeaturedRepoPolicy(CONFIG.GITHUB_REPO_LIMIT),
    renderer: new RepoCardRenderer(() => localeFor(i18n.lang)),
    container: byId(SELECTORS.githubContainer),
    t
  });

  document.addEventListener("langchange", () => {
    document.title = i18n.lang === CONFIG.VI_LANG ? TEXT.TITLE_VI : TEXT.TITLE_EN;
    typewriter.reset();
  });
  document.querySelectorAll(".lang-btn").forEach(btn =>
    btn.addEventListener("click", () => i18n.set(btn.dataset.lang)));

  const ready = i18n.load().then(() => {
    typewriter.start();
    return github.load();
  });
  return { i18n, theme, typewriter, github, ready };
}
