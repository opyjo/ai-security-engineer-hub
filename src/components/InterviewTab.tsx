"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Pause, Play, RotateCcw, Timer } from "lucide-react";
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

  const priorityGaps = SKILL_DOMAINS.map((s) => {
    const val = state.skills[s.id] ?? s.defaultVal;
    return { ...s, val, gap: Math.max(0, s.target - val) };
  })
    .filter((s) => s.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  return (
    <div className="space-y-6">
      {/* Section 1: Skill Gap Self-Assessment */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Senior AI Security Competency Matrix</h2>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              Pre-calibrated for an experienced Python + JS/Next.js + AWS + LLM engineer. Adjust sliders as you finish labs to see your remaining gaps.
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <div className="text-xs text-[var(--fg-muted)]">Hiring Bar Alignment</div>
            <div className="text-xl font-semibold tabular-nums text-[var(--accent)]">
              {metrics.skillPct}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SKILL_DOMAINS.map((s) => {
            const val = state.skills[s.id] ?? s.defaultVal;
            const gap = Math.max(0, s.target - val);
            const badge =
              gap === 0
                ? { text: "Meets Senior Bar", cls: "text-[var(--success)]" }
                : gap === 1
                  ? { text: "Close (1 level)", cls: "text-[var(--warning)]" }
                  : { text: `Focus Gap (${gap} levels)`, cls: "text-[var(--danger)]" };

            return (
              <div
                key={s.id}
                className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-[var(--fg-muted)]">{s.area}</div>
                    <div className="text-sm font-semibold">{s.name}</div>
                  </div>
                  <span className={`text-xs font-medium shrink-0 ${badge.cls}`}>{badge.text}</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={val}
                    onChange={(e) => setSkillRating(s.id, Number(e.target.value))}
                    className="flex-1 accent-[var(--accent)] cursor-pointer"
                  />
                  <span className="text-xs font-mono tabular-nums shrink-0">
                    {val}/5 <span className="text-[var(--fg-muted)]">(bar: {s.target})</span>
                  </span>
                </div>
                <p className="text-xs text-[var(--fg-muted)]">{s.howToClose}</p>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)]">
          {priorityGaps.length === 0 ? (
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--success)]">
              <CheckCircle2 className="w-4 h-4" />
              All 8 Senior AI Security domains meet the hiring bar. Focus on mock interviews and applications!
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Top Priority Gaps to Close Next
              </div>
              <div className="flex flex-wrap gap-2">
                {priorityGaps.slice(0, 3).map((g) => (
                  <span
                    key={g.id}
                    className="text-xs px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)]"
                  >
                    <strong className="text-[var(--fg)]">{g.name}</strong>{" "}
                    <span className="text-[var(--fg-muted)]">
                      ({g.val}/5 &rarr; {g.target}/5)
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Timed System-Design Interview Simulator */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <h2 className="text-lg font-semibold">Senior AI Security System-Design Simulator</h2>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              Start the 15-minute interview clock, write your architecture notes in the scratchpad, then compare against the Staff/Senior rubric.
            </p>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
            <Timer className="w-4 h-4 text-[var(--accent)] ml-1" />
            <span className="font-mono text-sm font-semibold tabular-nums px-1">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-[var(--accent)] text-[var(--accent-fg)] cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {timerRunning ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(15 * 60);
              }}
              aria-label="Reset 15 minute timer"
              className="p-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-3.5">
          {INTERVIEW_DRILLS.map((drill, idx) => {
            const isOpen = !!openRubrics[drill.id];
            return (
              <div
                key={drill.id}
                className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                      Q{idx + 1}
                    </span>
                    <span className="text-[var(--fg-muted)]">{drill.category}</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-strong)] font-medium">
                      {drill.difficulty}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenRubrics((prev) => ({ ...prev, [drill.id]: !prev[drill.id] }))
                    }
                    className="text-xs font-medium px-3 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    {isOpen ? "Hide Rubric" : "Reveal Senior Rubric"}
                  </button>
                </div>

                <div className="text-sm sm:text-base font-medium leading-snug">{drill.question}</div>
                <p className="text-xs text-[var(--fg-muted)]">Hint: {drill.contextHint}</p>

                <textarea
                  rows={3}
                  value={state.interviewNotes[drill.id] ?? ""}
                  onChange={(e) => setInterviewNote(drill.id, e.target.value)}
                  placeholder="Outline your trust boundaries, deterministic controls, AWS services, and tradeoffs..."
                  className="w-full text-xs p-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />

                {isOpen && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
                    <div className="md:col-span-8 p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-1.5">
                      <div className="text-xs font-semibold text-[var(--success)]">
                        Strong Senior / Staff Answer Signals
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed">
                        {drill.rubric.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="md:col-span-4 p-3.5 rounded-lg bg-[var(--danger-soft)] border border-[var(--border)] space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--danger)]">
                        <AlertTriangle className="w-3.5 h-3.5" /> Red Flags to Avoid
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed">
                        {drill.antiPatterns.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: Resume Reframing Playbook */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="text-lg font-semibold">Senior SWE &rarr; AI Security Resume Reframing</h2>
        </div>
        <p className="text-xs text-[var(--fg-muted)]">
          Position your existing years of shipping Python, Next.js, AWS, and LLM software as security engineering depth—never frame yourself as an entry-level switcher.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {RESUME_REFRAMES.map((item, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-2 text-xs leading-relaxed"
            >
              <div className="text-[var(--fg-muted)]">
                <span className="font-semibold text-[var(--danger)]">Before: </span>
                &ldquo;{item.before}&rdquo;
              </div>
              <div className="text-[var(--fg)]">
                <span className="font-semibold text-[var(--success)]">After: </span>
                &ldquo;{item.after}&rdquo;
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
