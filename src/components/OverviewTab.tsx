"use client";

import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  FlaskConical,
  Layers,
  ShieldCheck,
  Target
} from "lucide-react";
import type { TabId } from "@/types/hub";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

interface OverviewTabProps {
  hub: HubHook;
  onNavigate: (tab: TabId) => void;
}

export function OverviewTab({ hub, onNavigate }: OverviewTabProps) {
  const { state, metrics, setWeeklyHours } = hub;

  return (
    <div className="space-y-6">
      {/* Executive Readiness Banner */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">
              Senior SWE &rarr; Senior AI Security Engineer
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              Your Job-Ready Execution Command Center
            </h2>
            <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
              Tailored for experienced software developers working with{" "}
              <span className="text-[var(--fg)] font-medium">
                Python, JavaScript/React/Vue/Next.js, AWS, and LLMs
              </span>
              . Build web-security foundations in your own apps, then complete the AI-security weeks, pass all 5 hands-on labs, and ship{" "}
              <span className="text-[var(--fg)] font-medium">AgentGuard</span> to qualify directly
              for Senior AI Security Engineer roles without resetting to entry-level IT.
            </p>
          </div>

          {/* Readiness Gauge */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={163.36}
                  strokeDashoffset={163.36 - (163.36 * metrics.overallReadiness) / 100}
                />
              </svg>
              <span className="absolute text-sm font-semibold tabular-nums">
                {metrics.overallReadiness}%
              </span>
            </div>
            <div>
              <div className="text-xs text-[var(--fg-muted)]">Overall Job Readiness</div>
              <div className="text-sm font-semibold mt-0.5">
                {metrics.overallReadiness >= 80
                  ? "Interview Ready"
                  : metrics.overallReadiness >= 45
                    ? "Building Momentum"
                    : "Foundation Phase"}
              </div>
              <div className="text-xs text-[var(--fg-muted)] tabular-nums mt-0.5">
                {metrics.doneHours.toFixed(1).replace(/\.0$/, "")}h / {metrics.totalHours}h logged
              </div>
            </div>
          </div>
        </div>

        {/* 4 Pillar Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className="text-left p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
              <span>26-Week Roadmap</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            </div>
            <div className="mt-1.5 text-lg font-semibold tabular-nums">
              {metrics.doneTasks} / {metrics.totalTasks}
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${metrics.taskPct}%` }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("labs")}
            className="text-left p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
              <span>Interactive Labs</span>
              <FlaskConical className="w-3.5 h-3.5 text-[var(--accent)]" />
            </div>
            <div className="mt-1.5 text-lg font-semibold tabular-nums">
              {metrics.doneLabs} / {metrics.totalLabs}
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--success)] transition-all"
                style={{ width: `${metrics.labPct}%` }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("project")}
            className="text-left p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
              <span>AgentGuard Build</span>
              <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
            </div>
            <div className="mt-1.5 text-lg font-semibold tabular-nums">
              {metrics.doneProject} / {metrics.totalProject}
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--warning)] transition-all"
                style={{ width: `${metrics.projectPct}%` }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("courses")}
            className="text-left p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
              <span>Courses &amp; Labs</span>
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
            </div>
            <div className="mt-1.5 text-lg font-semibold tabular-nums">
              {metrics.doneCourses} / {metrics.totalCourses}
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${metrics.coursePct}%` }}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Actionable Next Steps + Weekly Pace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-base font-semibold">Recommended Next Moves</h3>
          </div>

          <div className="space-y-3">
            {metrics.nextTask ? (
              <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-medium text-[var(--accent)]">
                    Next Roadmap Task &middot; {metrics.nextTask.tag} &middot; {metrics.nextTask.hours}h
                  </div>
                  <div className="text-sm font-semibold">{metrics.nextTask.title}</div>
                  <p className="text-xs text-[var(--fg-muted)]">{metrics.nextTask.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("roadmap")}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-95 shrink-0 cursor-pointer"
                >
                  Open Roadmap <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[var(--success-soft)] border border-[var(--border)] text-sm font-medium text-[var(--success)]">
                All 30 roadmap tasks completed! Focus on interviews and applications.
              </div>
            )}

            {metrics.nextLab ? (
              <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-medium text-[var(--fg-muted)]">
                    Next Hands-On Security Lab &middot; {metrics.nextLab.number}
                  </div>
                  <div className="text-sm font-semibold">{metrics.nextLab.title}</div>
                  <p className="text-xs text-[var(--fg-muted)]">{metrics.nextLab.owaspRef}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("labs")}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] shrink-0 cursor-pointer"
                >
                  Launch Lab <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[var(--success-soft)] border border-[var(--border)] text-sm font-medium text-[var(--success)]">
                All 5 hands-on security labs passed!
              </div>
            )}
          </div>
        </div>

        {/* Pace Calculator */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-base font-semibold">Study Pace &amp; Job-Ready Forecast</h3>
            </div>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              Adjust your realistic weekly hours alongside your current work schedule. Total curriculum
              effort is <span className="font-medium text-[var(--fg)]">{metrics.totalHours} hours</span>{" "}
              ({metrics.remainingHours.toFixed(1).replace(/\.0$/, "")}h remaining).
            </p>
            <div className="pt-1 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--fg-muted)]">Weekly commitment</span>
                <span className="font-mono font-semibold tabular-nums">{state.weeklyHours} hrs / week</span>
              </div>
              <input
                type="range"
                min={6}
                max={25}
                step={1}
                value={state.weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-[var(--fg-muted)]">
                <span>6h (steady)</span>
                <span>12h (balanced)</span>
                <span>25h (sprint)</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--border)] flex items-center justify-between">
            <div>
              <div className="text-xs text-[var(--accent-strong)] font-medium">Estimated Time to Ready</div>
              <div className="text-lg font-semibold tabular-nums text-[var(--fg)]">
                ~{metrics.weeksToReady} {metrics.weeksToReady === 1 ? "week" : "weeks"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("jobs")}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-[var(--accent)]" />
              Job Pipeline
            </button>
          </div>
        </div>
      </div>

      {/* Why This Works in Late-2026 Canada */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
          <h3 className="text-base font-semibold">Why This Exact Playbook Lands Senior Interviews</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs leading-relaxed">
          <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-1">
            <div className="font-semibold text-[var(--fg)]">1. Built for the 2026 Agentic Shift</div>
            <p className="text-[var(--fg-muted)]">
              After late-2026 AI-assisted breaches across Bell Canada, Interac, and Global Affairs Canada,
              banks and tech firms urgently need engineers who can secure APIs, pre-prod portals, and AI agents at machine speed.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-1">
            <div className="font-semibold text-[var(--fg)]">2. Bypasses the Flooded Junior Funnel</div>
            <p className="text-[var(--fg-muted)]">
              Entry-level SOC analyst postings are shrinking as AI automates Tier-1 triage. Your senior
              SWE + Python + Next.js + AWS + LLM background places you straight into engineering-heavy AI Security tracks.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-1">
            <div className="font-semibold text-[var(--fg)]">3. Proof Over Certificates ($0 Start)</div>
            <p className="text-[var(--fg-muted)]">
              Completing free labs + shipping AgentGuard with a Threat Model and before/after Promptfoo metrics
              beats passive video certs. Add AWS Security Specialty (~$300) only if bank HR screens require a badge.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
