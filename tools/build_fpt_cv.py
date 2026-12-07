"""Build the FPT-template CV (.docx) from CV data.

SOLID layout:
  - CvData            : pure data (what to say)            -> change when the career changes
  - ParagraphFactory  : clones template paragraph styles   -> change when the template changes
  - SectionBuilders   : one function per CV section (SRP), registered in SECTIONS (OCP)
  - DocxPackager      : reads/writes the .docx package     -> change when I/O changes
Usage: python -I tools/build_fpt_cv.py <template.docx> <out.docx>
"""
import re, sys, zipfile, shutil
from xml.sax.saxutils import escape

# ───────────────────────── data ─────────────────────────
class CvData:
    name = "DUONG DINH KHANH"
    title = "Angular Frontend Developer | AI / LLM & Fullstack Engineer"
    profile = [
        "5+ years of Angular and Frontend Development (Angular, AngularJS, NgRx, TypeScript) on enterprise healthcare, aviation, banking, telecom and logistics systems.",
        "Current project: GE HealthCare (FMT) at FPT Software — Form.io-based medical-equipment management platform; delivers AA/AR, Workflow Management, User Management, Client Onboarding and Fleet Intelligent modules.",
        "AI / LLM and Computer Vision: Claude API, Ollama, YOLOv8, RTSP license-plate recognition, with Python and Node.js services.",
        "Backend and Fullstack delivery: Node.js, Python, REST API, Microservices, SQL / MongoDB; deployed production systems end-to-end.",
        "Certified: Claude Certified Architect (Professional), Claude Certified Associate (Foundations), Databricks Certified Data Engineer Professional.",
    ]
    summary = [
        "Fast learner who adapts quickly to new domains and international client environments (Philippines, Saudi Arabia, Canada).",
        "Owns features end to end: requirement refinement with BA, task breakdown, API-contract alignment, development, unit testing, pull request and code review.",
        "Applies SOLID in Angular: single-responsibility components and services, reusable components extended through configuration, and interface-based dependency injection (e.g. a provider-agnostic LLM layer).",
        "Clear communication and knowledge sharing with QA, BA, design and backend teams in Agile / Scrum.",
    ]
    education = ["Thuy Loi University — Vietnam-Japan Faculty of Information Technology (2021)"]
    certifications = [
        "Claude Certified Architect — Professional (Anthropic, issued Nov 2026)",
        "Claude Certified Associate — Foundations (Anthropic, issued Nov 2026)",
        "Databricks Certified Data Engineer Professional (Databricks, issued Sep 2026)",
    ]
    languages = [("English: ", "IELTS ~6.5 (B2)"), ("Vietnamese: ", "Native"), ("Japanese: ", "JLPT N4")]
    stacks = [
        ("Programming Languages: ", "TypeScript, JavaScript, Python"),
        ("Frontend (5+ yrs): ", "Angular, AngularJS, NgRx, TypeScript, Form.io, React, React Native, HTML/CSS"),
        ("Backend / Fullstack: ", "Node.js, Python, REST API, Microservices"),
        ("AI / LLM / Computer Vision: ", "Claude API, Ollama, YOLOv8, RTSP camera processing, license plate recognition, chatbot and document-processing automation"),
        ("Database: ", "SQL, MongoDB"),
        ("Design & Quality: ", "SOLID, Clean Code, Unit Testing, Code Review, SonarQube"),
        ("Infrastructure/Tools: ", "Git, GitHub, Docker, CI/CD, Vercel, Figma, CMS"),
        ("Methodology: ", "Agile / Scrum"),
        ("Soft Skills: ", "Teamwork, Communication, Self-study, Ownership"),
    ]
    projects = [
        dict(period="06/2026 – Present", role="Frontend / AI-Integrated Developer",
             company="FPT Software (client: GE HealthCare Saudi Arabia)",
             project="FMT — Medical Equipment Management Platform",
             desc="Medical-equipment management platform for GE HealthCare Saudi Arabia built on the Form.io dynamic-form engine, with schema-driven forms, validation and workflows.",
             features=["AA and AR modules: customised Form.io forms, Liquibase database changes and Angular code.",
                       "Workflow Management: approval workflows with multi-level approval, levels 1 to 10.",
                       "User Management: permission model by role and group.",
                       "Client Onboarding: provisioning a new tenant for each new client.",
                       "Fleet Intelligent: Claude-style AI chat assistant for fleet and equipment data."],
             resp=["Modified Form.io form definitions, wrote Liquibase changesets and Angular code for the AA and AR modules.",
                   "Built Workflow Management that runs requests through approval levels 1 to 10.",
                   "Implemented role and group based permissions in User Management.",
                   "Built the Client Onboarding flow that creates a new tenant.",
                   "Built the Fleet Intelligent chat experience (Claude-style AI assistant); enforced quality via PR review, unit tests and SonarQube."],
             tech="Angular, TypeScript, Form.io, Liquibase, RBAC, Multi-tenant, Claude API"),
        dict(period="06/2025 – 06/2026", role="Frontend Developer", company="SmartOSC (client: Cebu Pacific Air, Philippines)",
             project="SPL Agent — Cebu Pacific Air",
             desc="Agent-facing aviation booking and CMS platform for Cebu Pacific Air, one of Southeast Asia's largest low-cost airlines; Angular-first with heavy third-party API integration in an international team.",
             features=["Booking-related workflows and operational modules for agents.",
                       "CMS platform migration to an Angular-based system.",
                       "Integration with third-party payment, booking and airline APIs."],
             resp=["Developed enterprise Angular features and led the legacy CMS migration.",
                   "Integrated third-party booking and payment APIs into the front end.",
                   "Owned code review and delivered production-quality releases with QA, BA and design teams."],
             tech="Angular, TypeScript, CMS, REST API, SonarQube"),
        dict(period="01/2024 – 01/2025", role="Frontend Developer", company="Techcombank Dev",
             project="Bidding & Contract Management System",
             desc="Enterprise bidding and contract management system for internal banking operations.",
             features=["Bidding and contract modules with strict accuracy requirements.",
                       "Scalable state management with NgRx."],
             resp=["Architected the Angular + NgRx state layer to improve performance and maintainability.",
                   "Refactored code and fixed SonarQube issues with backend and QA teams."],
             tech="Angular, NgRx, TypeScript, SonarQube"),
        dict(period="2024 – 2025", role="AI / Fullstack Developer", company="RATRACO",
             project="RATRACO AI Operations Platform",
             desc="Enterprise AI tools for logistics and container operations, combining YOLOv8, Ollama, an Angular frontend and Node.js backend services.",
             features=["Container temperature monitoring workflows.",
                       "License plate recognition from RTSP camera streams (YOLOv8).",
                       "Ollama-assisted automation and an Angular monitoring dashboard."],
             resp=["Built Angular frontend modules and Node.js backend services.",
                   "Implemented YOLOv8 license-plate recognition on RTSP streams with AI-assisted processing.",
                   "Integrated local LLM tooling (Ollama) into operational workflows."],
             tech="Angular, Node.js, YOLOv8, Ollama, RTSP"),
        dict(period="01/2021 – 01/2023", role="Frontend Developer", company="Aratech",
             project="Hospital LIS & Viettel Contract Management",
             desc="Laboratory information system for hospital operations and an internal contract-lifecycle platform for Viettel, Vietnam's largest telecom company.",
             features=["Complex lab data workflows with role-based access and real-time results.",
                       "Contract lifecycle with multi-level approval workflows."],
             resp=["Built the Hospital LIS UI and the Viettel contract front end in Angular / AngularJS.",
                   "Optimised page load with lazy loading and component-level optimisation.",
                   "Gathered requirements directly with clients and shipped the Viettel system to production."],
             tech="Angular, AngularJS, REST API, SQL, Microservices"),
        dict(period="2021 – Present (part-time)", role="Freelance Fullstack Developer", company="Independent (clients in Canada)",
             project="Fullstack, AI Automation and Mobile projects",
             desc="End-to-end freelance delivery for clients in Canada: web platforms, AI/LLM automation and a mobile app.",
             features=["Angular + Python fullstack solutions with LLM integrations (chatbots, document processing).",
                       "Meta Ads automation (Facebook and TikTok APIs).",
                       "Japanese learning app (React Native); live Driving School Management System with RBAC (hoclaixe-hieukhanh.vercel.app)."],
             resp=["Designed, built, deployed and maintained solutions end-to-end, including DevOps on Vercel.",
                   "Integrated LLMs and third-party APIs for business-process automation."],
             tech="Angular, Python, Node.js, React Native, LLM, Vercel"),
    ]

# ───────────────────── paragraph factory ─────────────────────
class ParagraphFactory:
    """Clones the template's own paragraph styles so the output matches the FPT format."""
    PROTO = dict(name=0, title=1, heading=3, bullet=4, bullet_ind=10, edu=15, lang=17, tech=20,
                 spacer=30, period=32, role=33, project=34, desc=35, label=36, feat=37,
                 resp_label=42, resp=43, team=47, techused=48, gap=49)

    def __init__(self, paragraphs):
        self.p = paragraphs

    def _pPr(self, key):
        x = self.p[self.PROTO[key]]
        m = re.search(r'<w:pPr>.*?</w:pPr>', x, re.S)
        return m.group(0) if m else '<w:pPr/>'

    def _first_rpr(self, key, bold):
        x = self.p[self.PROTO[key]]
        size = re.search(r'<w:sz w:val="(\d+)"/>', self._pPr(key))
        sz = f'<w:sz w:val="{size.group(1)}"/><w:szCs w:val="{size.group(1)}"/>' if size else ''
        b = '<w:b/>' if bold else ''
        return f'<w:rPr><w:rFonts w:ascii="Arial" w:eastAsia="Arial" w:hAnsi="Arial" w:cs="Arial"/>{b}<w:color w:val="000000"/>{sz}</w:rPr>'

    def make(self, key, *runs):
        """runs: str (use proto default weight) or (text, bold)."""
        default_bold = key in ('name', 'heading', 'period', 'role', 'label', 'resp_label')
        out = []
        for r in runs:
            text, bold = (r, default_bold) if isinstance(r, str) else r
            out.append(f'<w:r>{self._first_rpr(key, bold)}<w:t xml:space="preserve">{escape(text)}</w:t></w:r>')
        return f'<w:p>{self._pPr(key)}{"".join(out)}</w:p>'

# ───────────────────── section builders (SRP) ─────────────────────
def header(f, d):
    return [f.make('name', d.name), f.make('title', d.title)]

def bullets(f, key, items):
    return [f.make(key, i) for i in items]

def profile(f, d):  return [f.make('heading', 'PROFILE SUMMARY')] + bullets(f, 'bullet', d.profile)
def summary(f, d):  return [f.make('heading', 'PROFESSIONAL SUMMARY')] + bullets(f, 'bullet_ind', d.summary)
def education(f, d): return [f.make('heading', 'EDUCATION BACKGROUND')] + bullets(f, 'edu', d.education)
def certs(f, d):    return [f.make('heading', 'CERTIFICATIONS')] + bullets(f, 'edu', d.certifications)
def languages(f, d):
    return [f.make('heading', 'LANGUAGE SKILLS')] + [f.make('lang', (a, True), (b, False)) for a, b in d.languages]
def stacks(f, d):
    return [f.make('heading', 'TECHNICAL STACKS')] + [f.make('tech', (a, True), (b, False)) for a, b in d.stacks] + [f.make('spacer')]

def experience(f, d):
    out = [f.make('heading', 'PROFESSIONAL EXPERIENCE')]
    for pr in d.projects:
        out += [f.make('period', pr['period']),
                f.make('role', f"Role: {pr['role']}"),
                f.make('role', f"Company: {pr['company']}"),
                f.make('project', ('Project: ', True), (pr['project'], False)),
                f.make('desc', ('Project description: ', True), (pr['desc'], False)),
                f.make('label', 'Key features include:')]
        out += bullets(f, 'feat', pr['features'])
        out.append(f.make('resp_label', 'Responsibilities:'))
        out += bullets(f, 'resp', pr['resp'])
        out += [f.make('techused', ('Technologies Used: ', True), (pr['tech'], False)), f.make('gap')]
    return out

# Open/Closed: add or reorder a section by editing this list only.
SECTIONS = [header, profile, summary, education, certs, languages, stacks, experience]

# ───────────────────── packaging ─────────────────────
class DocxPackager:
    def __init__(self, src): self.src = src
    def read_document(self):
        with zipfile.ZipFile(self.src) as z: return z.read('word/document.xml').decode('utf-8')
    def write(self, out, new_document):
        with zipfile.ZipFile(self.src) as zin, zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                if item.is_dir(): continue          # drop folder entries (Word/cloud compat)
                data = zin.read(item.filename)
                if item.filename == 'word/document.xml': data = new_document.encode('utf-8')
                zout.writestr(item, data)

def build(src, out, data=CvData):
    pk = DocxPackager(src)
    xml = pk.read_document()
    body_start = xml.index('<w:body>') + len('<w:body>')
    sect = xml.index('<w:sectPr')
    paragraphs = re.findall(r'<w:p[ >].*?</w:p>', xml[body_start:sect], re.S)
    paragraphs = [re.sub(r'\s+w14:(paraId|textId)="[^"]*"', '', p) for p in paragraphs]
    paragraphs = [re.sub(r'<w:bookmark(Start|End)[^>]*/>', '', p) for p in paragraphs]
    factory = ParagraphFactory(paragraphs)
    body = ''.join(p for section in SECTIONS for p in section(factory, data))
    pk.write(out, xml[:body_start] + body + xml[sect:])

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
