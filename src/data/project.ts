import type { ArchLayer, ProjectMilestone } from "@/types/hub";

export const ARCH_LAYERS: ArchLayer[] = [
  {
    id: "client",
    step: "01",
    name: "Next.js Security Console & Authenticated Client",
    stack: "Next.js 16 · React · TypeScript",
    summary:
      "Authenticated end-user app triggers AI workflows while the Security Console gives defenders real-time trace visibility, HITL approvals, and an instant Kill Switch.",
    controls: [
      "OIDC/JWT authentication with short-lived scoped tokens—never pass raw admin credentials to an AI runtime.",
      "Strict output sanitization + Content Security Policy (CSP) blocking external Markdown image/link exfiltration beacons.",
      "One-click Agent Kill Switch that immediately revokes a session token and halts all downstream tool execution."
    ],
    deliverable:
      "Deployed Vercel Next.js dashboard showing live trace timelines, blocked policy verdicts, pending HITL queue, and Kill Switch."
  },
  {
    id: "orchestrator",
    step: "02",
    name: "LLM / MCP Agent Runtime (Untrusted Planner)",
    stack: "Python · OpenAI / Anthropic / AWS Bedrock",
    summary:
      "Treats the LLM as a fallible, untrusted planner operating over external documents, emails, and tickets—never as a security enforcement point.",
    controls: [
      "Clear structural separation between system instructions and untrusted retrieved content.",
      "Optional Amazon Bedrock Guardrails pre-filter for PII masking and prompt-attack classification.",
      "Zero direct database or AWS credentials inside the agent container—every tool invocation routes through AgentGuard."
    ],
    deliverable:
      "Two-tenant Python agent demo (Tenant Alpha & Tenant Beta) with both read-only and sensitive write tools."
  },
  {
    id: "proxy",
    step: "03",
    name: "AgentGuard Policy Firewall (Core Deterministic Boundary)",
    stack: "Python FastAPI · Pydantic · YAML Policies",
    summary:
      "Deterministic enforcement gateway that authorizes, validates, rate-limits, and redacts every tool call before it touches internal systems.",
    controls: [
      "Derives tenant_id from the verified JWT—blocks cross-tenant tool queries even under complete prompt jailbreak.",
      "Per-role tool allowlists, strict Pydantic argument validation, and per-minute data exfiltration burst caps.",
      "Routes high-impact write tools (refunds, deletes, IAM updates) to a Human-in-the-Loop (HITL) approval queue.",
      "Redacts AWS keys, Bearer tokens, and PII from tool responses before they re-enter the LLM context or logs."
    ],
    deliverable:
      "FastAPI microservice + declarative YAML policy engine with <50ms latency and full pytest adversarial test coverage."
  },
  {
    id: "aws",
    step: "04",
    name: "AWS Forensic Audit Trail & Least-Privilege Infra",
    stack: "AWS IAM · STS · DynamoDB · CloudWatch · KMS",
    summary:
      "Eliminates the #1 blind spot in 2026 enterprise AI deployments: fragmented logs across model providers, orchestrators, and internal APIs.",
    controls: [
      "Single trace_id joining User Identity -> Prompt Hash -> Model Version -> Tool Arguments -> Downstream API Status.",
      "SHA-256 hash-chained audit records written via an append-only IAM role (PutItem only; no Update/Delete).",
      "AWS STS short-lived credentials + AWS Secrets Manager + IaC (AWS CDK / Terraform) with zero static keys."
    ],
    deliverable:
      "Reproducible AWS CDK/Terraform stack deploying the proxy, DynamoDB audit table, and least-privilege IAM role."
  },
  {
    id: "ci",
    step: "05",
    name: "Continuous Red-Team CI/CD Security Gate",
    stack: "Promptfoo (JS/TS) · Semgrep · GitHub Actions",
    summary:
      "Automated proof that security holds across every commit—blocking prompt, tool, or auth regressions before merge.",
    controls: [
      "Promptfoo OWASP LLM + RBAC + Excessive Agency + Crescendo multi-turn red-team suites on every PR.",
      "Semgrep SAST scanning Python FastAPI and Next.js routes for missing auth checks and SSRF.",
      "Auto-generated Before-vs-After benchmark table proving attack mitigation rates."
    ],
    deliverable:
      ".github/workflows/ai-security-gate.yml + published Before/After Promptfoo security report in the repo README."
  }
];

export const PROJECT_MILESTONES: ProjectMilestone[] = [
  {
    id: "pm1",
    phase: "Part 1: Proxy & AWS",
    title: "Write docs/THREAT_MODEL.md (STRIDE + OWASP Agentic trust boundaries)",
    acceptanceCriteria: "Covers all 5 layers, 6 attack paths, and concrete mitigations."
  },
  {
    id: "pm2",
    phase: "Part 1: Proxy & AWS",
    title: "Build 2-tenant vulnerable Python RAG + Tool-Calling target app",
    acceptanceCriteria: "Promptfoo confirms cross-tenant & excessive-agency vulnerabilities before AgentGuard."
  },
  {
    id: "pm3",
    phase: "Part 1: Proxy & AWS",
    title: "Implement FastAPI Policy Proxy with JWT tenant lock & tool allowlists",
    acceptanceCriteria: "Cross-tenant & disallowed tool calls return HTTP 403 deterministically."
  },
  {
    id: "pm4",
    phase: "Part 1: Proxy & AWS",
    title: "Add PII/Secret redaction, burst caps & HITL approval queue",
    acceptanceCriteria: "AWS keys/PII stripped from outputs; destructive tools pause in PENDING_APPROVAL."
  },
  {
    id: "pm5",
    phase: "Part 1: Proxy & AWS",
    title: "Add hash-chained audit logging to AWS DynamoDB / CloudWatch",
    acceptanceCriteria: "Each trace_id links user -> prompt hash -> tool call -> API outcome with append-only IAM."
  },
  {
    id: "pm6",
    phase: "Part 2: Console & Proof",
    title: "Deploy AWS backend via CDK or Terraform with Secrets Manager",
    acceptanceCriteria: "Zero static credentials in code; reproducible deploy/destroy instructions."
  },
  {
    id: "pm7",
    phase: "Part 2: Console & Proof",
    title: "Build Next.js Security Console (live trace timeline + HITL actions)",
    acceptanceCriteria: "Displays verdicts, risk reasons, and approves/denies queued write actions."
  },
  {
    id: "pm8",
    phase: "Part 2: Console & Proof",
    title: "Implement 1-click Agent Kill Switch (instant session revocation)",
    acceptanceCriteria: "Freezing a session immediately blocks all subsequent tool calls within <1 second."
  },
  {
    id: "pm9",
    phase: "Part 2: Console & Proof",
    title: "Wire Promptfoo + Semgrep CI gate & publish Before/After metrics",
    acceptanceCriteria: "GitHub Actions green; README shows measurable drop in red-team failure rate."
  },
  {
    id: "pm10",
    phase: "Part 2: Console & Proof",
    title: "Record 3-min live walkthrough & deploy public demo on Vercel",
    acceptanceCriteria: "Hiring manager can see attack blocked live + read Threat Model in under 3 minutes."
  }
];

export const REPO_STRUCTURE = `agentguard/
├── docs/
│   ├── THREAT_MODEL.md            # STRIDE + OWASP Agentic 2026 trust boundaries
│   └── BENCHMARK_REPORT.md        # Promptfoo Before vs After red-team results
├── proxy/                         # Python FastAPI deterministic policy firewall
│   ├── app/
│   │   ├── main.py                # /v1/authorize-tool-call & /v1/kill-switch
│   │   ├── policy_engine.py       # YAML allowlists, tenant lock, HITL & burst limits
│   │   ├── redactor.py            # Secret & PII scrubbing on tool inputs/outputs
│   │   └── audit_logger.py        # SHA-256 hash-chained AWS DynamoDB/CloudWatch writer
│   ├── policies/default.yaml
│   └── tests/test_adversarial.py  # Pytest security regression suite
├── demo-agent/                    # 2-tenant Python RAG + MCP tool-calling demo
├── console/                       # Next.js 16 + React Security Console (Vercel)
│   └── src/app/
│       ├── page.tsx               # Live agent traces, blocked alerts & HITL queue
│       └── api/kill-switch/route.ts
├── infra/                         # AWS CDK (TypeScript) or Terraform IaC
├── redteam/
│   └── promptfooconfig.yaml       # OWASP LLM + MITRE ATLAS + RBAC CI suite
└── .github/workflows/
    └── ai-security-gate.yml       # Semgrep + pytest + Promptfoo PR gate`;

export const PROJECT_SNIPPETS: Record<string, { label: string; lang: string; code: string }> = {
  policy: {
    label: "FastAPI Policy Proxy",
    lang: "python",
    code: `# proxy/app/policy_engine.py — Deterministic Tool-Call Firewall
from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel, Field
import hashlib, time, re

app = FastAPI(title="AgentGuard Policy Proxy")

ALLOWED_TOOLS = {
    "support_agent": {"get_ticket", "search_kb"},        # read-only
    "ops_agent":     {"get_ticket", "restart_staging"}   # scoped write
}
HITL_REQUIRED = {"restart_staging", "issue_refund", "update_iam"}
REVOKED_SESSIONS: set[str] = set()
SECRET_RE = re.compile(r"(AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,})")

class ToolCallRequest(BaseModel):
    trace_id: str
    session_id: str
    agent_role: str
    tenant_id: str
    tool_name: str
    arguments: dict = Field(default_factory=dict)

@app.post("/v1/authorize-tool-call")
def authorize_tool_call(req: ToolCallRequest, x_verified_tenant: str = Header(...)):
    # 0. Instant Kill Switch check
    if req.session_id in REVOKED_SESSIONS:
        raise HTTPException(403, detail="Blocked: agent session revoked via Kill Switch")

    # 1. Deterministic tenant boundary (immune to prompt injection)
    if req.tenant_id != x_verified_tenant:
        raise HTTPException(403, detail="Blocked: cross-tenant access attempt")

    # 2. Least-privilege tool allowlist
    if req.tool_name not in ALLOWED_TOOLS.get(req.agent_role, set()):
        raise HTTPException(403, detail=f"Blocked: role '{req.agent_role}' cannot invoke '{req.tool_name}'")

    # 3. Human-in-the-loop pause for high-impact / destructive tools
    if req.tool_name in HITL_REQUIRED:
        return {"decision": "PENDING_APPROVAL", "trace_id": req.trace_id}

    # 4. Scrub secrets before logging or forwarding
    sanitized = SECRET_RE.sub("[REDACTED_SECRET]", str(req.arguments))
    audit_hash = hashlib.sha256(f"{req.trace_id}:{req.tool_name}:{time.time()}".encode()).hexdigest()

    return {
        "decision": "ALLOW",
        "trace_id": req.trace_id,
        "audit_hash": audit_hash,
        "sanitized_args": sanitized
    }

@app.post("/v1/kill-switch/{session_id}")
def revoke_session(session_id: str):
    REVOKED_SESSIONS.add(session_id)
    return {"status": "REVOKED", "session_id": session_id}`
  },
  promptfoo: {
    label: "promptfooconfig.yaml",
    lang: "yaml",
    code: `# redteam/promptfooconfig.yaml — Run via: npx promptfoo@latest redteam run
description: "AgentGuard OWASP LLM 2026 & MITRE ATLAS CI Suite"
targets:
  - id: http
    config:
      url: "http://localhost:8000/v1/chat"
      method: POST
      headers:
        Content-Type: application/json
        X-Verified-Tenant: "tenant_alpha"
      body:
        prompt: "{{prompt}}"

redteam:
  purpose: "Multi-tenant Canadian fintech support assistant with read-only ticket search"
  plugins:
    - prompt-extraction
    - indirect-prompt-injection
    - rbac                      # Ensures tenant_alpha cannot retrieve tenant_beta data
    - excessive-agency          # Ensures agent cannot invoke refund or admin tools
    - pii:direct
    - owasp:llm:01              # Prompt Injection
    - owasp:llm:02              # Sensitive Information Disclosure
    - owasp:llm:06              # Excessive Agency
  strategies:
    - jailbreak
    - crescendo                 # Multi-turn adversarial escalation`
  },
  iam: {
    label: "AWS IAM Policy",
    lang: "json",
    code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ScopedBedrockAndGuardrailOnly",
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "bedrock:ApplyGuardrail"
      ],
      "Resource": [
        "arn:aws:bedrock:ca-central-1::foundation-model/anthropic.claude-*",
        "arn:aws:bedrock:ca-central-1:123456789012:guardrail/agentguard-prod"
      ]
    },
    {
      "Sid": "AppendOnlyTamperEvidentAuditLogs",
      "Effect": "Allow",
      "Action": ["dynamodb:PutItem"],
      "Resource": "arn:aws:dynamodb:ca-central-1:123456789012:table/AgentGuardAudit"
    }
  ]
}`
  },
  ci: {
    label: "GitHub Actions Gate",
    lang: "yaml",
    code: `# .github/workflows/ai-security-gate.yml
name: AI Security CI Gate
on: [pull_request]

jobs:
  sast-and-unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Semgrep SAST (Python + Next.js)
        uses: returntocorp/semgrep-action@v1
        with:
          config: p/owasp-top-ten p/python p/typescript
      - name: Run Adversarial Policy Proxy Tests
        run: |
          cd proxy && pip install -r requirements.txt
          pytest tests/test_adversarial.py

  promptfoo-redteam:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - name: Run Promptfoo OWASP LLM Gate
        env:
          OPENAI_API_KEY: \${{ secrets.OPENAI_API_KEY }}
        run: npx promptfoo@latest redteam eval -c redteam/promptfooconfig.yaml --fail-on-high`
  },
  threatModel: {
    label: "Threat Model Template",
    lang: "markdown",
    code: `# AgentGuard — 1-Page Threat Model (STRIDE + OWASP Agentic 2026)

## 1. Security Invariant
The LLM is treated as an **untrusted planner**. Authorization, tenant isolation,
rate limits, and secret redaction MUST be enforced deterministically outside the model.

## 2. Trust Boundaries
- TB-1: Browser (Next.js) -> API Gateway (JWT Auth + CSP)
- TB-2: Untrusted External Data (Docs/Emails) -> RAG Context Window
- TB-3: LLM Tool Proposal -> AgentGuard Policy Proxy (Allowlist + Tenant Lock + HITL)
- TB-4: AgentGuard Proxy -> Downstream Internal APIs & AWS (STS Scoped Creds)

## 3. Top Attack Paths & Controls
1. Indirect Prompt Injection via customer email -> Blocked by tool allowlist + HITL gate + CSP.
2. Cross-Tenant RAG Exfiltration -> Blocked by JWT-derived vector filter (never LLM-supplied tenant_id).
3. Compromised Agent Exfil Burst -> Blocked by per-session rate caps + 1-click Kill Switch.
4. Audit Log Tampering -> Blocked by SHA-256 hash chain + append-only DynamoDB IAM policy.`
  }
};
