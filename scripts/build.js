/**
 * @file Build bản production vào thư mục `dist/`.
 *
 * - Gộp (bundle) + minify JS bằng esbuild, bỏ comment/JSDoc, đổi tên biến, xoá `console`/`debugger`,
 *   KHÔNG xuất source map → DevTools chỉ thấy code đã nén, không thấy mã nguồn gốc.
 * - Minify CSS và JSON i18n; bỏ comment HTML.
 * - Chép ảnh, chứng chỉ PDF, CV PDF, robots.txt, sitemap.xml, manifest, 404.html.
 *
 * Lưu ý: code chạy trên trình duyệt KHÔNG thể mã hoá tuyệt đối (trình duyệt phải đọc được để chạy);
 * minify + đổi tên chỉ làm code khó đọc / khó sao chép.
 */
import { build } from "esbuild";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const OUT = "dist";
const ENTRIES = { home: "src/entries/home.js", certificates: "src/entries/certificates.js", cv: "src/entries/cv.js" };
const PAGES = ["index.html", "certificates.html", "Khanh_CV.html", "404.html"];
const STATIC = ["assets/img", "assets/certs", "Duong Dinh Khanh — CV.pdf", "robots.txt", "sitemap.xml",
  "manifest.webmanifest"];

/** Tuỳ chọn esbuild dùng chung cho mọi file JS. */
const JS_OPTIONS = {
  bundle: true,
  minify: true,
  target: "es2020",
  legalComments: "none",
  drop: ["console", "debugger"],
  sourcemap: false,
  logLevel: "warning"
};

/**
 * Bundle + minify các entry module và script theme-init.
 * @returns {Promise<void>}
 */
async function buildJs() {
  await build({ ...JS_OPTIONS, entryPoints: ENTRIES, format: "esm", outdir: join(OUT, "assets/js"), entryNames: "[name]" });
  await build({ ...JS_OPTIONS, entryPoints: ["src/theme-init.js"], format: "iife", outfile: join(OUT, "assets/js/theme-init.js") });
}

/**
 * Minify toàn bộ CSS.
 * @returns {Promise<void>}
 */
async function buildCss() {
  const files = (await readdir("assets/css")).filter(f => f.endsWith(".css")).map(f => join("assets/css", f));
  await build({ entryPoints: files, minify: true, outdir: join(OUT, "assets/css"), logLevel: "warning" });
}

/**
 * Minify các file i18n JSON.
 * @returns {Promise<void>}
 */
async function buildI18n() {
  await mkdir(join(OUT, "assets/i18n"), { recursive: true });
  for (const file of await readdir("assets/i18n")) {
    const json = JSON.parse(await readFile(join("assets/i18n", file), "utf8"));
    await writeFile(join(OUT, "assets/i18n", file), JSON.stringify(json));
  }
}

/**
 * Đổi đường dẫn script sang bản build và bỏ comment HTML.
 * @param {string} html Nội dung HTML gốc.
 * @returns {string} HTML cho production.
 */
export function transformHtml(html) {
  return html
    .replaceAll("./src/entries/", "./assets/js/")
    .replaceAll("./src/theme-init.js", "./assets/js/theme-init.js")
    .replaceAll(/<!--[\s\S]*?-->/g, "")
    .replaceAll(/\n\s*\n/g, "\n");
}

/**
 * Xử lý các trang HTML.
 * @returns {Promise<void>}
 */
async function buildHtml() {
  for (const page of PAGES) {
    await writeFile(join(OUT, page), transformHtml(await readFile(page, "utf8")));
  }
}

/**
 * Chép tài nguyên tĩnh.
 * @returns {Promise<void>}
 */
async function copyStatic() {
  for (const item of STATIC) {
    await cp(item, join(OUT, item), { recursive: true });
  }
  await writeFile(join(OUT, ".nojekyll"), "");
}

/**
 * Chạy toàn bộ quy trình build.
 * @returns {Promise<void>}
 */
export async function main() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  await Promise.all([buildJs(), buildCss(), buildI18n(), buildHtml(), copyStatic()]);
  console.log(`✔ Build xong → ${OUT}/`);
}

if (process.argv[1]?.endsWith("build.js")) await main();
