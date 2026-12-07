---
name: gehc-fmt
description: Context and engineering rules for the GEHC FMT medical-equipment management platform (Form.io) — User Management, Client Onboarding, AI Intelligent. Use when working on, explaining or interviewing about this 6-month GE HealthCare project, or when updating CV/portfolio text about it.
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
| **User Management** | Users, roles, permissions (RBAC), user lifecycle, access-aware UI |
| **Client Onboarding** | Onboard hospital/clinic clients via configurable Form.io forms, multi-step flow, validation |
| **AI Intelligent** | LLM (Claude) assistance over equipment data and form workflows |

## Engineering rules (SOLID applied)
- **S** — one component/service = one reason to change. Separate form-schema loading, validation, API calls, permission checks and presentation.
- **O** — extend Form.io through custom components / plugins / strategies; never edit core form logic to add a field type or role.
- **L** — custom Form.io components and permission strategies must be drop-in replaceable for their base contract.
- **I** — small interfaces (`FormSchemaProvider`, `PermissionChecker`, `AiAssistant`) instead of one fat service.
- **D** — components depend on injected abstractions (Angular DI tokens), so API/AI providers can be mocked or swapped.
- Permissions: check on the server first; UI hiding is convenience only.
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
- Skills are shown as evidence (since-year + projects) in `constants/skills.js`, not self-rated percentages.
- Unverified metrics (passengers, % speed-ups, user counts) were removed; only re-add numbers the user confirms.

## Related certifications
Claude Certified Architect — Professional, Claude Certified Associate — Foundations (Anthropic, Nov 2026);
Databricks Certified Data Engineer Professional (Sep 2026). Data lives in `constants/certificates.js`.

## When updating the portfolio
1. Text: `assets/i18n/en.json` + `vi.json` (keys `exp0.*`, `p10.*`, `about.timeline.gehc.*`).
2. HTML: `index.html` (experience, project 10, about timeline), `Khanh_CV.html`.
3. Regenerate the PDF: Edge/Chrome headless `--print-to-pdf` on `Khanh_CV.html`; keep it at 2 pages.
4. New certificate: append one object in `constants/certificates.js` + PDF in `assets/certs/`.
