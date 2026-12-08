"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Search,
  Sparkles
} from "lucide-react";
import { ROADMAP_WEEKS } from "@/data/roadmap";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

export function RoadmapTab({ hub }: { hub: HubHook }) {
  const { state, metrics, toggleTask } = hub;
  const [hideCompleted, setHideCompleted] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>("f1_t1");
  const [selectedWeek, setSelectedWeek] = useState<string>("all");
  const [query, setQuery] = useState("");

  const weeksToShow = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROADMAP_WEEKS.filter((w) => selectedWeek === "all" || w.id === selectedWeek)
      .map((w) => {
        const filteredTasks = w.tasks.filter((t) => {
          if (hideCompleted && state.tasks[t.id]) return false;
          if (
            q &&
            !(
              t.title +
              " " +
              t.summary +
              " " +
              t.tag +
              " " +
              t.actionSteps.join(" ") +
              " " +
              w.title +
              " " +
              w.phase
            )
              .toLowerCase()
              .includes(q)
          ) {
            return false;
          }
          return true;
        });
        return { week: w, visibleTasks: filteredTasks };
      })
      .filter(({ visibleTasks }) => !q || visibleTasks.length > 0);
  }, [selectedWeek, hideCompleted, query, state.tasks]);

  return (
    <div className="space-y-6">
      {/* Header & Controls Card */}
      <section className="rounded-2xl card-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              Phased Execution Curriculum
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              26-Week Roadmap: AppSec Foundations to AI Security
            </h2>
            <p className="text-sm text-[var(--fg-muted)]">
              Expand any task to view its action checklist and primary learning resource.
            </p>
          </div>

          <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--fg-muted)]">
                Completion
              </div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[var(--fg)]">
                {metrics.doneTasks}/{metrics.totalTasks}{" "}
                <span className="text-xs font-normal text-[var(--accent)]">({metrics.taskPct}%)</span>
              </div>
            </div>
            <div className="h-8 w-px bg-[var(--border)]" />
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--fg-muted)]">
                Logged
              </div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[var(--fg)]">
                {metrics.doneHours.toFixed(0)}h
                <span className="text-xs font-normal text-[var(--fg-muted)]">/{metrics.totalHours}h</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Hide Completed Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tasks by topic (PortSwigger, IAM, Promptfoo, MCP...)"
              className="w-full text-sm pl-10 pr-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={hideCompleted}
            onClick={() => setHideCompleted((v) => !v)}
            className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--fg-secondary)] cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                hideCompleted ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                  hideCompleted ? "translate-x-4.5" : "translate-x-1"
                }`}
              />
            </span>
            Hide completed tasks
          </button>
        </div>

        {/* Milestone Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedWeek("all")}
            className={`text-xs font-medium px-3 py-1.5 rounded-xl border shrink-0 transition-colors cursor-pointer ${
              selectedWeek === "all"
                ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] shadow-xs"
                : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)] hover:border-[var(--border-strong)]"
            }`}
          >
            All Milestones ({ROADMAP_WEEKS.length})
          </button>
          {ROADMAP_WEEKS.map((w) => {
            const done = w.tasks.filter((t) => state.tasks[t.id]).length;
            const complete = done === w.tasks.length;
            const active = selectedWeek === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWeek(w.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] shadow-xs"
                    : complete
                      ? "bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]"
                      : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)] hover:border-[var(--border-strong)]"
                }`}
              >
                <span>{w.weekLabel}</span>
                <span className={`font-mono text-[11px] tabular-nums ${active ? "opacity-90" : "opacity-75"}`}>
                  {done}/{w.tasks.length}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Milestone Timeline */}
      {weeksToShow.length === 0 ? (
        <div className="rounded-2xl card-surface p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[var(--fg)]">No roadmap tasks match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setHideCompleted(false);
              setSelectedWeek("all");
            }}
            className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {weeksToShow.map(({ week, visibleTasks }, weekIndex) => {
            const doneCount = week.tasks.filter((t) => state.tasks[t.id]).length;
            const pct = Math.round((doneCount / week.tasks.length) * 100);
            const totalHrs = week.tasks.reduce((sum, t) => sum + t.hours, 0);
            const allDone = doneCount === week.tasks.length;

            return (
              <section key={week.id} className="relative flex gap-4 sm:gap-5">
                {/* Vertical Timeline Spine (Desktop) */}
                <div className="hidden sm:flex flex-col items-center pt-6 shrink-0 w-7">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold border-2 transition-colors ${
                      allDone
                        ? "bg-[var(--success)] border-[var(--success)] text-white"
                        : doneCount > 0
                          ? "bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-strong)]"
                          : "bg-[var(--surface)] border-[var(--border-strong)] text-[var(--fg-muted)]"
                    }`}
                  >
                    {allDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : weekIndex + 1}
                  </div>
                  {weekIndex < weeksToShow.length - 1 && (
                    <div className="w-px flex-1 bg-[var(--border-strong)] my-2 opacity-60" />
                  )}
                </div>

                {/* Week Milestone Card */}
                <div className="flex-1 min-w-0 rounded-2xl card-surface overflow-hidden">
                  {/* Week Header */}
                  <div className="p-5 sm:p-6 border-b border-[var(--border)] bg-[var(--surface)] flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent-border)]">
                          {week.weekLabel}
                        </span>
                        <span className="text-xs font-medium text-[var(--fg-muted)]">
                          {week.phase}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--fg)]">
                        {week.title}
                      </h3>
                      <p className="text-sm text-[var(--fg-muted)] leading-relaxed max-w-2xl">
                        {week.goal}
                      </p>
                    </div>

                    <div className="flex items-center md:flex-col md:items-end justify-between gap-2 shrink-0 min-w-[140px]">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold tabular-nums text-[var(--fg)]">
                          {doneCount}/{week.tasks.length} done
                        </span>
                        <span className="text-[var(--fg-muted)]">&middot;</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[var(--fg-muted)] tabular-nums">
                          <Clock className="w-3 h-3" /> ~{totalHrs}h
                        </span>
                      </div>
                      <div className="w-28 md:w-36 h-2 rounded-full bg-[var(--surface-hover)] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            allDone ? "bg-[var(--success)]" : "bg-[var(--accent)]"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div className="divide-y divide-[var(--border)]">
                    {visibleTasks.length === 0 ? (
                      <div className="px-6 py-5 flex items-center gap-2 text-sm font-medium text-[var(--success)] bg-[var(--success-soft)]/50">
                        <CheckCircle2 className="w-4 h-4" />
                        All tasks completed for {week.weekLabel}.
                      </div>
                    ) : (
                      visibleTasks.map((task) => {
                        const checked = !!state.tasks[task.id];
                        const isOpen = expandedTaskId === task.id;

                        return (
                          <div
                            key={task.id}
                            className={`transition-colors ${
                              isOpen ? "bg-[var(--surface-subtle)]/75" : "hover:bg-[var(--surface-subtle)]/50"
                            }`}
                          >
                            <div className="flex items-start gap-3.5 px-5 sm:px-6 py-4">
                              {/* Custom Checkbox */}
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`Mark ${task.title} complete`}
                                onClick={() => toggleTask(task.id)}
                                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                                  checked
                                    ? "bg-[var(--success)] border-[var(--success)] text-white"
                                    : "bg-[var(--surface)] border-[var(--border-strong)] hover:border-[var(--accent)]"
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </button>

                              {/* Task Header Trigger */}
                              <button
                                type="button"
                                onClick={() => setExpandedTaskId(isOpen ? null : task.id)}
                                className="flex-1 text-left min-w-0 space-y-1.5 cursor-pointer"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <span
                                    className={`text-sm font-medium leading-snug ${
                                      checked
                                        ? "line-through text-[var(--fg-muted)]"
                                        : "text-[var(--fg)]"
                                    }`}
                                  >
                                    {task.title}
                                  </span>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-secondary)]">
                                      {task.tag}
                                    </span>
                                    <span className="text-xs font-mono tabular-nums text-[var(--fg-muted)]">
                                      {task.hours}h
                                    </span>
                                    <ChevronDown
                                      className={`w-4 h-4 text-[var(--fg-muted)] transition-transform duration-200 ${
                                        isOpen ? "rotate-180 text-[var(--accent)]" : ""
                                      }`}
                                    />
                                  </div>
                                </div>
                                <p className="text-xs sm:text-[13px] text-[var(--fg-muted)] leading-relaxed">
                                  {task.summary}
                                </p>
                              </button>
                            </div>

                            {/* Expanded Action Brief */}
                            {isOpen && (
                              <div className="px-5 sm:px-6 pb-5 pt-1 pl-13.5 sm:pl-14.5 space-y-4 owasp-step-in">
                                <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-3">
                                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    Step-by-Step Action Brief
                                  </div>
                                  <ol className="space-y-2.5">
                                    {task.actionSteps.map((step, i) => (
                                      <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--fg-secondary)] leading-relaxed">
                                        <span className="w-5 h-5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[11px] font-mono font-semibold text-[var(--fg-muted)] flex items-center justify-center shrink-0 mt-0.5">
                                          {i + 1}
                                        </span>
                                        <span>{step}</span>
                                      </li>
                                    ))}
                                  </ol>
                                  {task.resourceUrl && (
                                    <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2">
                                      <a
                                        href={task.resourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent-border)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] transition-colors"
                                      >
                                        Open {task.resourceLabel || "Learning Resource"}
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
