"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck
} from "lucide-react";
import type { Actor, FlowStep } from "@/data/owasp";

const COL_W = 128;
const PAD_X = 20;
const HEAD_H = 44;
const TOP = 70;
const ROW_H = 56;
const STEP_MS = 2200;

interface Props {
  actors: Actor[];
  attackFlow: FlowStep[];
  fixedFlow: FlowStep[];
  title: string;
  labels?: { first: string; second: string; firstHint?: string; secondHint?: string; cta?: string };
}

type Mode = "attack" | "fixed";

function toneColor(step: FlowStep | undefined, mode: Mode) {
  if (step?.tone === "bad") return "var(--danger)";
  if (step?.tone === "good") return "var(--success)";
  return mode === "attack" ? "var(--warning)" : "var(--accent)";
}

export function AttackDiagram({ actors, attackFlow, fixedFlow, title, labels }: Props) {
  const L = {
    first: "The attack",
    second: "With the fix",
    firstHint: "Watch how the attack works, one step at a time.",
    secondHint: "Now watch the same attempt against the fixed app.",
    cta: "Now see how the fix stops it",
    ...labels
  };
  const labelSize = actors.length >= 4 ? 14 : 13;
  const [mode, setMode] = useState<Mode>("attack");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const flow = mode === "attack" ? attackFlow : fixedFlow;
  const total = flow.length;
  const done = step >= total;
  const isPlaying = playing && !done;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(
      () => setStep((s) => Math.min(total, s + 1)),
      step === 0 ? 300 : STEP_MS
    );
    return () => clearTimeout(t);
  }, [isPlaying, step, total]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setStep(0);
    setPlaying(true);
  };

  const width = actors.length * COL_W + PAD_X * 2;
  const height = TOP + total * ROW_H + 20;
  const xOf = (id: string) => {
    const i = actors.findIndex((a) => a.id === id);
    return PAD_X + i * COL_W + COL_W / 2;
  };

  const current = step > 0 ? flow[step - 1] : undefined;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] overflow-hidden">
      {/* Mode Switch Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)]">
        <div
          className="inline-flex rounded-xl border border-[var(--border)] p-1 bg-[var(--surface-subtle)]"
          role="tablist"
          aria-label={`${title} diagram mode`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "attack"}
            onClick={() => switchMode("attack")}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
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
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              mode === "fixed"
                ? "bg-[var(--success)] text-white shadow-xs"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> {L.second}
          </button>
        </div>
        <span className="text-xs font-mono font-semibold text-[var(--fg-muted)] tabular-nums">
          Step {step}/{total}
        </span>
      </div>

      {/* Sequence Diagram Canvas */}
      <div className="px-3 pt-4 pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-w-[640px] mx-auto block"
          role="img"
          aria-label={`${title}: ${mode === "attack" ? "attack" : "fixed"} sequence diagram`}
        >
          <defs>
            {["danger", "success", "warning", "accent", "muted"].map((c) => (
              <marker
                key={c}
                id={`arrow-${c}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path
                  d="M0,0 L10,5 L0,10 z"
                  fill={c === "muted" ? "var(--border-strong)" : `var(--${c})`}
                />
              </marker>
            ))}
          </defs>

          {/* Actors and Lifelines */}
          {actors.map((a) => {
            const x = xOf(a.id);
            const evil = a.id === "attacker";
            return (
              <g key={a.id}>
                <line
                  x1={x}
                  y1={HEAD_H + 8}
                  x2={x}
                  y2={height - 6}
                  stroke="var(--border-strong)"
                  strokeDasharray="4 5"
                />
                <rect
                  x={x - 58}
                  y={8}
                  width={116}
                  height={HEAD_H - 8}
                  rx={10}
                  fill={evil ? "var(--danger-soft)" : "var(--surface)"}
                  stroke={evil ? "var(--danger)" : "var(--border-strong)"}
                  strokeWidth="1.25"
                />
                <text
                  x={x}
                  y={8 + (HEAD_H - 8) / 2 + 5}
                  textAnchor="middle"
                  fontSize={labelSize}
                  fontWeight="600"
                  fill={evil ? "var(--danger)" : "var(--fg)"}
                >
                  {a.label}
                </text>
              </g>
            );
          })}

          {/* Messages */}
          {flow.slice(0, step).map((s, i) => {
            const y = TOP + i * ROW_H + 18;
            const x1 = xOf(s.from);
            const x2 = xOf(s.to);
            const isCurrent = i === step - 1;
            const color = isCurrent ? toneColor(s, mode) : "var(--border-strong)";
            const markerName = isCurrent
              ? s.tone === "bad"
                ? "danger"
                : s.tone === "good"
                  ? "success"
                  : mode === "attack"
                    ? "warning"
                    : "accent"
              : "muted";
            const self = s.from === s.to;
            const path = self
              ? `M ${x1} ${y - 10} h 38 v 22 h -36`
              : `M ${x1} ${y} L ${x2 + (x2 > x1 ? -6 : 6)} ${y}`;
            const len = self ? 100 : Math.abs(x2 - x1);
            const badgeX = self ? x1 + 52 : (x1 + x2) / 2;
            const badgeY = self ? y + 1 : y - 14;
            return (
              <g key={`${mode}-${i}`} className="owasp-step-in">
                <path
                  d={path}
                  fill="none"
                  stroke={color}
                  strokeWidth={isCurrent ? 2.75 : 1.75}
                  markerEnd={`url(#arrow-${markerName})`}
                  style={
                    isCurrent
                      ? ({
                          strokeDasharray: len + 20,
                          strokeDashoffset: len + 20,
                          animation: "owasp-draw 0.65s ease-out forwards"
                        } as React.CSSProperties)
                      : undefined
                  }
                />
                {isCurrent && !self && (
                  <circle r="5.5" fill={color} className="owasp-packet">
                    <animate attributeName="cx" from={x1} to={x2} dur="0.85s" fill="freeze" />
                    <animate attributeName="cy" from={y} to={y} dur="0.85s" fill="freeze" />
                  </circle>
                )}
                <circle
                  cx={badgeX}
                  cy={badgeY}
                  r="11"
                  fill={isCurrent ? color : "var(--surface)"}
                  stroke={color}
                  strokeWidth="1.5"
                />
                <text
                  x={badgeX}
                  y={badgeY + 4.5}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="700"
                  fill={isCurrent ? "#fff" : "var(--fg-muted)"}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          {step === 0 && (
            <text
              x={width / 2}
              y={TOP + 30}
              textAnchor="middle"
              fontSize="13.5"
              fill="var(--fg-muted)"
            >
              Press Play or Next to step through
            </text>
          )}
        </svg>
      </div>

      {/* Caption & Playback Controls */}
      <div className="px-4 pb-4 space-y-3.5">
        <div
          aria-live="polite"
          className="min-h-[60px] rounded-xl border px-4 py-3 text-sm leading-relaxed transition-colors"
          style={{
            borderColor: current ? toneColor(current, mode) : "var(--border)",
            background:
              current?.tone === "bad"
                ? "var(--danger-soft)"
                : current?.tone === "good"
                  ? "var(--success-soft)"
                  : "var(--surface)"
          }}
        >
          {current ? (
            <>
              <span className="font-mono font-bold text-xs uppercase mr-2 opacity-80">
                Step {step}:
              </span>
              {current.text}
            </>
          ) : (
            <span className="text-[var(--fg-muted)]">
              {mode === "attack" ? L.firstHint : L.secondHint}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            disabled={step === 0}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] disabled:opacity-40 hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          <button
            type="button"
            onClick={() => {
              if (done) {
                setStep(0);
                setPlaying(true);
              } else setPlaying(!isPlaying);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shadow-xs cursor-pointer"
          >
            {done ? (
              <RotateCcw className="w-4 h-4" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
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
            className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] disabled:opacity-40 hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {done && mode === "attack" && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => switchMode("fixed")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl border border-[var(--success-border)] text-[var(--success)] bg-[var(--success-soft)] hover:bg-[var(--success)] hover:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" /> {L.cta}
            </button>
          </div>
        )}

        {/* Clickable Steps List */}
        <ol className="space-y-1 pt-1">
          {flow.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep(i + 1);
                }}
                className={`w-full text-left text-xs leading-relaxed px-3 py-2 rounded-lg flex gap-2.5 transition-colors cursor-pointer ${
                  i === step - 1
                    ? "bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--fg)] font-medium shadow-[var(--shadow-xs)]"
                    : i < step
                      ? "text-[var(--fg-secondary)] hover:bg-[var(--surface)]/60"
                      : "text-[var(--fg-muted)] opacity-65 hover:opacity-100"
                }`}
              >
                <span className="font-mono font-semibold tabular-nums shrink-0">{i + 1}.</span>
                <span>{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
