"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Layers,
  Map,
  ShieldCheck,
  Sparkles,
  Target
} from "lucide-react";
import { LEARN_PAGES } from "@/data/learnPages";
import { getLearnIcon } from "@/components/AppShell";
import type { TabId } from "@/types/hub";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

interface OverviewTabProps {
  hub: HubHook;
  onNavigate: (tab: TabId) => void;
}

const PACE_PRESETS = [
  { label: "Steady", hours: 6 },
  { label: "Balanced", hours: 12 },
  { label: "Sprint", hours: 20 }
];

export function OverviewTab({ hub, onNavigate }: OverviewTabProps) {
  const { state, metrics, setWeeklyHours } = hub;

  const readinessTier =
    metrics.overallReadiness >= 80
      ? { label: "Interview Ready", tone: "text-[var(--success)] bg-[var(--success-soft)] border-[var(--success-border)]" }
      : metrics.overallReadiness >= 45
        ? { label: "Building Momentum", tone: "text-[var(--accent-strong)] bg-[var(--accent-soft)] border-[var(--accent-border)]" }
        : { label: "Foundation Phase", tone: "text-[var(--warning)] bg-[var(--warning-soft)] border-[var(--warning-border)]" };

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (circumference * metrics.overallReadiness) / 100;

  return (
    <div className="space-y-8">
      {/* Executive Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl card-surface">
        <div
          aria-hidden
          className="absolute inset-0 hero-grid-bg opacity-65 pointer-events-none"
        />
        <div
          aria-hidden
          className="absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[var(--accent)]/12 blur-3xl pointer-events-none"
        />

        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-strong)] text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              Senior SWE &rarr; Senior AI Security Engineer &middot; Canada &amp; North America
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[var(--fg)] leading-tight">
                Your Job-Ready Execution Command Center
              </h2>
              <p className="text-sm sm:text-[15px] text-[var(--fg-muted)] leading-relaxed">
                Built for experienced developers shipping{" "}
                <span className="text-[var(--fg)] font-medium">
                  Python, Next.js/JS, AWS, and LLMs
                </span>
                . Master AppSec in your own codebases, clear all 5 hands-on labs, and ship{" "}
                <span className="text-[var(--fg)] font-medium">AgentGuard</span> to step directly
                into Senior AI Security roles without resetting to junior IT.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(metrics.nextTask ? "roadmap" : "interview")}
                className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shadow-sm transition-colors cursor-pointer"
              >
                {metrics.nextTask ? "Continue Roadmap" : "Start Interview Drills"}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("labs")}
                className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--fg)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
              >
                <FlaskConical className="w-4 h-4 text-[var(--accent)]" />
                Launch Security Labs
              </button>
            </div>
          </div>

          {/* Multi-Pillar Readiness Telemetry Console */}
          <div
            className="p-5 rounded-2xl border border-slate-700/60 shadow-[var(--shadow-md)] shrink-0 w-full lg:w-[320px] space-y-4"
            style={{
              background:
                "radial-gradient(circle at 80% 15%, rgba(56,189,248,0.16), transparent 60%), #0b101c"
            }}
          >
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 104 104">
                  <defs>
                    <linearGradient id="readinessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#818cf8" />
                    </linearGradient>
                  </defs>
                  {/* Subtle outer tick ring */}
                  <circle
                    cx="52"
                    cy="52"
                    r="49"
                    fill="none"
                    stroke="rgba(148,163,184,0.2)"
                    strokeWidth="1"
                    strokeDasharray="2 5"
                  />
                  {/* Main track */}
                  <circle
                    cx="52"
                    cy="52"
                    r={radius}
                    fill="none"
                    stroke="rgba(148,163,184,0.16)"
                    strokeWidth="7"
                  />
                  {/* Active progress arc */}
                  <circle
                    cx="52"
                    cy="52"
                    r={radius}
                    fill="none"
                    stroke="url(#readinessGrad)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold font-mono tabular-nums text-white">
                    {metrics.overallReadiness}%
                  </span>
                  <span className="text-[9.5px] uppercase tracking-widest text-slate-400 font-mono">
                    INDEX
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.09em] text-slate-400">
                  Readiness Telemetry
                </div>
                <span
                  className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${readinessTier.tone}`}
                >
                  {readinessTier.label}
                </span>
                <div className="text-xs text-slate-300 font-mono tabular-nums pt-0.5">
                  {metrics.doneHours.toFixed(1).replace(/\.0$/, "")}h / {metrics.totalHours}h logged
                </div>
              </div>
            </div>

            {/* Weighted Signal Bars */}
            <div className="pt-3 border-t border-white/10 grid grid-cols-5 gap-2">
              {[
                { label: "MAP", pct: metrics.taskPct, color: "#38bdf8" },
                { label: "LAB", pct: metrics.labPct, color: "#34d399" },
                { label: "APP", pct: metrics.projectPct, color: "#818cf8" },
                { label: "CRS", pct: metrics.coursePct, color: "#fbbf24" },
                { label: "SKL", pct: metrics.skillPct, color: "#f472b6" }
              ].map((bar) => (
                <div key={bar.label} className="space-y-1 text-center">
                  <div className="h-10 rounded-md bg-white/5 border border-white/8 p-0.5 flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-xs transition-all duration-500"
                      style={{
                        height: `${Math.max(12, bar.pct)}%`,
                        backgroundColor: bar.color,
                        opacity: bar.pct > 0 ? 0.92 : 0.25
                      }}
                    />
                  </div>
                  <div className="text-[9.5px] font-mono text-slate-400">{bar.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Bento KPI Pillars */}
      <section aria-label="Progress pillars" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            id: "roadmap" as TabId,
            label: "26-Week Roadmap",
            value: `${metrics.doneTasks} / ${metrics.totalTasks}`,
            pct: metrics.taskPct,
            sub: `${metrics.remainingHours.toFixed(0)}h remaining`,
            icon: Map,
            iconBg: "bg-[var(--accent-soft)] text-[var(--accent)]",
            barColor: "bg-[var(--accent)]"
          },
          {
            id: "labs" as TabId,
            label: "Interactive Labs",
            value: `${metrics.doneLabs} / ${metrics.totalLabs}`,
            pct: metrics.labPct,
            sub: "Audits & firewall sim",
            icon: FlaskConical,
            iconBg: "bg-[var(--success-soft)] text-[var(--success)]",
            barColor: "bg-[var(--success)]"
          },
          {
            id: "project" as TabId,
            label: "AgentGuard Build",
            value: `${metrics.doneProject} / ${metrics.totalProject}`,
            pct: metrics.projectPct,
            sub: "Ship-ready milestones",
            icon: Layers,
            iconBg: "bg-[var(--indigo-soft)] text-[var(--indigo)]",
            barColor: "bg-[var(--indigo)]"
          },
          {
            id: "courses" as TabId,
            label: "Courses & Certs",
            value: `${metrics.doneCourses} / ${metrics.totalCourses}`,
            pct: metrics.coursePct,
            sub: "Start with $0 labs",
            icon: BookOpen,
            iconBg: "bg-[var(--warning-soft)] text-[var(--warning)]",
            barColor: "bg-[var(--warning)]"
          }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="group text-left p-5 rounded-2xl card-interactive cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--fg-muted)] group-hover:text-[var(--fg)] transition-colors">
                  {card.pct}%
                </span>
              </div>

              <div>
                <div className="text-xs font-medium text-[var(--fg-muted)]">{card.label}</div>
                <div className="mt-1 text-2xl font-semibold tracking-tight font-mono tabular-nums text-[var(--fg)]">
                  {card.value}
                </div>
                <div className="text-xs text-[var(--fg-muted)] mt-0.5">{card.sub}</div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[var(--surface-hover)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${card.barColor}`}
                  style={{ width: `${Math.max(card.pct > 0 ? 6 : 0, card.pct)}%` }}
                />
              </div>
            </button>
          );
        })}
      </section>

      {/* Execution Queue + Study Pace Forecast */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Next Moves */}
        <div className="lg:col-span-7 rounded-2xl card-surface p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold tracking-tight">Recommended Next Moves</h3>
                <p className="text-xs text-[var(--fg-muted)]">Highest-leverage actions queued from your progress</p>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            {metrics.nextTask ? (
              <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--accent-border)] transition-colors">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                      Up Next &middot; Roadmap
                    </span>
                    <span className="text-xs text-[var(--fg-muted)] font-mono tabular-nums">
                      {metrics.nextTask.tag} &middot; {metrics.nextTask.hours}h
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[var(--fg)] leading-snug">
                    {metrics.nextTask.title}
                  </div>
                  <p className="text-xs text-[var(--fg-muted)] leading-relaxed line-clamp-2">
                    {metrics.nextTask.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("roadmap")}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shrink-0 transition-colors cursor-pointer"
                >
                  Open Task <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] flex items-center gap-3 text-sm font-medium text-[var(--success)]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                All roadmap tasks completed! Focus on timed drills and your application pipeline.
              </div>
            )}

            {metrics.nextLab ? (
              <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-colors">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-secondary)] font-mono">
                      {metrics.nextLab.number}
                    </span>
                    <span className="text-xs text-[var(--fg-muted)]">{metrics.nextLab.owaspRef}</span>
                  </div>
                  <div className="text-sm font-semibold text-[var(--fg)] leading-snug">
                    {metrics.nextLab.title}
                  </div>
                  <p className="text-xs text-[var(--fg-muted)]">{metrics.nextLab.stack}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("labs")}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:bg-[var(--surface-hover)] shrink-0 transition-colors cursor-pointer"
                >
                  Launch Lab <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] flex items-center gap-3 text-sm font-medium text-[var(--success)]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                All 5 hands-on security labs cleared!
              </div>
            )}
          </div>
        </div>

        {/* Study Pace & Forecast */}
        <div className="lg:col-span-5 rounded-2xl card-surface p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--indigo-soft)] text-[var(--indigo)] flex items-center justify-center">
                <CalendarClock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold tracking-tight">Study Pace &amp; Forecast</h3>
                <p className="text-xs text-[var(--fg-muted)]">
                  {metrics.remainingHours.toFixed(0)}h left of {metrics.totalHours}h total
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {PACE_PRESETS.map((preset) => {
                const active = state.weeklyHours === preset.hours;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setWeeklyHours(preset.hours)}
                    className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-strong)]"
                        : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {preset.label} · {preset.hours}h
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--fg-muted)] font-medium">Weekly commitment</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--fg)]">
                  {state.weeklyHours} hrs / wk
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={25}
                step={1}
                value={state.weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                aria-label="Weekly study hours commitment"
                className="w-full hub-slider"
              />
              <div className="flex justify-between text-[11px] font-mono text-[var(--fg-muted)]">
                <span>6h/wk</span>
                <span>15h/wk</span>
                <span>25h/wk</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-strong)]">
                Estimated Time to Ready
              </div>
              <div className="text-xl font-semibold font-mono tabular-nums text-[var(--fg)] mt-0.5">
                ~{metrics.weeksToReady} {metrics.weeksToReady === 1 ? "week" : "weeks"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("jobs")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] transition-colors cursor-pointer shrink-0"
            >
              <Briefcase className="w-3.5 h-3.5 text-[var(--accent)]" />
              Pipeline
            </button>
          </div>
        </div>
      </section>

      {/* Interactive AppSec Field Guides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-semibold tracking-tight">
              Interactive AppSec Field Guides
            </h3>
            <p className="text-xs sm:text-sm text-[var(--fg-muted)] mt-0.5">
              Animated attack walkthroughs, simulated Burp Suite lessons, and an interactive STRIDE threat modelling canvas.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {LEARN_PAGES.map((page) => {
            const Icon = getLearnIcon(page.href);
            return (
              <Link
                key={page.href}
                href={page.href}
                className="group p-4 rounded-2xl card-interactive flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--accent)] flex items-center justify-center group-hover:bg-[var(--accent-soft)] group-hover:border-[var(--accent-border)] transition-colors">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--fg-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                    {page.short}
                  </div>
                  <p className="text-xs text-[var(--fg-muted)] leading-relaxed line-clamp-2">
                    {page.blurb}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why This Playbook Works */}
      <section className="rounded-2xl card-surface p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold tracking-tight">
              Why This Exact Playbook Lands Senior Interviews
            </h3>
            <p className="text-xs text-[var(--fg-muted)]">
              Strategic positioning for the late-2026 Canadian &amp; remote US security hiring market
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              num: "01",
              title: "Built for the 2026 Agentic Shift",
              body: "After late-2026 AI-assisted breaches across Bell Canada, Interac, and Global Affairs Canada, banks and tech firms urgently need engineers who can secure APIs, pre-prod portals, and AI agents at machine speed."
            },
            {
              num: "02",
              title: "Bypasses the Flooded Junior Funnel",
              body: "Entry-level SOC analyst postings are shrinking as AI automates Tier-1 triage. Your senior SWE + Python + Next.js + AWS + LLM background places you straight into engineering-heavy AI Security tracks."
            },
            {
              num: "03",
              title: "Proof Over Certificates ($0 Start)",
              body: "Completing free labs + shipping AgentGuard with a Threat Model and before/after Promptfoo metrics beats passive video certs. Add AWS Security Specialty (~$300) only if bank HR screens require a badge."
            }
          ].map((pillar) => (
            <div
              key={pillar.num}
              className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-2"
            >
              <div className="font-mono text-xs font-bold text-[var(--accent)]">{pillar.num}</div>
              <div className="text-sm font-semibold text-[var(--fg)]">{pillar.title}</div>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
