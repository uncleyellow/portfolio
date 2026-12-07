# Khanh.dev — Portfolio

Frontend / AI-Integrated Fullstack Developer portfolio (Angular, Form.io, Claude API). Static site, no framework.

**Live:** https://uncleyellow.github.io/portfolio/

## Highlights
- GEHC FMT — Form.io medical-equipment management (User Management, Client Onboarding, AI Intelligent)
- Cebu Pacific Air, Techcombank, RATRACO AI platform, Hospital LIS, Viettel contracts
- Certifications: Claude Certified Architect (Professional), Claude Certified Associate (Foundations), Databricks Certified Data Engineer Professional

## Structure
```
index.html            main page          certificates.html   certifications page
main.js               page behaviour     certificates.js     certificates page (SOLID classes)
constants/            config + certificate data
assets/css|i18n|img|certs
Khanh_CV.html         CV (print to PDF, keep 2 pages)
.claude/skills/gehc-fmt/SKILL.md   AI skill for the GEHC project
```

## Run locally
ES modules need a server (not `file://`): `npx serve .` or VS Code Live Server.

## Maintain
- Text: `assets/i18n/en.json` + `vi.json` (`data-i18n` keys).
- New certificate: add one object to `constants/certificates.js` and the PDF to `assets/certs/`.
- CV PDF: headless Edge/Chrome `--print-to-pdf` on `Khanh_CV.html`.

## Contact
GitHub: https://github.com/uncleyellow · Phone: +84 985 363 602
