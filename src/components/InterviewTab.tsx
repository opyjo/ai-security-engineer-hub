"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Timer
} from "lucide-react";
import { INTERVIEW_DRILLS, RESUME_REFRAMES, SKILL_DOMAINS } from "@/data/career";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

export function InterviewTab({ hub }: { hub: HubHook }) {
  const { state, metrics, setSkillRating, setInterviewNote } = hub;
  const [openRubrics, setOpenRubrics] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const lowTime = secondsLeft > 0 && secondsLeft <= 120;

  const priorityGaps = SKILL_DOMAINS.map((s) => {
    const val = state.skills[s.id] ?? s.defaultVal;
    return { ...s, val, gap: Math.max(0, s.target - val) };
  })
    .filter((s) => s.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  return (
    <div className="space-y-8">
      {/* Section 1: Competency Matrix */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              Self-Calibration &amp; Gap Analysis
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              Senior AI Security Competency Matrix
            </h2>
            <p className="text-sm text-[var(--fg-muted)] max-w-2xl">
              Pre-calibrated for a Senior SWE (Python, Next.js, AWS, LLMs). Click any level block (1–5) to update your standing against the dashed target bar.
            </p>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] shrink-0">
            <Award className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--accent-strong)]">
                Hiring Bar Alignment
              </div>
              <div className="text-xl font-semibold font-mono tabular-nums text-[var(--fg)]">
                {metrics.skillPct}%
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SKILL_DOMAINS.map((s) => {
            const val = state.skills[s.id] ?? s.defaultVal;
            const gap = Math.max(0, s.target - val);
            const statusPill =
              gap === 0
                ? {
                    text: "Meets Bar",
                    cls: "bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]"
                  }
                : gap === 1
                  ? {
                      text: "1 Level Gap",
                      cls: "bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning-border)]"
                    }
                  : {
                      text: `${gap} Levels Gap`,
                      cls: "bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-border)]"
                    };

            return (
              <div
                key={s.id}
                className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                      {s.area}
                    </div>
                    <div className="text-sm font-semibold text-[var(--fg)] mt-0.5">{s.name}</div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${statusPill.cls}`}
                  >
                    {statusPill.text}
                  </span>
                </div>

                {/* 5-Segment Interactive Bar */}
                <div className="space-y-1.5">
                  <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={`Skill level for ${s.name}`}>
                    {[1, 2, 3, 4, 5].map((lvl) => {
                      const filled = lvl <= val;
                      const isTarget = lvl === s.target;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSkillRating(s.id, lvl)}
                          title={`Set ${s.name} to ${lvl}/5${isTarget ? " (Senior target bar)" : ""}`}
                          className={`relative h-8 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer ${
                            filled
                              ? gap === 0
                                ? "bg-[var(--success)] border-[var(--success)] text-white"
                                : "bg-[var(--accent)] border-[var(--accent)] text-white"
                              : "bg-[var(--surface)] border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--border-strong)]"
                          } ${isTarget && !filled ? "border-dashed border-[var(--accent)]" : ""}`}
                        >
                          {lvl}
                          {isTarget && (
                            <span
                              aria-hidden
                              className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[var(--warning)] ring-2 ring-[var(--surface-subtle)]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--fg-muted)] font-mono">
                    <span>Current: {val}/5</span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[var(--warning)]" />
                      Senior Bar: {s.target}/5
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{s.howToClose}</p>
              </div>
            );
          })}
        </div>

        {/* Priority Gaps Banner */}
        <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)]">
          {priorityGaps.length === 0 ? (
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--success)]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              All 8 Senior AI Security domains meet the hiring bar. Prioritize mock system-design interviews and active applications!
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                Top Priority Gaps to Close Next
              </div>
              <div className="flex flex-wrap gap-2">
                {priorityGaps.slice(0, 3).map((g) => (
                  <span
                    key={g.id}
                    className="text-xs px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]"
                  >
                    <strong className="text-[var(--fg)]">{g.name}</strong>{" "}
                    <span className="font-mono text-[var(--danger)] ml-1">
                      {g.val}&rarr;{g.target}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Timed System-Design Interview Simulator */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              Timed Architecture Practice
            </div>
            <h2 className="text-xl font-semibold tracking-tight">
              Senior AI Security System-Design Simulator
            </h2>
            <p className="text-sm text-[var(--fg-muted)]">
              Run the 15-minute clock, draft trust boundaries &amp; deterministic controls in the scratchpad, then compare against the Staff rubric.
            </p>
          </div>

          <div
            className={`flex items-center gap-2.5 p-2.5 rounded-xl border shrink-0 transition-colors ${
              lowTime
                ? "bg-[var(--danger-soft)] border-[var(--danger-border)]"
                : timerRunning
                  ? "bg-[var(--accent-soft)] border-[var(--accent-border)]"
                  : "bg-[var(--surface-subtle)] border-[var(--border)]"
            }`}
          >
            <Timer
              className={`w-4 h-4 ml-1 ${lowTime ? "text-[var(--danger)]" : "text-[var(--accent)]"}`}
            />
            <span
              className={`font-mono text-base font-bold tabular-nums px-1 ${
                lowTime ? "text-[var(--danger)]" : "text-[var(--fg)]"
              }`}
            >
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {timerRunning ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(15 * 60);
              }}
              aria-label="Reset 15 minute timer"
              title="Reset to 15:00"
              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {INTERVIEW_DRILLS.map((drill, idx) => {
            const isOpen = !!openRubrics[drill.id];
            const noteVal = state.interviewNotes[drill.id] ?? "";
            return (
              <article
                key={drill.id}
                className="p-5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--fg)]">
                      Q{idx + 1}
                    </span>
                    <span className="font-medium text-[var(--fg-muted)]">{drill.category}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold border ${
                        drill.difficulty === "Staff"
                          ? "bg-[var(--indigo-soft)] text-[var(--indigo)] border-[var(--indigo)]/25"
                          : "bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)]"
                      }`}
                    >
                      {drill.difficulty}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setOpenRubrics((prev) => ({ ...prev, [drill.id]: !prev[drill.id] }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isOpen ? "Hide Rubric" : "Reveal Rubric"}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold tracking-tight leading-snug text-[var(--fg)]">
                    {drill.question}
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)]">
                    <span className="font-semibold text-[var(--fg-secondary)]">Prompt Hint:</span>{" "}
                    {drill.contextHint}
                  </p>
                </div>

                <div className="space-y-1">
                  <textarea
                    rows={3}
                    value={noteVal}
                    onChange={(e) => setInterviewNote(drill.id, e.target.value)}
                    placeholder="Outline your trust boundaries, deterministic controls, AWS services, and architectural tradeoffs..."
                    className="w-full text-sm p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
                  />
                  {noteVal.trim().length > 0 && (
                    <div className="text-[11px] text-[var(--fg-muted)] text-right">
                      Notes auto-saved locally
                    </div>
                  )}
                </div>

                {isOpen && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 owasp-step-in">
                    <div className="md:col-span-8 p-4 rounded-xl bg-[var(--surface)] border border-[var(--success-border)] space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--success)]">
                        <CheckCircle2 className="w-4 h-4" />
                        Strong Senior / Staff Answer Signals
                      </div>
                      <ul className="space-y-2 text-xs sm:text-[13px] text-[var(--fg-secondary)] leading-relaxed">
                        {drill.rubric.map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[var(--success)] font-bold">&bull;</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="md:col-span-4 p-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--danger)]">
                        <AlertTriangle className="w-4 h-4" />
                        Red Flags to Avoid
                      </div>
                      <ul className="space-y-2 text-xs sm:text-[13px] text-[var(--fg-secondary)] leading-relaxed">
                        {drill.antiPatterns.map((a, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[var(--danger)] font-bold">&times;</span>
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Resume Reframing Playbook */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
            <FileText className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Senior SWE &rarr; AI Security Resume Reframing
            </h2>
            <p className="text-sm text-[var(--fg-muted)] mt-0.5">
              Translate existing Python, Next.js, AWS, and LLM production depth into security engineering impact.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RESUME_REFRAMES.map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] overflow-hidden flex flex-col"
            >
              <div className="p-4 border-b border-[var(--border)] border-l-[3px] border-l-[var(--danger)] space-y-1">
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[var(--danger)]">
                  Before (Generic SWE)
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--fg-muted)] leading-relaxed">
                  &ldquo;{item.before}&rdquo;
                </p>
              </div>
              <div className="p-4 border-l-[3px] border-l-[var(--success)] bg-[var(--surface)] flex-1 space-y-1">
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[var(--success)]">
                  After (Senior AI Security)
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--fg)] font-medium leading-relaxed">
                  &ldquo;{item.after}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
