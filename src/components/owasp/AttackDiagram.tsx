"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Database,
  FileText,
  Globe,
  HardDrive,
  Package,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Server,
  ShieldAlert,
  ShieldCheck,
  Skull,
  User,
  UserX,
  Webhook,
  Wrench
} from "lucide-react";
import type { Actor, ActorId, FlowStep } from "@/data/owasp";

const STEP_MS = 2400;

interface Props {
  actors: Actor[];
  attackFlow: FlowStep[];
  fixedFlow: FlowStep[];
  title: string;
  labels?: { first: string; second: string; firstHint?: string; secondHint?: string; cta?: string };
}

type Mode = "attack" | "fixed";

function getActorMeta(id: ActorId) {
  switch (id) {
    case "attacker":
      return { icon: Skull, role: "THREAT ACTOR", accent: "#fb7185", bg: "rgba(244,63,94,0.14)", border: "rgba(251,113,133,0.45)" };
    case "victim":
      return { icon: UserX, role: "TARGET USER", accent: "#fbbf24", bg: "rgba(251,191,36,0.12)", border: "rgba(251,191,36,0.38)" };
    case "user":
      return { icon: User, role: "CLIENT USER", accent: "#60a5fa", bg: "rgba(59,130,246,0.12)", border: "rgba(96,165,250,0.38)" };
    case "browser":
      return { icon: Globe, role: "BROWSER", accent: "#38bdf8", bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.38)" };
    case "server":
      return { icon: Server, role: "APP SERVER", accent: "#818cf8", bg: "rgba(129,140,248,0.13)", border: "rgba(129,140,248,0.4)" };
    case "api":
      return { icon: Webhook, role: "API GATEWAY", accent: "#60a5fa", bg: "rgba(59,130,246,0.13)", border: "rgba(96,165,250,0.4)" };
    case "db":
      return { icon: Database, role: "DATABASE", accent: "#34d399", bg: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.38)" };
    case "vectordb":
      return { icon: HardDrive, role: "VECTOR STORE", accent: "#2dd4bf", bg: "rgba(45,212,191,0.12)", border: "rgba(45,212,191,0.38)" };
    case "llm":
      return { icon: Bot, role: "AI MODEL", accent: "#c084fc", bg: "rgba(192,132,252,0.14)", border: "rgba(192,132,252,0.42)" };
    case "tool":
      return { icon: Wrench, role: "TOOL / PROXY", accent: "#fb923c", bg: "rgba(251,146,60,0.13)", border: "rgba(251,146,60,0.4)" };
    case "cloud":
      return { icon: Cloud, role: "CLOUD BUCKET", accent: "#38bdf8", bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.38)" };
    case "npm":
      return { icon: Package, role: "DEPENDENCY", accent: "#f472b6", bg: "rgba(244,114,182,0.12)", border: "rgba(244,114,182,0.38)" };
    case "logs":
      return { icon: ScrollText, role: "TELEMETRY", accent: "#a3e635", bg: "rgba(163,230,53,0.12)", border: "rgba(163,230,53,0.38)" };
    case "thirdparty":
      return { icon: Globe, role: "EXTERNAL API", accent: "#94a3b8", bg: "rgba(148,163,184,0.12)", border: "rgba(148,163,184,0.38)" };
    case "internal":
      return { icon: Server, role: "INTERNAL NET", accent: "#facc15", bg: "rgba(250,204,21,0.12)", border: "rgba(250,204,21,0.38)" };
    case "doc":
      return { icon: FileText, role: "UNTRUSTED DOC", accent: "#fbbf24", bg: "rgba(251,191,36,0.12)", border: "rgba(251,191,36,0.38)" };
    default:
      return { icon: Server, role: "NODE", accent: "#60a5fa", bg: "rgba(59,130,246,0.12)", border: "rgba(96,165,250,0.38)" };
  }
}

function getTonePalette(step: FlowStep | undefined, mode: Mode) {
  if (step?.tone === "bad") {
    return {
      stroke: "#fb7185",
      glow: "rgba(244,63,94,0.45)",
      pillBg: "rgba(244,63,94,0.18)",
      pillBorder: "rgba(251,113,133,0.5)",
      pillText: "#fda4af",
      badgeLabel: "EXPLOIT"
    };
  }
  if (step?.tone === "good") {
    return {
      stroke: "#34d399",
      glow: "rgba(16,185,129,0.45)",
      pillBg: "rgba(16,185,129,0.18)",
      pillBorder: "rgba(52,211,153,0.5)",
      pillText: "#6ee7b7",
      badgeLabel: "DEFENDED"
    };
  }
  if (mode === "attack") {
    return {
      stroke: "#fbbf24",
      glow: "rgba(245,158,11,0.35)",
      pillBg: "rgba(245,158,11,0.16)",
      pillBorder: "rgba(251,191,36,0.45)",
      pillText: "#fde68a",
      badgeLabel: "PROBE"
    };
  }
  return {
    stroke: "#60a5fa",
    glow: "rgba(59,130,246,0.4)",
    pillBg: "rgba(59,130,246,0.18)",
    pillBorder: "rgba(96,165,250,0.5)",
    pillText: "#93c5fd",
    badgeLabel: "VERIFIED"
  };
}

export function AttackDiagram({ actors, attackFlow, fixedFlow, title, labels }: Props) {
  const L = {
    first: "The attack",
    second: "With the fix",
    firstHint: "Press Play or click any step below to trace how the exploit moves across components.",
    secondHint: "Switch through each step to see how the security control intercepts and neutralizes it.",
    cta: "Watch how the fix blocks it",
    ...labels
  };

  const [mode, setMode] = useState<Mode>("attack");
  const [step, setStep] = useState(1); // Start at step 1 so diagram is immediately alive and informative
  const [playing, setPlaying] = useState(false);

  const flow = mode === "attack" ? attackFlow : fixedFlow;
  const total = flow.length;
  const done = step >= total;
  const isPlaying = playing && !done;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => setStep((s) => Math.min(total, s + 1)), STEP_MS);
    return () => clearTimeout(t);
  }, [isPlaying, step, total]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setStep(1);
    setPlaying(true);
  };

  const current = step > 0 ? flow[step - 1] : undefined;
  const palette = getTonePalette(current, mode);

  const actorById = useMemo(() => {
    const map = new Map<string, Actor>();
    actors.forEach((a) => map.set(a.id, a));
    return map;
  }, [actors]);

  // Compute node X centers in a normalized 1000-unit wide SVG coordinate space
  const nodePositions = useMemo(() => {
    const count = actors.length;
    const margin = count <= 3 ? 160 : 115;
    const span = 1000 - margin * 2;
    return actors.map((a, idx) => ({
      ...a,
      x: count === 1 ? 500 : margin + (span * idx) / (count - 1),
      y: 126
    }));
  }, [actors]);

  const posOf = (id: string) =>
    nodePositions.find((n) => n.id === id) ?? nodePositions[0];

  const isSelfLoop = current ? current.from === current.to : false;
  const fromPos = current ? posOf(current.from) : null;
  const toPos = current ? posOf(current.to) : null;

  // Build smooth curved Bezier arc for active step
  const activeArc = useMemo(() => {
    if (!current || !fromPos || !toPos) return null;
    if (isSelfLoop) {
      const x = fromPos.x;
      const y = 76;
      return {
        path: `M ${x - 28} ${y} C ${x - 62} ${y - 60}, ${x + 62} ${y - 60}, ${x + 28} ${y}`,
        labelX: x,
        labelY: 22
      };
    }
    const leftToRight = toPos.x >= fromPos.x;
    const dx = Math.abs(toPos.x - fromPos.x);
    const arcLift = Math.min(82, 34 + dx * 0.085);
    const startY = leftToRight ? 76 : 176;
    const ctrlY = leftToRight ? startY - arcLift : startY + arcLift;
    const startX = fromPos.x + (leftToRight ? 18 : -18);
    const endX = toPos.x + (leftToRight ? -18 : 18);
    const midX = (startX + endX) / 2;
    const labelY = leftToRight ? Math.max(20, ctrlY + 10) : Math.min(234, ctrlY - 6);
    return {
      path: `M ${startX} ${startY} Q ${midX} ${ctrlY} ${endX} ${startY}`,
      labelX: midX,
      labelY
    };
  }, [current, fromPos, toPos, isSelfLoop]);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-[var(--shadow-sm)]">
      {/* Top Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)]">
        <div
          className="inline-flex rounded-xl border border-[var(--border)] p-1 bg-[var(--surface-subtle)]"
          role="tablist"
          aria-label={`${title} scenario mode`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "attack"}
            onClick={() => switchMode("attack")}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              mode === "attack"
                ? "bg-[var(--danger)] text-white shadow-xs"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> {L.first}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "fixed"}
            onClick={() => switchMode("fixed")}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              mode === "fixed"
                ? "bg-[var(--success)] text-white shadow-xs"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> {L.second}
          </button>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(1, s - 1));
            }}
            disabled={step <= 1}
            aria-label="Previous step"
            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] disabled:opacity-35 hover:border-[var(--border-strong)] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (done) {
                setStep(1);
                setPlaying(true);
              } else {
                setPlaying(!isPlaying);
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
          >
            {done ? (
              <RotateCcw className="w-3.5 h-3.5" />
            ) : isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            {done ? "Replay" : isPlaying ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(total, s + 1));
            }}
            disabled={done}
            aria-label="Next step"
            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] disabled:opacity-35 hover:border-[var(--border-strong)] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="ml-1.5 text-xs font-mono font-semibold text-[var(--fg-muted)] tabular-nums">
            {step}/{total}
          </span>
        </div>
      </div>

      {/* Architectural Telemetry Stage (Rich Dark Blueprint Canvas) */}
      <div
        className="relative px-4 sm:px-6 py-5 overflow-x-auto"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(59,130,246,0.12), transparent 70%), #090d16"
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

        {/* SVG + Node Overlay Stage */}
        <div className="relative min-w-[540px] max-w-[820px] mx-auto">
          <svg
            viewBox="0 0 1000 252"
            className="w-full h-auto block"
            role="img"
            aria-label={`${title}: ${mode === "attack" ? "attack" : "fixed"} architecture flow`}
          >
            <defs>
              <filter id={`glow-${title.replace(/\W+/g, "")}`} x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <marker
                id={`arc-arrow-${mode}-${step}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M0,1 L9,5 L0,9 z" fill={palette.stroke} />
              </marker>
            </defs>

            {/* Subtle horizontal backbone bus connecting nodes */}
            {nodePositions.length > 1 && (
              <line
                x1={nodePositions[0].x}
                y1={126}
                x2={nodePositions[nodePositions.length - 1].x}
                y2={126}
                stroke="rgba(148,163,184,0.16)"
                strokeWidth="2"
                strokeDasharray="4 6"
              />
            )}

            {/* Historical faded arcs for earlier steps */}
            {flow.slice(0, Math.max(0, step - 1)).map((s, idx) => {
              const a = posOf(s.from);
              const b = posOf(s.to);
              if (s.from === s.to) {
                const x = a.x;
                return (
                  <path
                    key={`hist-${idx}`}
                    d={`M ${x - 24} 76 C ${x - 52} 26, ${x + 52} 26, ${x + 24} 76`}
                    fill="none"
                    stroke="rgba(148,163,184,0.22)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                );
              }
              const ltr = b.x >= a.x;
              const dx = Math.abs(b.x - a.x);
              const lift = Math.min(76, 30 + dx * 0.08);
              const sy = ltr ? 76 : 176;
              const cy = ltr ? sy - lift : sy + lift;
              const sx = a.x + (ltr ? 16 : -16);
              const ex = b.x + (ltr ? -16 : 16);
              return (
                <path
                  key={`hist-${idx}`}
                  d={`M ${sx} ${sy} Q ${(sx + ex) / 2} ${cy} ${ex} ${sy}`}
                  fill="none"
                  stroke="rgba(148,163,184,0.22)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Active Signal Arc + Animated Energy Packet */}
            {activeArc && (
              <g key={`active-${mode}-${step}`}>
                {/* Soft under-glow */}
                <path
                  d={activeArc.path}
                  fill="none"
                  stroke={palette.glow}
                  strokeWidth="7"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                {/* Crisp animated signal path */}
                <path
                  id={`sig-path-${mode}-${step}`}
                  d={activeArc.path}
                  fill="none"
                  stroke={palette.stroke}
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  markerEnd={`url(#arc-arrow-${mode}-${step})`}
                  style={
                    {
                      strokeDasharray: 1200,
                      strokeDashoffset: 1200,
                      animation: "owasp-draw 0.7s cubic-bezier(0.22,1,0.36,1) forwards"
                    } as React.CSSProperties
                  }
                />
                {/* Traveling glowing packet along exact Bezier path */}
                <circle r="5.5" fill="#ffffff" stroke={palette.stroke} strokeWidth="2.5" className="owasp-packet">
                  <animateMotion dur="1.15s" repeatCount="indefinite" path={activeArc.path} />
                </circle>

                {/* Inline Signal Pill on Arc */}
                <g transform={`translate(${activeArc.labelX}, ${activeArc.labelY})`}>
                  <rect
                    x="-54"
                    y="-12"
                    width="108"
                    height="24"
                    rx="12"
                    fill="#0d1322"
                    stroke={palette.pillBorder}
                    strokeWidth="1.25"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    letterSpacing="0.08em"
                    fill={palette.pillText}
                    fontFamily="var(--font-mono)"
                  >
                    #{step} · {palette.badgeLabel}
                  </text>
                </g>
              </g>
            )}

            {/* Component Nodes */}
            {nodePositions.map((node) => {
              const meta = getActorMeta(node.id);
              const isSource = current?.from === node.id;
              const isTarget = current?.to === node.id;
              const isActive = isSource || isTarget;
              const isDangerHit = isTarget && current?.tone === "bad";
              const isGoodHit = isTarget && current?.tone === "good";
              const ringColor = isDangerHit
                ? "#fb7185"
                : isGoodHit
                  ? "#34d399"
                  : isActive
                    ? palette.stroke
                    : meta.border;

              return (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                  {/* Active Halo */}
                  {isActive && (
                    <rect
                      x="-82"
                      y="-46"
                      width="164"
                      height="92"
                      rx="18"
                      fill="none"
                      stroke={ringColor}
                      strokeWidth="2"
                      opacity="0.5"
                      className="tm-pulse"
                    />
                  )}

                  {/* Node Surface Card */}
                  <rect
                    x="-76"
                    y="-40"
                    width="152"
                    height="80"
                    rx="14"
                    fill={isActive ? "#131b2e" : "#0e1422"}
                    stroke={isActive ? ringColor : "rgba(148,163,184,0.22)"}
                    strokeWidth={isActive ? "2" : "1.25"}
                  />

                  {/* Top Accent Indicator Bar */}
                  <rect
                    x="-28"
                    y="-40"
                    width="56"
                    height="3"
                    rx="1.5"
                    fill={isActive ? ringColor : meta.accent}
                    opacity={isActive ? "1" : "0.55"}
                  />

                  {/* Role Eyebrow */}
                  <text
                    x="0"
                    y="-16"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    letterSpacing="0.09em"
                    fill={isActive ? ringColor : "rgba(148,163,184,0.72)"}
                    fontFamily="var(--font-mono)"
                  >
                    {meta.role}
                  </text>

                  {/* Node Label */}
                  <text
                    x="0"
                    y="9"
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="600"
                    fill="#f8fafc"
                  >
                    {node.label}
                  </text>

                  {/* Live State Tag */}
                  <text
                    x="0"
                    y="28"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                    fill={
                      isDangerHit
                        ? "#fda4af"
                        : isGoodHit
                          ? "#6ee7b7"
                          : isSource && isTarget
                            ? "#93c5fd"
                            : isSource
                              ? "#cbd5e1"
                              : isTarget
                                ? "#f8fafc"
                                : "rgba(148,163,184,0.45)"
                    }
                  >
                    {isDangerHit
                      ? "COMPROMISED"
                      : isGoodHit
                        ? "MITIGATED"
                        : isSource && isTarget
                          ? "INTERNAL CHECK"
                          : isSource
                            ? "SENDING →"
                            : isTarget
                              ? "← RECEIVING"
                              : "IDLE"}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Compact Component Legend Pills */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {actors.map((a) => {
              const meta = getActorMeta(a.id);
              const Icon = meta.icon;
              const isActive = current?.from === a.id || current?.to === a.id;
              return (
                <span
                  key={a.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all"
                  style={{
                    backgroundColor: isActive ? meta.bg : "rgba(15,23,42,0.55)",
                    borderColor: isActive ? meta.border : "rgba(148,163,184,0.16)",
                    color: isActive ? "#f8fafc" : "#94a3b8"
                  }}
                >
                  <Icon className="w-3 h-3" style={{ color: meta.accent }} />
                  {a.label}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Synchronized Step Spotlight + Interactive Trace Rail */}
      <div className="p-4 sm:p-5 bg-[var(--surface)] space-y-4">
        {/* Active Step Spotlight Banner */}
        {current && (
          <div
            aria-live="polite"
            className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors"
            style={{
              borderColor:
                current.tone === "bad"
                  ? "var(--danger-border)"
                  : current.tone === "good"
                    ? "var(--success-border)"
                    : "var(--accent-border)",
              backgroundColor:
                current.tone === "bad"
                  ? "var(--danger-soft)"
                  : current.tone === "good"
                    ? "var(--success-soft)"
                    : "var(--accent-soft)"
            }}
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-semibold">
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--fg)]">
                  Step {step}/{total}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--fg-secondary)]">
                  {actorById.get(current.from)?.label}
                  <ArrowRight className="w-3 h-3" />
                  {actorById.get(current.to)?.label}
                </span>
              </div>
              <p className="text-sm font-medium text-[var(--fg)] leading-relaxed">{current.text}</p>
            </div>

            {done && mode === "attack" && (
              <button
                type="button"
                onClick={() => switchMode("fixed")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-[var(--success)] text-white hover:opacity-95 shrink-0 cursor-pointer self-start"
              >
                <ShieldCheck className="w-4 h-4" /> {L.cta}
              </button>
            )}
          </div>
        )}

        {/* Clickable Trace Steps Grid */}
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {flow.map((s, idx) => {
            const active = idx === step - 1;
            const visited = idx < step - 1;
            const fromLabel = actorById.get(s.from)?.label ?? s.from;
            const toLabel = actorById.get(s.to)?.label ?? s.to;
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStep(idx + 1);
                  }}
                  className={`w-full h-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                    active
                      ? "bg-[var(--surface-subtle)] border-[var(--accent)] shadow-[var(--shadow-xs)]"
                      : visited
                        ? "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]"
                        : "bg-[var(--surface)] border-[var(--border)] opacity-70 hover:opacity-100"
                  }`}
                >
                  <span
                    className={`w-5.5 h-5.5 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      s.tone === "bad"
                        ? "bg-[var(--danger-soft)] text-[var(--danger)]"
                        : s.tone === "good"
                          ? "bg-[var(--success-soft)] text-[var(--success)]"
                          : active
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--surface-subtle)] text-[var(--fg-muted)]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1 text-[10.5px] font-mono text-[var(--fg-muted)]">
                      <span className="truncate">{fromLabel}</span>
                      <ArrowRight className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{toLabel}</span>
                      {s.tone === "bad" && (
                        <AlertTriangle className="w-3 h-3 text-[var(--danger)] ml-auto shrink-0" />
                      )}
                      {s.tone === "good" && (
                        <ShieldCheck className="w-3 h-3 text-[var(--success)] ml-auto shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--fg)] leading-snug">{s.text}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
