/**
 * @file Composition root của trang chứng chỉ.
 * @module pages/certificates
 */
import { CERTIFICATES, CERT_CATEGORIES, CERT_UI } from "../data/certificates.js";
import { CONFIG } from "../data/config.js";
import { mountTheme } from "../core/theme.js";
import { CertificateRepository, LanguageService, CertificateRenderer, CertificatesPage, cardStrategies }
  from "../features/certificates.js";

/**
 * Khởi động trang chứng chỉ.
 * @param {object} [options] Tuỳ chọn.
 * @param {Storage} [options.storage=localStorage] Nơi lưu ngôn ngữ và theme.
 * @returns {CertificatesPage} Trang đã khởi tạo.
 */
export function bootstrapCertificates({ storage = globalThis.localStorage } = {}) {
  mountTheme({ storage });
  return new CertificatesPage({
    repo: new CertificateRepository(CERTIFICATES),
    language: new LanguageService(storage, CERT_UI, CONFIG.DEFAULT_LANG),
    renderer: new CertificateRenderer(cardStrategies, CERT_CATEGORIES),
    root: { grid: document.getElementById("certGrid"), filters: document.getElementById("certFilters") }
  }).init();
}
