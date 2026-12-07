---
name: gehc-fmt
description: Context and engineering rules for the GEHC FMT medical-equipment management platform (Form.io) — AA/AR, Workflow Management, User Management, Client Onboarding, Fleet Intelligent. Use when working on, explaining or interviewing about this 6-month GE HealthCare project, or when updating CV/portfolio text about it.
---

# GEHC FMT — project skill

## What it is
FMT: web platform for managing medical equipment for **GE HealthCare (GEHC) Saudi Arabia**, delivered by
**FPT Software** (employer: FPT Software; client: GEHC). Built on the
**Form.io** dynamic-form engine (forms defined as JSON schemas, rendered and validated at runtime).
Duration: ~6 months (Jun 2026 – present). Role: Senior Frontend / AI-Integrated Developer.

## My modules
| Module | Scope |
|---|---|
| **AA** | Customise Form.io forms, Liquibase DB changes, Angular code |
| **AR** | Customise Form.io forms, Liquibase DB changes, Angular code |
| **Workflow Management** | Runs approval workflows, multi-level approval levels 1–10 |
| **User Management** | Permissions by role and group |
| **Client Onboarding** | Creates a new tenant (multi-tenant provisioning) |
| **Fleet Intelligent** | AI chat assistant in the style of Claude (LLM) |

Do not expand "AA" / "AR" unless the user says what they stand for.

## Engineering rules (SOLID applied)
- **S** — one component/service = one reason to change. Separate form-schema loading, validation, API calls, permission checks and presentation.
- **O** — extend Form.io through custom components / plugins / strategies; never edit core form logic to add a field type or role.
- **L** — custom Form.io components and permission strategies must be drop-in replaceable for their base contract.
- **I** — small interfaces (`FormSchemaProvider`, `PermissionChecker`, `AiAssistant`) instead of one fat service.
- **D** — components depend on injected abstractions (Angular DI tokens), so API/AI providers can be mocked or swapped.
- Permissions: check on the server first; UI hiding is convenience only.
- Liquibase: every DB change is a versioned changeset, never a manual edit; keep it in step with the Form.io schema change.
- Workflow: approval level is data (1–10), not hard-coded branches; one engine, per-workflow configuration.
- Multi-tenant: every query and onboarding step is tenant-scoped; new-tenant creation must be idempotent.
- Forms: schema is data — version it, validate it, keep business rules out of templates.
- AI: never send PHI/patient or sensitive client data to an LLM without the approved redaction/policy; keep prompts and tools in one `AiAssistant` boundary; treat model output as untrusted; always show the user a confirmation before AI-suggested changes are applied.
- Quality gate: unit tests, PR + code review, fix Sonar issues before merge.

## Interview / CV talking points (STAR)
- *Situation*: regulated healthcare product needing configurable, audit-friendly forms across many clients.
- *Action*: schema-driven Form.io forms; RBAC user management; configurable onboarding; AI assistant behind a provider-agnostic interface.
- *Result*: add concrete numbers here once confirmed (e.g. onboarding time, forms delivered, defects). **Do not invent metrics.**

## Career facts (keep CV/portfolio consistent)
- FPT Software — GEHC Saudi Arabia (FMT): Jun 2026 – present.
- SmartOSC — Cebu Pacific Air (Philippines client): Jun 2025 – Jun 2026.
- Freelance (part-time) — clients in Canada: Angular + Python, AI/LLM automation, Meta APIs, React Native app.
- Skills are shown as evidence (since-year + projects) in `src/data/skills.js`, not self-rated percentages.
- Unverified metrics (passengers, % speed-ups, user counts) were removed; only re-add numbers the user confirms.

## Related certifications
Claude Certified Architect — Professional, Claude Certified Associate — Foundations (Anthropic, Nov 2026);
Databricks Certified Data Engineer Professional (Sep 2026). Data lives in `src/data/certificates.js`.

## When updating the portfolio
1. Text: `assets/i18n/en.json` + `vi.json` (keys `exp0.*`, `p10.*`, `about.timeline.gehc.*`).
2. HTML: `index.html` (experience, project 10, about timeline), `Khanh_CV.html`.
3. Regenerate the PDF: Edge/Chrome headless `--print-to-pdf` on `Khanh_CV.html`; keep it at 2 pages.
4. New certificate: append one object in `src/data/certificates.js` + PDF in `assets/certs/`.

## FPT CV template export
`python -I tools/build_fpt_cv.py "FPT_CV_Template 47.docx" Khanh_FPT_CV.docx` rebuilds the Word CV in the FPT template.
Edit `CvData` in `tools/build_fpt_cv.py` (title, profile, projects) — layout/styles come from the template.
Positioning for FPT project matching: Angular 5+ yrs first, then AI/LLM (Claude, Ollama, YOLOv8), Python/Node fullstack, certifications.

## Portfolio codebase (this repo)
Static site on GitHub Pages, ES modules, no framework. Layout:
- `src/core/` — cross-cutting services: `html.js` (escapeHTML), `logger.js` (silent unless `?debug=1`), `theme.js` (ThemeService/ThemeToggle), `i18n.js` (I18nService, `langchange` event).
- `src/data/` — pure data: `config.js`, `skills.js`, `certificates.js`. Content changes go here, not in features.
- `src/features/` — one class per responsibility (renderers, repositories, strategies, UI widgets in `ui/`).
- `src/pages/` — composition roots (`bootstrapHome/Certificates/Cv`) wiring dependencies (DIP).
- `src/entries/` — one-line entry per page; `src/theme-init.js` — classic script setting `data-theme` before paint.
- SOLID map: SRP classes; OCP via `cardStrategies` / renderer injection; DIP via injected `fetch`, `storage`, `schedule`, `Observer`, `logger`.

## Quality rules
- Every function/class/method has a Vietnamese JSDoc (`jsdoc/require-jsdoc`, `require-description`, `require-returns`).
- ESLint (`@eslint/js` + `sonarjs` + `jsdoc`) must report 0 problems; no `console`, `eval`, `void`, nested templates.
- Vitest + jsdom, coverage v8 thresholds **100%** (statements/branches/functions/lines). Inject dependencies instead of mocking globals.
- Windows: run tests from `C:\...` (uppercase drive) or Vitest fails with "failed to find the runner".
- Sonar: `sonar-project.properties` reads `coverage/lcov.info`.

## Security
- CSP meta on every page (`script-src 'self'`, no inline JS / event handlers), `nosniff`, strict referrer.
- All dynamic text goes through `escapeHTML`; `target=_blank` links use `rel="noopener noreferrer"`.
- Contact form: FormSubmit with captcha + `_honey` honeypot + maxlength limits.
- Never put secrets in client code — minify is obfuscation, not encryption.

## Build & deploy
- `npm run build` → `dist/` (esbuild bundle+minify, no source maps, drops console; CSS/JSON minified).
- `.github/workflows/pages.yml` runs lint + coverage + build and deploys `dist/` (Pages source = GitHub Actions).
- Keep the root site runnable without build (fallback if Pages source is switched back to branch).
