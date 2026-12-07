"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardCopy, Download, Pause, Play, RotateCcw } from "lucide-react";
import { FEATURES, STRIDE, type DfdElement, type Feature, type StrideKey, type Threat } from "@/data/threatModeling";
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
      const next = { ...prev, [featureId]: { ...prev[featureId], [threatId]: { ...prev[featureId]?.[threatId], ...patch } } };
      writeJSON(KEY, next);
      return next;
    });
  };

  return (
    <LearnShell title="Threat Modelling Playground" current="/threat-modeling">
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">Start here</p>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">Think like an attacker before you build</h2>
        <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
          Threat modelling means asking four questions: <strong className="text-[var(--fg)]">What are we building? What can go wrong? What are we going to do about it? Did we do a good job?</strong> The easiest way to answer &quot;what can go wrong&quot; is STRIDE: six kinds of attack to check, one by one, against a simple diagram of the feature.
        </p>
        <ol className="grid sm:grid-cols-4 gap-2 text-xs">
          {["Pick a feature", "Play its data-flow diagram", "Walk the six STRIDE letters and decide", "Copy your threat model"].map((s, i) => (
            <li key={s} className="rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] p-2.5 flex gap-2">
              <span className="font-mono font-bold text-[var(--accent)]">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </section>

      {/* STRIDE explainer */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">STRIDE in one screen</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STRIDE.map((s) => (
            <div key={s.key} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] font-bold flex items-center justify-center">{s.key}</span>
                <div>
                  <div className="text-sm font-semibold">{s.name}</div>
                  <div className="text-[11px] text-[var(--fg-muted)]">Breaks: {s.breaks}</div>
                </div>
              </div>
              <p className="text-sm">{s.question}</p>
              <p className="text-xs text-[var(--fg-muted)]">e.g. {s.example}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Step 1: pick feature */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">1. Pick a feature to model</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FEATURES.map((f) => {
            const done = f.threats.filter((t) => answers[f.id]?.[t.id]?.decision).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFeatureId(f.id);
                  setLetter("S");
                }}
                className={`shrink-0 text-left rounded-xl border px-3 py-2.5 cursor-pointer min-w-[160px] ${
                  f.id === featureId ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <div className="text-sm font-semibold">{f.name}</div>
                <div className="text-[11px] text-[var(--fg-muted)] tabular-nums">{done}/6 decided</div>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-[var(--fg-muted)]">{feature.summary}</p>
      </section>

      {/* Step 2: DFD */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-3">
        <h2 className="text-lg font-semibold">2. What are we building?</h2>
        <p className="text-sm text-[var(--fg-muted)]">
          A data-flow diagram shows who and what is involved, and how data moves. The dashed red box is a <strong className="text-[var(--fg)]">trust boundary</strong>: every arrow crossing it is a place to check carefully. The highlighted box is where the current STRIDE threat lives.
        </p>
        <Dfd key={feature.id} feature={feature} focus={threat?.target} />
      </section>

      {/* Step 3: STRIDE walk */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">3. What can go wrong?</h2>
          <span className="text-xs text-[var(--fg-muted)] tabular-nums">{decided}/6 decided</span>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {STRIDE.map((s) => {
            const t = feature.threats.find((x) => x.stride === s.key);
            const d = t ? fa[t.id]?.decision : undefined;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setLetter(s.key)}
                className={`relative rounded-lg border py-2 text-sm font-bold cursor-pointer ${
                  letter === s.key ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]" : "bg-[var(--surface-subtle)] border-[var(--border)]"
                }`}
                aria-label={s.name}
              >
                {s.key}
                {d && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[var(--success)] text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {threat && <ThreatCard key={`${feature.id}-${threat.id}`} threat={threat} feature={feature} answer={fa[threat.id]} onChange={(p) => update(threat.id, p)} />}
        <div className="flex justify-between">
          <button
            type="button"
            disabled={letter === "S"}
            onClick={() => setLetter(STRIDE[STRIDE.findIndex((s) => s.key === letter) - 1].key)}
            className="text-xs font-medium px-3 py-2 rounded-lg border border-[var(--border)] disabled:opacity-40 cursor-pointer"
          >
            ← Previous letter
          </button>
          <button
            type="button"
            disabled={letter === "E"}
            onClick={() => setLetter(STRIDE[STRIDE.findIndex((s) => s.key === letter) + 1].key)}
            className="text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] disabled:opacity-40 cursor-pointer"
          >
            Next letter →
          </button>
        </div>
      </section>

      {/* Step 4: summary */}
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
    <div className="rounded-xl border border-[var(--border)] p-4 space-y-3 burp-fade">
      <div>
        <div className="text-xs font-semibold text-[var(--accent)]">
          {s.name} · {s.question}
        </div>
        <h3 className="text-base font-semibold mt-1">{threat.title}</h3>
        <div className="text-xs text-[var(--fg-muted)]">Where: {target?.label}</div>
      </div>
      <p className="text-sm leading-relaxed">{threat.scenario}</p>

      {!showControls ? (
        <button
          type="button"
          onClick={() => setShowControls(true)}
          className="text-xs font-medium px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] cursor-pointer"
        >
          Think first: how would you stop it? Then tap to see suggested controls
        </button>
      ) : (
        <ul className="space-y-1.5 text-sm">
          {threat.controls.map((c) => (
            <li key={c} className="flex gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5" />
              {c}
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-2">
        <div className="text-xs font-semibold">Your decision</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {DECISIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onChange({ decision: d.id })}
              className="text-xs font-medium px-2.5 py-2 rounded-lg border cursor-pointer"
              style={
                answer?.decision === d.id
                  ? { background: d.color, borderColor: d.color, color: "#fff" }
                  : { borderColor: "var(--border)", background: "var(--surface-subtle)" }
              }
            >
              {d.label}
            </button>
          ))}
        </div>
        <textarea
          value={answer?.note ?? ""}
          onChange={(e) => onChange({ note: e.target.value })}
          placeholder="Notes: e.g. 'Ticket SEC-12, add rate limit by Friday' or why you accept it"
          rows={2}
          className="w-full text-sm rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5"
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
      lines.push(`| ${s.name} | ${t.title} | ${where} | ${d} | ${(a?.note ?? "").replace(/\|/g, "/").replace(/\n/g, " ")} |`);
    }
    lines.push("", "## Suggested controls", "");
    for (const t of feature.threats) lines.push(`- **${t.title}:** ${t.controls.join("; ")}`);
    return lines.join("\n");
  }, [feature, answers]);

  const counts = DECISIONS.map((d) => ({ ...d, n: feature.threats.filter((t) => answers[t.id]?.decision === d.id).length }));

  return (
    <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-3">
      <h2 className="text-lg font-semibold">4. What are we going to do about it?</h2>
      <div className="flex flex-wrap gap-2">
        {counts.map((c) => (
          <span key={c.id} className="text-xs font-medium px-2.5 py-1 rounded-full border" style={{ borderColor: c.color, color: c.color }}>
            {c.label}: {c.n}
          </span>
        ))}
      </div>
      <pre
        className="text-xs leading-relaxed rounded-xl p-3.5 overflow-x-auto font-mono max-h-64"
        style={{ background: "var(--code-bg)", color: "var(--code-fg)", whiteSpace: "pre", wordBreak: "normal" }}
      >
        {md}
      </pre>
      <div className="flex flex-wrap gap-2">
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
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
          {copied ? "Copied" : "Copy as Markdown"}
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
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-[var(--border)] cursor-pointer"
        >
          <Download className="w-4 h-4" /> Download .md
        </button>
      </div>
      <p className="text-xs text-[var(--fg-muted)]">
        Last question, &quot;Did we do a good job?&quot;: after building, test each &quot;Fix now&quot; item yourself (for example with Burp) and revisit this model whenever the feature changes. Your answers are saved in this browser.
      </p>
    </section>
  );
}

/* ---------- Data-flow diagram ---------- */

const W = 640;
const H = 300;
const HALF_W = 62;
const HALF_H = 24;

function edgePoint(from: DfdElement, to: DfdElement) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const sx = dx === 0 ? Infinity : HALF_W / Math.abs(dx);
  const sy = dy === 0 ? Infinity : HALF_H / Math.abs(dy);
  const s = Math.min(sx, sy);
  return { x: from.x + dx * s, y: from.y + dy * s };
}

function Dfd({ feature, focus }: { feature: Feature; focus?: string }) {
  const [shown, setShown] = useState(feature.flows.length);
  const [playing, setPlaying] = useState(false);
  const total = feature.flows.length;
  const isPlaying = playing && shown < total;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => setShown((n) => n + 1), 1300);
    return () => clearTimeout(t);
  }, [isPlaying, shown]);

  const el = (id: string) => feature.elements.find((e) => e.id === id)!;
  const b = feature.boundary;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Data-flow diagram for ${feature.name}`}>
        <defs>
          <marker id="dfd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--fg-muted)" />
          </marker>
          <marker id="dfd-arrow-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" />
          </marker>
        </defs>

        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} fill="none" stroke="var(--danger)" strokeDasharray="7 5" strokeWidth="1.5" />
        <text x={b.x + 10} y={b.y + 16} fontSize="12" fill="var(--danger)" fontWeight="600">
          {b.label} (trust boundary)
        </text>

        {feature.flows.slice(0, shown).map((f, i) => {
          const A = el(f.from);
          const B = el(f.to);
          const reverse = feature.flows.some((g) => g.from === f.to && g.to === f.from);
          // Perpendicular from a fixed (sorted) direction, so a pair of opposite arrows sit on opposite sides
          const [C1, C2] = f.from < f.to ? [A, B] : [B, A];
          const dx = C2.x - C1.x;
          const dy = C2.y - C1.y;
          const len = Math.hypot(dx, dy) || 1;
          const off = reverse ? (f.from < f.to ? 9 : -9) : 0;
          const ox = (-dy / len) * off;
          const oy = (dx / len) * off;
          const p1 = edgePoint(A, B);
          const p2 = edgePoint(B, A);
          const active = i === shown - 1 && isPlaying;
          const mx = (p1.x + p2.x) / 2 + ox * 2.2;
          const my = (p1.y + p2.y) / 2 + oy * 2.2 + (reverse ? 4 : -6);
          return (
            <g key={i} className="owasp-step-in">
              <line
                x1={p1.x + ox}
                y1={p1.y + oy}
                x2={p2.x + ox}
                y2={p2.y + oy}
                stroke={active ? "var(--accent)" : "var(--fg-muted)"}
                strokeWidth={active ? 2.5 : 1.5}
                markerEnd={`url(#${active ? "dfd-arrow-active" : "dfd-arrow"})`}
              />
              <text x={mx} y={my} textAnchor="middle" fontSize="11.5" fill="var(--fg)" stroke="var(--surface-subtle)" strokeWidth="4" paintOrder="stroke">
                {f.label}
              </text>
            </g>
          );
        })}

        {feature.elements.map((e) => {
          const isFocus = e.id === focus;
          const stroke = isFocus ? "var(--danger)" : "var(--border-strong)";
          const fill = isFocus ? "var(--danger-soft)" : "var(--surface)";
          return (
            <g key={e.id}>
              {isFocus && (
                <rect x={e.x - HALF_W - 6} y={e.y - HALF_H - 6} width={HALF_W * 2 + 12} height={HALF_H * 2 + 12} rx={16} fill="none" stroke="var(--danger)" strokeWidth="2" className="tm-pulse" />
              )}
              {e.type === "process" ? (
                <ellipse cx={e.x} cy={e.y} rx={HALF_W} ry={HALF_H + 4} fill={fill} stroke={stroke} strokeWidth="1.5" />
              ) : e.type === "store" ? (
                <>
                  <rect x={e.x - HALF_W} y={e.y - HALF_H} width={HALF_W * 2} height={HALF_H * 2} fill={fill} stroke="none" />
                  <line x1={e.x - HALF_W} y1={e.y - HALF_H} x2={e.x + HALF_W} y2={e.y - HALF_H} stroke={stroke} strokeWidth="1.5" />
                  <line x1={e.x - HALF_W} y1={e.y + HALF_H} x2={e.x + HALF_W} y2={e.y + HALF_H} stroke={stroke} strokeWidth="1.5" />
                </>
              ) : (
                <rect
                  x={e.x - HALF_W}
                  y={e.y - HALF_H}
                  width={HALF_W * 2}
                  height={HALF_H * 2}
                  rx={e.type === "actor" ? 10 : 2}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.5"
                  strokeDasharray={e.type === "external" ? "5 4" : undefined}
                />
              )}
              <text x={e.x} y={e.y + 5} textAnchor="middle" fontSize="14" fontWeight="600" fill={isFocus ? "var(--danger)" : "var(--fg)"}>
                {e.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
        <div className="flex flex-wrap gap-3 text-[11px] text-[var(--fg-muted)]">
          <span>▭ person</span>
          <span>⬭ process</span>
          <span>═ data store</span>
          <span>┅ external service</span>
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
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : shown < total ? <Play className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
          {isPlaying ? "Pause" : "Play the data flow"}
        </button>
      </div>
    </div>
  );
}
