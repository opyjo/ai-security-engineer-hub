"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardCopy, Cpu, Database, Download, Globe, Pause, Play, RotateCcw, ShieldAlert, User } from "lucide-react";
import {
  FEATURES,
  STRIDE,
  type DfdElement,
  type Feature,
  type StrideKey,
  type Threat
} from "@/data/threatModeling";
import { LearnShell, readJSON, writeJSON } from "./LearnShell";

type Decision = "fix" | "mitigate" | "accept" | "na";
type Answers = Record<string, { decision?: Decision; note?: string }>;

const DECISIONS: { id: Decision; label: string; color: string }[] = [
  { id: "fix", label: "Fix now", color: "var(--danger)" },
  { id: "mitigate", label: "Add a safeguard", color: "var(--warning)" },
  { id: "accept", label: "Accept the risk", color: "var(--accent)" },
  { id: "na", label: "Doesn't apply", color: "var(--fg-muted)" }
];

const KEY = "threat_model_playground_v1";

export function ThreatModeling() {
  const [featureId, setFeatureId] = useState(FEATURES[0].id);
  const [answers, setAnswers] = useState<Record<string, Answers>>({});
  const [letter, setLetter] = useState<StrideKey>("S");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnswers(readJSON<Record<string, Answers>>(KEY, {}));
  }, []);

  const feature = FEATURES.find((f) => f.id === featureId)!;
  const fa = answers[featureId] ?? {};
  const threat = feature.threats.find((t) => t.stride === letter);
  const decided = feature.threats.filter((t) => fa[t.id]?.decision).length;

  const update = (threatId: string, patch: { decision?: Decision; note?: string }) => {
    setAnswers((prev) => {
      const next = {
        ...prev,
        [featureId]: {
          ...prev[featureId],
          [threatId]: { ...prev[featureId]?.[threatId], ...patch }
        }
      };
      writeJSON(KEY, next);
      return next;
    });
  };

  return (
    <LearnShell title="Threat Modelling Playground" current="/threat-modeling">
      <section className="relative overflow-hidden rounded-2xl card-surface">
        <div aria-hidden className="absolute inset-0 hero-grid-bg opacity-55 pointer-events-none" />
        <div className="relative p-6 sm:p-8 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            Interactive Architecture Exercise
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--fg)]">
            Think like an attacker before you build
          </h2>
          <p className="text-sm sm:text-[15px] text-[var(--fg-muted)] leading-relaxed max-w-3xl">
            Threat modelling answers four questions:{" "}
            <strong className="text-[var(--fg)]">
              What are we building? What can go wrong? What are we going to do about it? Did we do a
              good job?
            </strong>{" "}
            Use STRIDE below to systematically inspect a feature&apos;s data-flow diagram and export
            a ready-to-share Markdown threat model.
          </p>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {[
              "Pick a feature to model",
              "Inspect its data-flow diagram",
              "Walk STRIDE & record decisions",
              "Export your Markdown model"
            ].map((s, i) => (
              <li
                key={s}
                className="rounded-xl bg-[var(--surface)]/90 border border-[var(--border)] p-3.5 space-y-1"
              >
                <span className="font-mono text-xs font-bold text-[var(--accent)]">0{i + 1}</span>
                <div className="text-xs sm:text-[13px] font-medium text-[var(--fg)]">{s}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* STRIDE Explainer */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">STRIDE Framework Reference</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {STRIDE.map((s) => (
            <div key={s.key} className="rounded-2xl card-surface p-4 space-y-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-mono font-bold text-sm flex items-center justify-center shrink-0">
                  {s.key}
                </span>
                <div>
                  <div className="text-sm font-semibold text-[var(--fg)]">{s.name}</div>
                  <div className="text-[11px] text-[var(--fg-muted)]">Breaks: {s.breaks}</div>
                </div>
              </div>
              <p className="text-sm text-[var(--fg-secondary)] leading-snug">{s.question}</p>
              <p className="text-xs text-[var(--fg-muted)]">e.g. {s.example}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Step 1: Pick Feature */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-semibold tracking-tight">1. Pick a feature to model</h2>
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {FEATURES.map((f) => {
            const done = f.threats.filter((t) => answers[f.id]?.[t.id]?.decision).length;
            const active = f.id === featureId;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFeatureId(f.id);
                  setLetter("S");
                }}
                className={`shrink-0 text-left rounded-xl border px-4 py-3 transition-all cursor-pointer min-w-[175px] ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-[inset_0_0_0_1px_var(--accent-border)]"
                    : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-sm font-semibold text-[var(--fg)]">{f.name}</div>
                <div className="text-xs font-mono text-[var(--fg-muted)] tabular-nums mt-0.5">
                  {done}/6 decided
                </div>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-[var(--fg-muted)]">{feature.summary}</p>
      </section>

      {/* Step 2: DFD */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">2. What are we building?</h2>
          <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
            The dashed crimson box is a{" "}
            <strong className="text-[var(--fg)]">trust boundary</strong>: every crossing arrow
            requires explicit validation. The pulsing node highlights where the active STRIDE threat
            lives.
          </p>
        </div>
        <Dfd
          key={feature.id}
          feature={feature}
          focus={threat?.target}
          activeStride={letter}
          onSelectNode={(nodeId) => {
            const match = feature.threats.find((t) => t.target === nodeId);
            if (match) setLetter(match.stride);
          }}
        />
      </section>

      {/* Step 3: STRIDE Walk */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight">3. What can go wrong?</h2>
          <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-secondary)] tabular-nums">
            {decided}/6 decided
          </span>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {STRIDE.map((s) => {
            const t = feature.threats.find((x) => x.stride === s.key);
            const d = t ? fa[t.id]?.decision : undefined;
            const active = letter === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setLetter(s.key)}
                className={`relative rounded-xl border py-2.5 text-sm font-mono font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] shadow-xs"
                    : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--fg)] hover:border-[var(--border-strong)]"
                }`}
                aria-label={s.name}
              >
                {s.key}
                {d && (
                  <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-[var(--success)] text-white flex items-center justify-center ring-2 ring-[var(--surface)]">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {threat && (
          <ThreatCard
            key={`${feature.id}-${threat.id}`}
            threat={threat}
            feature={feature}
            answer={fa[threat.id]}
            onChange={(p) => update(threat.id, p)}
          />
        )}

        <div className="flex justify-between pt-1">
          <button
            type="button"
            disabled={letter === "S"}
            onClick={() =>
              setLetter(STRIDE[STRIDE.findIndex((s) => s.key === letter) - 1].key)
            }
            className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] disabled:opacity-40 hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            &larr; Previous letter
          </button>
          <button
            type="button"
            disabled={letter === "E"}
            onClick={() =>
              setLetter(STRIDE[STRIDE.findIndex((s) => s.key === letter) + 1].key)
            }
            className="text-xs font-semibold px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
          >
            Next letter &rarr;
          </button>
        </div>
      </section>

      {/* Step 4: Summary */}
      <Summary feature={feature} answers={fa} />
    </LearnShell>
  );
}

function ThreatCard({
  threat,
  feature,
  answer,
  onChange
}: {
  threat: Threat;
  feature: Feature;
  answer?: { decision?: Decision; note?: string };
  onChange: (p: { decision?: Decision; note?: string }) => void;
}) {
  const s = STRIDE.find((x) => x.key === threat.stride)!;
  const target = feature.elements.find((e) => e.id === threat.target);
  const [showControls, setShowControls] = useState(false);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5 space-y-4 burp-fade">
      <div className="space-y-1">
        <div className="text-xs font-semibold text-[var(--accent)]">
          {s.name} &middot; {s.question}
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-[var(--fg)]">{threat.title}</h3>
        <div className="text-xs font-mono text-[var(--fg-muted)]">Target Node: {target?.label}</div>
      </div>

      <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">{threat.scenario}</p>

      {!showControls ? (
        <button
          type="button"
          onClick={() => setShowControls(true)}
          className="text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          Think first: how would you mitigate this? Tap to reveal suggested controls
        </button>
      ) : (
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--success-border)] space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--success)]">
            Suggested Controls
          </div>
          <ul className="space-y-2 text-sm text-[var(--fg-secondary)]">
            {threat.controls.map((c) => (
              <li key={c} className="flex gap-2">
                <Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
        <div className="text-xs font-semibold text-[var(--fg)]">Your engineering decision</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DECISIONS.map((d) => {
            const active = answer?.decision === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onChange({ decision: d.id })}
                className="text-xs font-semibold px-3 py-2 rounded-xl border transition-all cursor-pointer"
                style={
                  active
                    ? { background: d.color, borderColor: d.color, color: "#fff" }
                    : {
                        borderColor: "var(--border-strong)",
                        background: "var(--surface)",
                        color: "var(--fg-secondary)"
                      }
                }
              >
                {d.label}
              </button>
            );
          })}
        </div>
        <textarea
          value={answer?.note ?? ""}
          onChange={(e) => onChange({ note: e.target.value })}
          placeholder="Notes: e.g. 'Ticket SEC-12, enforce rate limit before GA' or rationale for accepting risk"
          rows={2}
          className="w-full text-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] placeholder:text-[var(--fg-muted)] p-3 focus:outline-none focus:border-[var(--accent)]"
        />
      </div>
    </div>
  );
}

function Summary({ feature, answers }: { feature: Feature; answers: Answers }) {
  const [copied, setCopied] = useState(false);
  const md = useMemo(() => {
    const lines = [
      `# Threat model: ${feature.name}`,
      "",
      feature.summary,
      "",
      "| STRIDE | Threat | Where | Decision | Notes |",
      "|---|---|---|---|---|"
    ];
    for (const t of feature.threats) {
      const s = STRIDE.find((x) => x.key === t.stride)!;
      const a = answers[t.id];
      const d = DECISIONS.find((x) => x.id === a?.decision)?.label ?? "Not decided";
      const where = feature.elements.find((e) => e.id === t.target)?.label ?? "";
      lines.push(
        `| ${s.name} | ${t.title} | ${where} | ${d} | ${(a?.note ?? "").replace(/\|/g, "/").replace(/\n/g, " ")} |`
      );
    }
    lines.push("", "## Suggested controls", "");
    for (const t of feature.threats) lines.push(`- **${t.title}:** ${t.controls.join("; ")}`);
    return lines.join("\n");
  }, [feature, answers]);

  const counts = DECISIONS.map((d) => ({
    ...d,
    n: feature.threats.filter((t) => answers[t.id]?.decision === d.id).length
  }));

  return (
    <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-4">
      <h2 className="text-lg font-semibold tracking-tight">4. What are we going to do about it?</h2>
      <div className="flex flex-wrap gap-2">
        {counts.map((c) => (
          <span
            key={c.id}
            className="text-xs font-mono font-semibold px-3 py-1 rounded-full border"
            style={{ borderColor: c.color, color: c.color }}
          >
            {c.label}: {c.n}
          </span>
        ))}
      </div>
      <pre
        className="text-xs leading-relaxed rounded-xl p-4 overflow-x-auto font-mono max-h-64 border"
        style={{
          background: "var(--code-bg)",
          color: "var(--code-fg)",
          borderColor: "var(--code-border)",
          whiteSpace: "pre",
          wordBreak: "normal"
        }}
      >
        {md}
      </pre>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(md);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {
              /* clipboard unavailable */
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
          {copied ? "Copied Markdown" : "Copy as Markdown"}
        </button>
        <button
          type="button"
          onClick={() => {
            const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `threat-model-${feature.id}.md`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:bg-[var(--surface-hover)] cursor-pointer"
        >
          <Download className="w-4 h-4" /> Download .md
        </button>
      </div>
      <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
        Last question, &quot;Did we do a good job?&quot;: after shipping, test each &quot;Fix
        now&quot; item yourself (e.g. with Burp Suite) and revisit this model whenever the feature
        evolves. Your answers persist automatically in this browser.
      </p>
    </section>
  );
}

/* ---------- Cloud Architecture Blueprint Data-Flow Diagram ---------- */

const W = 760;
const H = 340;
const NODE_W = 148;
const NODE_H = 66;

function scaleCoord(x: number, y: number) {
  // Expand the 640x300 data coordinate space cleanly into a spacious 760x340 blueprint
  return {
    x: 40 + (x / 640) * 680,
    y: 20 + (y / 300) * 300
  };
}

function rectEdgePoint(
  from: { x: number; y: number },
  to: { x: number; y: number },
  halfW: number,
  halfH: number
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const sx = dx === 0 ? Infinity : halfW / Math.abs(dx);
  const sy = dy === 0 ? Infinity : halfH / Math.abs(dy);
  const s = Math.min(sx, sy);
  return { x: from.x + dx * s, y: from.y + dy * s };
}

function getNodeVisual(type: DfdElement["type"]) {
  switch (type) {
    case "actor":
      return { tag: "ACTOR", accent: "#60a5fa", bg: "#10192b", border: "rgba(96,165,250,0.42)" };
    case "process":
      return { tag: "SERVICE", accent: "#818cf8", bg: "#131730", border: "rgba(129,140,248,0.45)" };
    case "store":
      return { tag: "DATA STORE", accent: "#34d399", bg: "#0d1f1f", border: "rgba(52,211,153,0.42)" };
    case "external":
      return { tag: "EXTERNAL", accent: "#fbbf24", bg: "#1c1812", border: "rgba(251,191,36,0.42)" };
  }
}

function Dfd({
  feature,
  focus,
  activeStride,
  onSelectNode
}: {
  feature: Feature;
  focus?: string;
  activeStride: StrideKey;
  onSelectNode?: (nodeId: string) => void;
}) {
  const [shown, setShown] = useState(feature.flows.length);
  const [playing, setPlaying] = useState(false);
  const total = feature.flows.length;
  const isPlaying = playing && shown < total;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => setShown((n) => n + 1), 1300);
    return () => clearTimeout(t);
  }, [isPlaying, shown]);

  const nodes = useMemo(
    () =>
      feature.elements.map((e) => {
        const pt = scaleCoord(e.x, e.y);
        return { ...e, sx: pt.x, sy: pt.y };
      }),
    [feature.elements]
  );

  const nodeById = (id: string) => nodes.find((e) => e.id === id)!;

  const bTopLeft = scaleCoord(feature.boundary.x, feature.boundary.y);
  const bBotRight = scaleCoord(
    feature.boundary.x + feature.boundary.w,
    feature.boundary.y + feature.boundary.h
  );
  const bx = bTopLeft.x - 16;
  const by = bTopLeft.y - 16;
  const bw = bBotRight.x - bTopLeft.x + 32;
  const bh = bBotRight.y - bTopLeft.y + 32;

  const insideBoundary = (e: { sx: number; sy: number }) =>
    e.sx >= bx && e.sx <= bx + bw && e.sy >= by && e.sy <= by + bh;

  return (
    <div className="rounded-2xl border border-[var(--border)] overflow-hidden shadow-[var(--shadow-sm)]">
      {/* Blueprint Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[var(--surface)] border-b border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-sky-400" /> Actor
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Service
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-emerald-400" /> Data Store
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-400" /> External
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isPlaying) setPlaying(false);
            else {
              setShown(0);
              setPlaying(true);
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5" />
          ) : shown < total ? (
            <Play className="w-3.5 h-3.5" />
          ) : (
            <RotateCcw className="w-3.5 h-3.5" />
          )}
          {isPlaying ? "Pause trace" : "Animate data flows"}
        </button>
      </div>

      {/* Dark Architectural Blueprint Stage */}
      <div
        className="relative p-3 sm:p-5 overflow-x-auto"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 65% 35%, rgba(244,63,94,0.09), transparent 70%), radial-gradient(ellipse 65% 65% at 20% 80%, rgba(59,130,246,0.11), transparent 70%), #090d16"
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
          viewBox={`0 0 ${W} ${H}`}
          className="relative w-full h-auto min-w-[540px] block"
          role="img"
          aria-label={`Cloud architecture data-flow diagram for ${feature.name}`}
        >
          <defs>
            <marker
              id="bp-arrow-default"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L9,5 L0,9 z" fill="#64748b" />
            </marker>
            <marker
              id="bp-arrow-cross"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L9,5 L0,9 z" fill="#fbbf24" />
            </marker>
            <marker
              id="bp-arrow-active"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,1 L9,5 L0,9 z" fill="#60a5fa" />
            </marker>
          </defs>

          {/* Elevated Trust Boundary Zone */}
          <g>
            <rect
              x={bx}
              y={by}
              width={bw}
              height={bh}
              rx={18}
              fill="rgba(244,63,94,0.06)"
              stroke="rgba(251,113,133,0.58)"
              strokeDasharray="8 6"
              strokeWidth="1.5"
            />
            {/* Boundary Zone Badge */}
            <rect
              x={bx + 14}
              y={by - 12}
              width={Math.max(176, feature.boundary.label.length * 8 + 115)}
              height="24"
              rx="12"
              fill="#1a0d14"
              stroke="rgba(251,113,133,0.55)"
              strokeWidth="1.2"
            />
            <text
              x={bx + 26}
              y={by + 3.5}
              fontSize="10"
              fontWeight="700"
              letterSpacing="0.08em"
              fill="#fda4af"
              fontFamily="var(--font-mono)"
            >
              TRUST BOUNDARY · {feature.boundary.label.toUpperCase()}
            </text>
          </g>

          {/* Curved Bezier Data Flows */}
          {feature.flows.slice(0, shown).map((f, i) => {
            const A = nodeById(f.from);
            const B = nodeById(f.to);
            const reverse = feature.flows.some((g) => g.from === f.to && g.to === f.from);
            const crosses = insideBoundary(A) !== insideBoundary(B);
            const active = i === shown - 1 && isPlaying;

            const p1 = rectEdgePoint({ x: A.sx, y: A.sy }, { x: B.sx, y: B.sy }, NODE_W / 2 + 4, NODE_H / 2 + 4);
            const p2 = rectEdgePoint({ x: B.sx, y: B.sy }, { x: A.sx, y: A.sy }, NODE_W / 2 + 4, NODE_H / 2 + 4);

            const [C1, C2] = f.from < f.to ? [A, B] : [B, A];
            const dx = C2.sx - C1.sx;
            const dy = C2.sy - C1.sy;
            const len = Math.hypot(dx, dy) || 1;
            const curveOff = reverse ? (f.from < f.to ? 26 : -26) : 0;
            const nx = -dy / len;
            const ny = dx / len;
            const cx = (p1.x + p2.x) / 2 + nx * curveOff;
            const cy = (p1.y + p2.y) / 2 + ny * curveOff;

            const pathD = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
            // Label sits at the midpoint of the quadratic Bezier curve
            const lx = 0.25 * p1.x + 0.5 * cx + 0.25 * p2.x;
            const ly = 0.25 * p1.y + 0.5 * cy + 0.25 * p2.y;

            const stroke = active ? "#60a5fa" : crosses ? "rgba(251,191,36,0.75)" : "rgba(148,163,184,0.48)";
            const marker = active ? "bp-arrow-active" : crosses ? "bp-arrow-cross" : "bp-arrow-default";
            const pillW = Math.max(66, f.label.length * 6.8 + 18);

            return (
              <g key={i} className="owasp-step-in">
                {active && (
                  <path d={pathD} fill="none" stroke="rgba(59,130,246,0.4)" strokeWidth="6" />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={active ? 2.5 : crosses ? 1.85 : 1.5}
                  markerEnd={`url(#${marker})`}
                />
                {active && (
                  <circle r="4.5" fill="#ffffff" stroke="#60a5fa" strokeWidth="2" className="owasp-packet">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path={pathD} />
                  </circle>
                )}
                {/* Crisp Pill Flow Label */}
                <g transform={`translate(${lx}, ${ly})`}>
                  <rect
                    x={-pillW / 2}
                    y="-10.5"
                    width={pillW}
                    height="21"
                    rx="10.5"
                    fill="#0d1322"
                    stroke={
                      active
                        ? "rgba(96,165,250,0.7)"
                        : crosses
                          ? "rgba(251,191,36,0.45)"
                          : "rgba(148,163,184,0.28)"
                    }
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                    fill={active ? "#93c5fd" : crosses ? "#fde68a" : "#cbd5e1"}
                  >
                    {f.label}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Architectural Component Node Cards */}
          {nodes.map((e) => {
            const isFocus = e.id === focus;
            const vis = getNodeVisual(e.type);
            const hasThreats = feature.threats.some((t) => t.target === e.id);

            return (
              <g
                key={e.id}
                transform={`translate(${e.sx}, ${e.sy})`}
                onClick={() => hasThreats && onSelectNode?.(e.id)}
                className={hasThreats ? "cursor-pointer" : undefined}
              >
                {isFocus && (
                  <rect
                    x={-NODE_W / 2 - 7}
                    y={-NODE_H / 2 - 7}
                    width={NODE_W + 14}
                    height={NODE_H + 14}
                    rx={18}
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth="2"
                    opacity="0.65"
                    className="tm-pulse"
                  />
                )}

                <rect
                  x={-NODE_W / 2}
                  y={-NODE_H / 2}
                  width={NODE_W}
                  height={NODE_H}
                  rx={14}
                  fill={isFocus ? "#24111b" : vis.bg}
                  stroke={isFocus ? "#fb7185" : vis.border}
                  strokeWidth={isFocus ? "2" : "1.35"}
                  strokeDasharray={e.type === "external" && !isFocus ? "5 4" : undefined}
                />

                {/* Top Accent Strip */}
                <rect
                  x="-26"
                  y={-NODE_H / 2}
                  width="52"
                  height="3"
                  rx="1.5"
                  fill={isFocus ? "#fb7185" : vis.accent}
                />

                {/* Type Eyebrow */}
                <text
                  x="0"
                  y="-11"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  letterSpacing="0.09em"
                  fontFamily="var(--font-mono)"
                  fill={isFocus ? "#fda4af" : vis.accent}
                >
                  {vis.tag}
                </text>

                {/* Node Name */}
                <text
                  x="0"
                  y="11"
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="600"
                  fill="#f8fafc"
                >
                  {e.label}
                </text>

                {/* Active STRIDE Threat Target Pill */}
                {isFocus && (
                  <g transform={`translate(0, ${NODE_H / 2 + 1})`}>
                    <rect
                      x="-54"
                      y="-9"
                      width="108"
                      height="18"
                      rx="9"
                      fill="#e11d48"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      letterSpacing="0.08em"
                      fontFamily="var(--font-mono)"
                      fill="#ffffff"
                    >
                      STRIDE · {activeStride} TARGET
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Footer Hint Bar */}
      <div className="px-4 py-2.5 bg-[var(--surface)] border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
          Amber arrows cross the trust boundary — click any component card to inspect its threat.
        </span>
        <span className="font-mono tabular-nums">
          {shown}/{total} flows visible
        </span>
      </div>
    </div>
  );
}
