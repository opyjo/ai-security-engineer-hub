"use client";

import { useState } from "react";
import {
  Check,
  Code2,
  Copy,
  FolderTree,
  Layers,
  ShieldCheck
} from "lucide-react";
import {
  ARCH_LAYERS,
  PROJECT_MILESTONES,
  PROJECT_SNIPPETS,
  REPO_STRUCTURE
} from "@/data/project";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

interface BlueprintNode {
  id: string;
  step: string;
  shortTitle: string;
  sub: string;
  zone: string;
  x: number;
  y: number;
  accent: string;
}

const BLUEPRINT_NODES: BlueprintNode[] = [
  {
    id: "client",
    step: "01",
    shortTitle: "Next.js Console",
    sub: "OIDC · CSP · Kill Switch",
    zone: "CLIENT",
    x: 112,
    y: 126,
    accent: "#60a5fa"
  },
  {
    id: "orchestrator",
    step: "02",
    shortTitle: "LLM / MCP Agent",
    sub: "Untrusted Planner",
    zone: "AI RUNTIME",
    x: 344,
    y: 126,
    accent: "#c084fc"
  },
  {
    id: "proxy",
    step: "03",
    shortTitle: "AgentGuard Proxy",
    sub: "Policy · HITL · Redact",
    zone: "FIREWALL CORE",
    x: 590,
    y: 126,
    accent: "#38bdf8"
  },
  {
    id: "aws",
    step: "04",
    shortTitle: "AWS Audit & IAM",
    sub: "STS · DynamoDB · KMS",
    zone: "CLOUD INFRA",
    x: 842,
    y: 126,
    accent: "#34d399"
  },
  {
    id: "ci",
    step: "05",
    shortTitle: "Red-Team CI/CD Gate",
    sub: "Promptfoo · Semgrep · GitHub Actions",
    zone: "CONTINUOUS VERIFICATION",
    x: 477,
    y: 266,
    accent: "#fbbf24"
  }
];

function AgentGuardBlueprint({
  selectedId,
  onSelect
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] overflow-hidden shadow-[var(--shadow-sm)]">
      <div
        className="relative p-4 sm:p-6 overflow-x-auto"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 60% 35%, rgba(56,189,248,0.14), transparent 70%), radial-gradient(ellipse 60% 60% at 25% 80%, rgba(192,132,252,0.1), transparent 70%), #090d16"
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            backgroundImage: "radial-gradient(rgba(148,163,184,0.28) 1px, transparent 1px)",
            backgroundSize: "18px 18px"
          }}
        />

        <svg
          viewBox="0 0 960 330"
          className="relative w-full h-auto min-w-[680px] block"
          role="img"
          aria-label="AgentGuard 5-layer security architecture blueprint"
        >
          <defs>
            <marker
              id="ag-arrow-blue"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L9,5 L0,9 z" fill="#38bdf8" />
            </marker>
            <marker
              id="ag-arrow-amber"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L9,5 L0,9 z" fill="#fbbf24" />
            </marker>
            <marker
              id="ag-arrow-purple"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L9,5 L0,9 z" fill="#c084fc" />
            </marker>
          </defs>

          {/* Untrusted Zone Frame (Layers 01–02) */}
          <rect
            x="22"
            y="44"
            width="414"
            height="156"
            rx="18"
            fill="rgba(192,132,252,0.04)"
            stroke="rgba(192,132,252,0.3)"
            strokeDasharray="6 6"
            strokeWidth="1.25"
          />
          <rect
            x="38"
            y="32"
            width="176"
            height="22"
            rx="11"
            fill="#171124"
            stroke="rgba(192,132,252,0.45)"
            strokeWidth="1"
          />
          <text
            x="126"
            y="46.5"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="0.08em"
            fontFamily="var(--font-mono)"
            fill="#d8b4fe"
          >
            UNTRUSTED AI PERIMETER
          </text>

          {/* Deterministic Trust Boundary Frame (Layers 03–04) */}
          <rect
            x="484"
            y="44"
            width="454"
            height="156"
            rx="18"
            fill="rgba(56,189,248,0.06)"
            stroke="rgba(56,189,248,0.52)"
            strokeDasharray="7 5"
            strokeWidth="1.5"
          />
          <rect
            x="500"
            y="32"
            width="228"
            height="22"
            rx="11"
            fill="#0b1b29"
            stroke="rgba(56,189,248,0.55)"
            strokeWidth="1"
          />
          <text
            x="614"
            y="46.5"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="0.08em"
            fontFamily="var(--font-mono)"
            fill="#7dd3fc"
          >
            DETERMINISTIC TRUST BOUNDARY
          </text>

          {/* Primary Pipeline Flow Connectors */}
          {/* 01 -> 02 */}
          <g>
            <path
              d="M 196 126 L 254 126"
              fill="none"
              stroke="#c084fc"
              strokeWidth="2.2"
              markerEnd="url(#ag-arrow-purple)"
            />
            <circle r="3.5" fill="#fff" stroke="#c084fc" strokeWidth="1.8" className="owasp-packet">
              <animateMotion dur="2s" repeatCount="indefinite" path="M 196 126 L 254 126" />
            </circle>
            <text
              x="225"
              y="112"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
              fill="#cbd5e1"
            >
              JWT + Prompt
            </text>
          </g>

          {/* 02 -> 03 (Trust boundary crossing!) */}
          <g>
            <path
              d="M 428 126 L 498 126"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.6"
              markerEnd="url(#ag-arrow-blue)"
            />
            <circle r="4" fill="#fff" stroke="#38bdf8" strokeWidth="2" className="owasp-packet">
              <animateMotion dur="1.6s" repeatCount="indefinite" path="M 428 126 L 498 126" />
            </circle>
            <rect
              x="432"
              y="101"
              width="62"
              height="18"
              rx="9"
              fill="#0d1726"
              stroke="rgba(56,189,248,0.5)"
              strokeWidth="1"
            />
            <text
              x="463"
              y="113"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              fill="#7dd3fc"
            >
              TOOL CALL
            </text>
          </g>

          {/* 03 -> 04 */}
          <g>
            <path
              d="M 676 126 L 750 126"
              fill="none"
              stroke="#34d399"
              strokeWidth="2.2"
              markerEnd="url(#ag-arrow-blue)"
            />
            <circle r="3.5" fill="#fff" stroke="#34d399" strokeWidth="1.8" className="owasp-packet">
              <animateMotion dur="1.9s" repeatCount="indefinite" path="M 676 126 L 750 126" />
            </circle>
            <text
              x="713"
              y="112"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
              fill="#a7f3d0"
            >
              Audit + STS
            </text>
          </g>

          {/* Continuous CI/CD Red-Team Verification Arcs from Layer 05 */}
          <path
            d="M 340 266 Q 210 266 130 176"
            fill="none"
            stroke="rgba(251,191,36,0.45)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            markerEnd="url(#ag-arrow-amber)"
          />
          <path
            d="M 420 226 L 368 176"
            fill="none"
            stroke="rgba(251,191,36,0.45)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            markerEnd="url(#ag-arrow-amber)"
          />
          <path
            d="M 534 226 L 574 176"
            fill="none"
            stroke="rgba(251,191,36,0.45)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            markerEnd="url(#ag-arrow-amber)"
          />
          <path
            d="M 614 266 Q 748 266 822 176"
            fill="none"
            stroke="rgba(251,191,36,0.45)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            markerEnd="url(#ag-arrow-amber)"
          />

          {/* Interactive Architecture Nodes */}
          {BLUEPRINT_NODES.map((node) => {
            const active = selectedId === node.id;
            const w = node.id === "ci" ? 276 : 164;
            const h = 84;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelect(node.id)}
                className="cursor-pointer"
              >
                {active && (
                  <rect
                    x={-w / 2 - 7}
                    y={-h / 2 - 7}
                    width={w + 14}
                    height={h + 14}
                    rx="18"
                    fill="none"
                    stroke={node.accent}
                    strokeWidth="2"
                    opacity="0.6"
                    className="tm-pulse"
                  />
                )}

                <rect
                  x={-w / 2}
                  y={-h / 2}
                  width={w}
                  height={h}
                  rx="14"
                  fill={active ? "#131f33" : "#0e1524"}
                  stroke={active ? node.accent : "rgba(148,163,184,0.24)"}
                  strokeWidth={active ? "2" : "1.25"}
                />

                {/* Top accent bar */}
                <rect
                  x="-30"
                  y={-h / 2}
                  width="60"
                  height="3"
                  rx="1.5"
                  fill={node.accent}
                  opacity={active ? "1" : "0.6"}
                />

                {/* Layer badge + Zone */}
                <text
                  x="0"
                  y="-17"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  letterSpacing="0.09em"
                  fontFamily="var(--font-mono)"
                  fill={node.accent}
                >
                  LAYER {node.step} · {node.zone}
                </text>

                {/* Title */}
                <text
                  x="0"
                  y="7"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="600"
                  fill="#f8fafc"
                >
                  {node.shortTitle}
                </text>

                {/* Substack */}
                <text
                  x="0"
                  y="27"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                  fill="#94a3b8"
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Layer Quick-Tab Strip */}
      <div className="px-4 py-2.5 bg-[var(--surface-subtle)] border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[var(--fg-muted)]">
          Click any node on the blueprint above to inspect its deterministic controls:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {ARCH_LAYERS.map((l) => {
            const active = l.id === selectedId;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelect(l.id)}
                className={`font-mono text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                    : "bg-[var(--surface)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
                }`}
              >
                L{l.step}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProjectTab({ hub }: { hub: HubHook }) {
  const { state, metrics, toggleProjectMilestone } = hub;
  const [selectedLayerId, setSelectedLayerId] = useState<string>("proxy");
  const [snippetKey, setSnippetKey] = useState<string>("policy");
  const [copied, setCopied] = useState(false);

  const activeLayer = ARCH_LAYERS.find((l) => l.id === selectedLayerId) ?? ARCH_LAYERS[2];
  const activeSnippet = PROJECT_SNIPPETS[snippetKey] ?? PROJECT_SNIPPETS.policy;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeSnippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  const phases = ["Part 1: Proxy & AWS", "Part 2: Console & Proof"] as const;

  return (
    <div className="space-y-6">
      {/* Architecture Explorer */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              <Layers className="w-3.5 h-3.5" />
              Weeks 22–23 Flagship Portfolio Build
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              AgentGuard &mdash; Agentic Tool-Call Firewall &amp; Forensic Audit Gateway
            </h2>
            <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
              The flagship architecture proving Senior AI Security readiness across Python FastAPI,
              Next.js/React, AWS IAM/DynamoDB, and automated Promptfoo + Semgrep CI gates.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-secondary)]">
              FastAPI · Next.js · AWS · Promptfoo
            </span>
            <span className="text-xs font-mono text-[var(--fg-muted)] tabular-nums">
              Milestones:{" "}
              <strong className="text-[var(--fg)]">
                {metrics.doneProject}/{metrics.totalProject}
              </strong>{" "}
              ({metrics.projectPct}%)
            </span>
          </div>
        </div>

        {/* Full-Width Interactive Blueprint Diagram */}
        <AgentGuardBlueprint selectedId={activeLayer.id} onSelect={setSelectedLayerId} />

        {/* Selected Layer Specification Inspector */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-5 owasp-step-in" key={activeLayer.id}>
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div>
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent)]">
                Layer {activeLayer.step} Specification
              </div>
              <h3 className="text-lg font-semibold tracking-tight mt-0.5 text-[var(--fg)]">
                {activeLayer.name}
              </h3>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-secondary)]">
              {activeLayer.stack}
            </span>
          </div>

          <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
            {activeLayer.summary}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                Deterministic Security Controls
              </div>
              <ul className="space-y-2">
                {activeLayer.controls.map((c, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-[var(--fg)] leading-relaxed"
                  >
                    <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 p-4 rounded-xl bg-[var(--surface)] border border-[var(--accent-border)] h-fit space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent-strong)]">
                Shippable Deliverable
              </div>
              <p className="text-xs sm:text-[13px] text-[var(--fg-secondary)] leading-relaxed">
                {activeLayer.deliverable}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Starter Code IDE Window + Repo Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* IDE Code Explorer */}
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-sm)] flex flex-col bg-[var(--code-bg)]">
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b"
            style={{ backgroundColor: "var(--code-header)", borderColor: "var(--code-border)" }}
          >
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-semibold text-slate-200">
                Production Starter Templates
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Snippet"}
            </button>
          </div>

          <div
            className="flex items-center gap-1 px-3 pt-2 overflow-x-auto border-b"
            style={{ backgroundColor: "var(--code-header)", borderColor: "var(--code-border)" }}
          >
            {Object.entries(PROJECT_SNIPPETS).map(([key, item]) => {
              const active = snippetKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSnippetKey(key)}
                  className={`text-xs font-mono px-3 py-2 rounded-t-lg border-b-2 transition-colors shrink-0 cursor-pointer ${
                    active
                      ? "bg-[var(--code-bg)] text-white border-sky-400 font-medium"
                      : "text-slate-400 border-transparent hover:text-slate-200"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <pre className="flex-1 text-xs font-mono leading-relaxed p-4 sm:p-5 text-[var(--code-fg)] overflow-x-auto max-h-[440px]">
            {activeSnippet.code}
          </pre>
        </div>

        {/* Monorepo Tree */}
        <div className="lg:col-span-5 rounded-2xl card-surface p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
              <FolderTree className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold tracking-tight">Target GitHub Repo Layout</h3>
              <p className="text-xs text-[var(--fg-muted)]">
                Clean monorepo recruiters &amp; Staff engineers can scan in 2 minutes
              </p>
            </div>
          </div>

          <pre
            className="flex-1 text-xs font-mono leading-relaxed p-4 rounded-xl overflow-x-auto border"
            style={{
              backgroundColor: "var(--code-bg)",
              color: "var(--code-fg)",
              borderColor: "var(--code-border)"
            }}
          >
            {REPO_STRUCTURE}
          </pre>
        </div>
      </section>

      {/* 10 Ship-Ready Milestones grouped by phase */}
      <section className="rounded-2xl card-surface p-5 sm:p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold tracking-tight">
            10 Ship-Ready Engineering Milestones
          </h3>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">
            Objective acceptance criteria designed to withstand Senior/Staff technical deep-dives.
          </p>
        </div>

        <div className="space-y-6">
          {phases.map((phaseName) => {
            const list = PROJECT_MILESTONES.filter((m) => m.phase === phaseName);
            const done = list.filter((m) => state.project[m.id]).length;
            const pct = Math.round((done / list.length) * 100);
            return (
              <div key={phaseName} className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
                    {phaseName}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono text-[var(--fg-muted)] tabular-nums">
                      {done}/{list.length}
                    </span>
                    <div className="w-24 h-1.5 rounded-full bg-[var(--surface-hover)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--success)] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {list.map((m) => {
                    const checked = !!state.project[m.id];
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleProjectMilestone(m.id)}
                        className={`text-left flex items-start gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
                          checked
                            ? "border-[var(--success-border)] bg-[var(--success-soft)]/50"
                            : "border-[var(--border)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? "bg-[var(--success)] border-[var(--success)] text-white"
                              : "bg-[var(--surface)] border-[var(--border-strong)]"
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <div className="space-y-1 min-w-0">
                          <div
                            className={`text-sm font-semibold leading-snug ${
                              checked ? "line-through text-[var(--fg-muted)]" : "text-[var(--fg)]"
                            }`}
                          >
                            {m.title}
                          </div>
                          <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                            <span className="font-medium text-[var(--fg-secondary)]">Done when:</span>{" "}
                            {m.acceptanceCriteria}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
