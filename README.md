# Senior AI Security Engineer Hub

A **26-week transition platform** built with **Next.js 16, React 19, TypeScript, and Tailwind CSS** for experienced software engineers (`Python`, `JavaScript/React/Vue/Next.js`, `AWS`, and `LLMs`) moving into **Application Security and Product Security** roles in Canada and North America, with AI security as the edge that sets them apart and Senior AI Security Engineer roles as a stretch target.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/opyjo/ai-security-engineer-hub)

## What's Inside

1. **Overview & Readiness Command Center** — Weighted job-readiness score, smart next recommended task/lab, and weekly study pace forecast.
2. **26-Week Roadmap (61 Deliverables)** — Web-security foundations on PortSwigger, a shared-stack audit of your own apps, then expandable step-by-step checklists covering OWASP LLM 2026, OWASP Agentic risks, MITRE ATLAS, AWS IAM/Bedrock Guardrails, MCP security, Promptfoo, PyRIT, garak, Semgrep, and Canadian breach context.
3. **5 Interactive Hands-On Security Labs** — Built directly into the app:
   - **Lab 01:** Indirect Prompt Injection & Markdown Exfiltration (Next.js + Python)
   - **Lab 02:** Multi-Tenant RAG Isolation on AWS
   - **Lab 03:** AWS IAM & Bedrock Least-Privilege Audit
   - **Lab 04:** Live MCP / Agentic Tool-Call Firewall Simulator
   - **Lab 05:** 14-Minute Agentic Breach Incident Triage (Bell / Interac scenario + PIPEDA)
4. **19 Verified 2026 Courses, Free Labs & Certifications** — Filterable by track and cost, with honest ROI guidance (Start Free First vs. AWS Security Specialty vs. CAISP vs. Employer-Sponsored SANS).
5. **Flagship Project Blueprint (*AgentGuard*)** — Interactive 5-layer architecture explorer, target repo layout, 10 ship-ready milestones, Threat Model template, and copyable FastAPI / Promptfoo / AWS IAM / GitHub Actions starter code.
6. **Competency Matrix & Timed Interview Simulator** — 8-domain hiring-bar self-assessment, 6 Senior/Staff system-design drills with a 15-minute timer & answer rubrics, and Before/After resume reframing examples.
7. **Canadian & Remote Job Application Tracker** — Target employer directory (Canadian Big Six banks, fintechs, tech hubs, and remote US AI security startups) + local pipeline tracker with JSON export/import.

## The Flow

Six phases, from web-security basics to a Senior AI Security job search. Weeks 1–18 build the AppSec foundation that AI-security roles assume; weeks 19–26 are the AI-security, flagship-project and job-launch work.

```mermaid
flowchart LR
  P1["<b>Phase 1 · Weeks 1–6</b><br/>Web security foundations<br/>PortSwigger Server-Side path<br/>App inventory"]
  P2["<b>Phase 2 · Weeks 7–12</b><br/>Core web bugs<br/>Auth · XSS · CSRF<br/>First threat model"]
  P3["<b>Phase 3 · Weeks 13–18</b><br/>APIs, data & your own apps<br/>Shared-stack audit<br/>Fixes committed"]
  P4["<b>Phase 4 · Weeks 19–21</b><br/>AI & cloud security<br/>OWASP LLM · AWS · MCP<br/>AI red teaming"]
  P5["<b>Phase 5 · Weeks 22–23</b><br/>Flagship build<br/>AgentGuard"]
  P6["<b>Phase 6 · Weeks 24–26</b><br/>Launch<br/>Interviews · applications<br/>First security review"]
  P1 --> P2 --> P3 --> P4 --> P5 --> P6
```

| Phase | Weeks | Focus | You finish with |
|---|---|---|---|
| 1 · Web Security Foundations | 1–6 | PortSwigger Server-Side Vulnerabilities path (the only Apprentice-level path), Burp Suite, TryHackMe gap rooms, ranking your own apps by breach cost, starting as your team's security champion, joining a local OWASP chapter | 52 Apprentice steps done; a risk-ranked app list; an internal security contact |
| 2 · Core Web Bugs | 7–12 | Authentication, XSS, CSRF, OWASP Top 10, STRIDE threat model of your top-ranked app | A private threat-model write-up |
| 3 · APIs, Data & Your Own Apps | 13–18 | API testing, SQL injection, IDOR checks, Supabase RLS, Firebase rules, Stripe webhooks, LLM key and spend controls, Docker & container security | Fixes committed across your apps; a reusable audit script |
| 4 · AI & Cloud Security | 19–21 | OWASP LLM & Agentic risks, MITRE ATLAS, AWS IAM & Bedrock Guardrails, MCP, Promptfoo, PyRIT, garak, CI security gates | Built-in Labs 1–3 passed |
| 5 · Flagship Portfolio Build | 22–23 | AgentGuard: threat model, policy proxy, MCP firewall, AWS telemetry, Next.js console | A shipped, demoable flagship project |
| 6 · Interviews & Job Launch | 24–26 | Resume reframing, system-design drills, public write-up, AppSec and Product Security applications (AI security roles as stretch targets), first paid review | Applications out; a public write-up |

### Weekly rhythm

| When | Time | What |
|---|---|---|
| Weeknight 1 | 1–1.5 hrs | PortSwigger: read one topic, do its Apprentice labs |
| Weeknight 2 | 1–1.5 hrs | PortSwigger: finish the topic's labs |
| Weeknight 3 | 1 hr | TryHackMe: one room that fills a gap |
| Weekend | 2–3 hrs | Apply the week's bug to your own apps and write notes |

That is 5–7 hours a week in Phases 1–3. Phases 4–5 pack a lot into five weeks: at a realistic 7–8 hours a week, expect them to take 2–3 times as long, so the whole plan is more likely 9–12 months than 26 weeks. That is expected, not failure. Set your real pace on the Overview tab and the forecast adjusts.

### Ground rules

- **Only test what you own.** Practise on PortSwigger, TryHackMe and your own apps. Testing someone else's site without written permission is illegal in Canada (Criminal Code s. 342.1).
- **Fix before you publish.** Never describe an unfixed vulnerability in a live app publicly, and keep your ranked app list private.
- **The 45-minute rule.** Stuck on a lab longer than that? Read the solution, understand it, move on.
- **Start the career moves early.** Become your team's security champion and join a local OWASP chapter in month one, not at the end.
- **Skip Expert labs.** Apprentice first, a few Practitioner. Expert can wait until after week 26.

### Cost

Phases 1–3 cost about $0–100 (all of PortSwigger is free; TryHackMe Premium is optional). Paid certifications are optional and decided in Phase 3 and Phase 6.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel

1. Click the **Deploy with Vercel** button above, or go to [vercel.com/new](https://vercel.com/new) and import `opyjo/ai-security-engineer-hub`.
2. Vercel auto-detects Next.js—no environment variables are required.
3. Click **Deploy**.
