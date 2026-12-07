"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Filter } from "lucide-react";
import { ROADMAP_WEEKS } from "@/data/roadmap";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

export function RoadmapTab({ hub }: { hub: HubHook }) {
  const { state, toggleTask } = hub;
  const [hideCompleted, setHideCompleted] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>("f1_t1");
  const [selectedWeek, setSelectedWeek] = useState<string>("all");

  const weeksToShow =
    selectedWeek === "all"
      ? ROADMAP_WEEKS
      : ROADMAP_WEEKS.filter((w) => w.id === selectedWeek);

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">26-Week Roadmap: AppSec Foundations to AI Security</h2>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              Click any task to expand its step-by-step study brief and direct learning link. Progress saves locally.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[var(--fg-muted)] cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={hideCompleted}
              onChange={(e) => setHideCompleted(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Hide completed tasks
          </label>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-[var(--border)]">
          <Filter className="w-3.5 h-3.5 text-[var(--fg-muted)] shrink-0 mr-1" />
          <button
            type="button"
            onClick={() => setSelectedWeek("all")}
            className={`text-xs px-3 py-1.5 rounded-lg border shrink-0 cursor-pointer transition-colors ${
              selectedWeek === "all"
                ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-medium"
                : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
            }`}
          >
            All 26 Weeks
          </button>
          {ROADMAP_WEEKS.map((w) => {
            const done = w.tasks.filter((t) => state.tasks[t.id]).length;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWeek(w.id)}
                className={`text-xs px-3 py-1.5 rounded-lg border shrink-0 cursor-pointer transition-colors ${
                  selectedWeek === w.id
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-medium"
                    : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
                }`}
              >
                {w.weekLabel} ({done}/{w.tasks.length})
              </button>
            );
          })}
        </div>
      </div>

      {/* Week Cards */}
      <div className="space-y-4">
        {weeksToShow.map((week) => {
          const doneCount = week.tasks.filter((t) => state.tasks[t.id]).length;
          const pct = Math.round((doneCount / week.tasks.length) * 100);
          const totalHrs = week.tasks.reduce((sum, t) => sum + t.hours, 0);
          const visibleTasks = hideCompleted
            ? week.tasks.filter((t) => !state.tasks[t.id])
            : week.tasks;

          return (
            <div
              key={week.id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                      {week.weekLabel}
                    </span>
                    <span className="text-xs text-[var(--fg-muted)]">{week.phase}</span>
                  </div>
                  <h3 className="text-base font-semibold">{week.title}</h3>
                  <p className="text-xs text-[var(--fg-muted)]">{week.goal}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-semibold tabular-nums">
                      {doneCount}/{week.tasks.length} &middot; {pct}%
                    </div>
                    <div className="text-xs text-[var(--fg-muted)] tabular-nums">~{totalHrs} hrs</div>
                  </div>
                  <div className="w-24 h-2 rounded-full bg-[var(--border)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {visibleTasks.length === 0 ? (
                <p className="text-xs text-[var(--success)] font-medium py-1">
                  All tasks completed for {week.weekLabel}.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {visibleTasks.map((task) => {
                    const checked = !!state.tasks[task.id];
                    const isOpen = expandedTaskId === task.id;

                    return (
                      <div
                        key={task.id}
                        className={`rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] transition-opacity ${
                          checked ? "opacity-75" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3 p-3.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTask(task.id)}
                            aria-label={`Mark ${task.title} complete`}
                            className="mt-1 accent-[var(--accent)] shrink-0 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => setExpandedTaskId(isOpen ? null : task.id)}
                            className="flex-1 text-left min-w-0 space-y-1 cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`text-sm font-medium ${
                                  checked ? "line-through text-[var(--fg-muted)]" : "text-[var(--fg)]"
                                }`}
                              >
                                {task.title}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-xs px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-muted)]">
                                  {task.tag}
                                </span>
                                <span className="text-xs tabular-nums text-[var(--fg-muted)]">
                                  {task.hours}h
                                </span>
                                {isOpen ? (
                                  <ChevronUp className="w-4 h-4 text-[var(--fg-muted)]" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-[var(--fg-muted)]" />
                                )}
                              </div>
                            </div>
                            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                              {task.summary}
                            </p>
                          </button>
                        </div>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-[var(--border)] ml-7 space-y-2.5">
                            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                              Step-by-Step Action Checklist
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--fg)] leading-relaxed">
                              {task.actionSteps.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ul>
                            {task.resourceUrl && (
                              <div className="pt-1">
                                <a
                                  href={task.resourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                                >
                                  Open {task.resourceLabel || "Resource"}
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
