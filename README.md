# Khanh.dev — Portfolio

Portfolio của Dương Đình Khánh, Frontend / AI-Integrated Fullstack Developer (Angular, Form.io, Claude API). Đây là site tĩnh viết bằng ES modules, không dùng framework.

**Live:** https://uncleyellow.github.io/portfolio/

## Điểm nổi bật
- GEHC FMT (FPT Software → GE HealthCare Saudi Arabia): quản lý thiết bị y tế trên Form.io. Gồm các module AA/AR, Workflow Management (duyệt 1–10 cấp), User Management, Client Onboarding và Fleet Intelligent (chat AI).
- Các dự án khác: Cebu Pacific Air (SmartOSC), Techcombank, nền tảng AI RATRACO, Hospital LIS, Viettel.
- Chứng chỉ: Claude Certified Architect (Professional), Claude Certified Associate (Foundations), Databricks Data Engineer Professional.

## Cấu trúc
```
index.html, certificates.html, Khanh_CV.html, 404.html   các trang
src/
  core/       service dùng chung: html (escape), logger, theme, i18n
  data/       dữ liệu thuần: config, skills, certificates
  features/   mỗi class một trách nhiệm (github, skills, certificates, intro, typewriter, ui/*)
  pages/      composition root của từng trang (bootstrapHome / Certificates / Cv)
  entries/    điểm vào cho mỗi trang
  theme-init.js   gắn data-theme trước khi trang vẽ, để không bị nháy màu
assets/       css, i18n (en/vi), img, certs (PDF)
tests/        Vitest + jsdom, coverage 100%
scripts/build.js            build production ra dist/
tools/build_fpt_cv.py       xuất CV Word theo template FPT
.github/workflows/pages.yml CI: lint, test, build, deploy GitHub Pages
.claude/skills/gehc-fmt/    skill AI cho dự án
```

## Cài đặt
Cần Node.js ≥ 20 và npm.
```bash
npm install
```
> Nếu npm báo lỗi registry (ví dụ registry nội bộ của công ty), file `.npmrc` trong repo đã trỏ sẵn về https://registry.npmjs.org/.

## Các lệnh
| Lệnh | Tác dụng |
|---|---|
| `npm test` | Chạy toàn bộ unit test một lần |
| `npm run test:watch` | Chạy lại test mỗi khi lưu file |
| `npm run coverage` | Chạy test kèm coverage. Ngưỡng 100%; báo cáo ở `coverage/index.html` và `coverage/lcov.info` |
| `npm run lint` | ESLint (rule Sonar + JSDoc). Phải ra 0 lỗi |
| `npm run check` | Chạy lint rồi coverage, nên chạy trước khi commit |
| `npm run build` | Build bản production đã minify vào `dist/` |
| `npm run cv:fpt` | Xuất CV Word theo template FPT (cần Python và file template) |

> **Windows:** hãy chạy từ đường dẫn có ký tự ổ đĩa **viết hoa** (`C:\Users\...`). Nếu dùng `c:\...` (thường gặp khi mở terminal trong VS Code), Vitest báo lỗi `failed to find the runner`. Cách sửa trong PowerShell: `Set-Location "C:\Users\<bạn>\Downloads\portfolio"`.

## Chạy thử ở máy
ES modules không chạy qua `file://`, nên cần một web server:
```bash
npx serve .          # chạy bản gốc (src/)
npx serve dist       # chạy bản đã build (sau npm run build)
```

### Tham số URL
| Tham số | Ví dụ | Ý nghĩa |
|---|---|---|
| `?theme=light` hoặc `?theme=dark` | `/?theme=light` | Ép dùng một theme (ưu tiên hơn lựa chọn đã lưu và theme của hệ điều hành) |
| `?debug=1` | `/?debug=1` | Bật log ra console (mặc định không log gì) |

Nút ☀/☾ trên trang cho phép đổi theme; lựa chọn được lưu trong `localStorage`. Nút EN/VI dùng để đổi ngôn ngữ.

## Build và "mã hoá" code
`npm run build` dùng esbuild để:
- gộp và minify JS, đổi tên biến, xoá comment/JSDoc, `console` và `debugger`, **không xuất source map**;
- minify CSS và JSON i18n, xoá comment HTML;
- chép ảnh, chứng chỉ, file PDF CV, robots/sitemap/manifest/404 vào `dist/`.

⚠️ Code chạy trên trình duyệt **không thể mã hoá tuyệt đối**, vì trình duyệt phải đọc được thì mới chạy được. Minify chỉ làm code rất khó đọc. Vì vậy **không bao giờ** đặt key hay bí mật trong code phía client.

## Deploy GitHub Pages (bản đã minify)
Workflow [.github/workflows/pages.yml](.github/workflows/pages.yml) chạy mỗi khi push lên `main`. Các bước: `npm ci` → lint → coverage → build → deploy thư mục `dist/`.

**Cài đặt một lần:**
1. Vào repo trên GitHub → **Settings → Pages**.
2. Ở mục **Build and deployment → Source**, chọn **GitHub Actions**.
3. Vào tab **Actions** → workflow *Deploy GitHub Pages (minified build)* → **Run workflow** (hoặc push một commit bất kỳ).
4. Chờ job chuyển xanh, mở trang live rồi kiểm tra bằng DevTools → Sources: phải thấy `assets/js/home.js` dạng một dòng đã nén.

Nếu lint hoặc test lỗi thì workflow dừng lại và **bản cũ vẫn đang chạy**, nên trang không bị sập. Muốn quay về cách cũ, chỉ cần đổi Source lại thành *Deploy from a branch* (`main` / root), vì bản gốc ở thư mục root vẫn chạy được.

## Bảo mật
- Mọi trang có CSP: `script-src 'self'`, không inline script hay `onclick`, `object-src 'none'`. Có thêm `nosniff` và referrer `strict-origin-when-cross-origin`.
- Dữ liệu động luôn đi qua `escapeHTML`. Link `target=_blank` đều có `rel="noopener noreferrer"`.
- Form liên hệ: captcha của FormSubmit, trường honeypot `_honey` và giới hạn `maxlength` để chống spam.
- GitHub API bị giới hạn số request; khi lỗi, trang hiện thông báo thay vì treo.
- Chống DDoS ở mức mạng do GitHub Pages/CDN xử lý; site tĩnh không có backend để bị đánh sập.

## Chất lượng (Sonar)
- ESLint kèm `eslint-plugin-sonarjs` và `eslint-plugin-jsdoc`. Mọi hàm đều có JSDoc tiếng Việt.
- [sonar-project.properties](sonar-project.properties) đọc coverage từ `coverage/lcov.info`. Chạy `npm run coverage` rồi `sonar-scanner`.

## Cập nhật nội dung
- **Văn bản:** sửa `assets/i18n/en.json` và `vi.json` (khoá `data-i18n`).
- **Kỹ năng:** sửa `src/data/skills.js`.
- **Chứng chỉ mới:** thêm một object vào `src/data/certificates.js` và file PDF vào `assets/certs/`.
- **CV PDF:** mở `Khanh_CV.html` rồi in ra PDF (Edge/Chrome, `--print-to-pdf`). CV phải đúng **2 trang A4**.

## Liên hệ
- Email: kiniemboquenjerry@gmail.com
- GitHub: https://github.com/uncleyellow
- Phone: +84 985 363 602
