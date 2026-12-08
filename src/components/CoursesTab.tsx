"use client";

import { useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";
import { COURSES } from "@/data/courses";
import type { CourseStatus } from "@/types/hub";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

const STATUS_OPTIONS: { id: CourseStatus; label: string }[] = [
  { id: "todo", label: "To Do" },
  { id: "doing", label: "Active" },
  { id: "done", label: "Done" }
];

export function CoursesTab({ hub }: { hub: HubHook }) {
  const { state, setCourseStatus } = hub;
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState<string>("all");
  const [cost, setCost] = useState<string>("all");

  const doneCount = COURSES.filter((c) => state.courses[c.id] === "done").length;
  const activeCount = COURSES.filter((c) => state.courses[c.id] === "doing").length;
  const freeCount = COURSES.filter((c) => c.cost === "Free").length;

  const filtered = COURSES.filter((c) => {
    if (track !== "all" && c.track !== track) return false;
    if (cost !== "all" && c.cost !== cost) return false;
    const q = query.trim().toLowerCase();
    if (
      q &&
      !(c.title + " " + c.provider + " " + c.stack + " " + c.why + " " + c.roiTag)
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  const roiBadgeStyle = (roi: string) => {
    switch (roi) {
      case "Start Free First":
        return "bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]";
      case "Best Paid ROI":
        return "bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)]";
      case "Canadian HR Key":
        return "bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning-border)]";
      default:
        return "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)]";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Filter Controls */}
      <section className="rounded-2xl card-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              Curated Learning &amp; Credentials
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              Verified 2026 Courses, Free Labs &amp; Certifications
            </h2>
            <p className="text-sm text-[var(--fg-muted)] max-w-2xl">
              Prioritize the {freeCount} free hands-on labs first ($0). Invest in AWS Security Specialty (~$300) or CAISP (~$1,099) only when targeting formal enterprise HR unlocks.
            </p>
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              <div>
                <span className="font-semibold text-[var(--success)]">{doneCount}</span>{" "}
                <span className="text-[var(--fg-muted)]">done</span>
              </div>
              <span className="text-[var(--border-strong)]">|</span>
              <div>
                <span className="font-semibold text-[var(--accent)]">{activeCount}</span>{" "}
                <span className="text-[var(--fg-muted)]">active</span>
              </div>
              <span className="text-[var(--border-strong)]">|</span>
              <div>
                <span className="font-semibold text-[var(--fg)]">{COURSES.length}</span>{" "}
                <span className="text-[var(--fg-muted)]">total</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search + Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 pt-4 border-t border-[var(--border)]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search OWASP, Promptfoo, CAISP, AWS..."
              className="w-full text-sm pl-10 pr-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] self-start md:self-auto">
            {[
              { id: "all", label: "Any Cost" },
              { id: "Free", label: "Free ($0)" },
              { id: "Paid", label: "Paid / Cert" }
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCost(c.id)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  cost === c.id
                    ? "bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All Tracks" },
            { id: "llm-security", label: "LLM & Agentic" },
            { id: "red-team", label: "Red Teaming & Evals" },
            { id: "aws-cloud", label: "AWS & Cloud" },
            { id: "appsec", label: "AppSec & API" }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTrack(item.id)}
              className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                track === item.id
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] shadow-xs"
                  : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)] hover:border-[var(--border-strong)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Course Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl card-surface p-10 text-center space-y-2">
          <p className="text-sm text-[var(--fg-muted)]">
            No resources match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTrack("all");
              setCost("all");
            }}
            className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((course) => {
            const status: CourseStatus = state.courses[course.id] ?? "todo";
            return (
              <article
                key={course.id}
                className={`rounded-2xl card-interactive p-5 flex flex-col justify-between gap-5 ${
                  status === "done" ? "ring-1 ring-[var(--success-border)]" : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--fg-muted)]">
                      {course.provider} &middot; {course.format}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${roiBadgeStyle(
                        course.roiTag
                      )}`}
                    >
                      {course.roiTag}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold tracking-tight leading-snug">
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-baseline gap-1.5 text-[var(--fg)] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>{course.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--fg-muted)] group-hover:text-[var(--accent)] transition-colors" />
                    </a>
                  </h3>

                  <p className="text-xs sm:text-[13px] text-[var(--fg-muted)] leading-relaxed">
                    {course.why}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-secondary)] font-mono text-[11px]">
                      {course.stack}
                    </span>
                    <span className="font-semibold text-[var(--fg)]">{course.priceNote}</span>
                    <span className="text-[var(--fg-muted)]">&middot; {course.duration}</span>
                  </div>

                  {/* 3-State Segmented Status Control */}
                  <div
                    role="group"
                    aria-label={`Status for ${course.title}`}
                    className="inline-flex p-0.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)]"
                  >
                    {STATUS_OPTIONS.map((opt) => {
                      const active = status === opt.id;
                      const activeClass =
                        opt.id === "done"
                          ? "bg-[var(--success)] text-white"
                          : opt.id === "doing"
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-xs)]";
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCourseStatus(course.id, opt.id)}
                          className={`text-[11px] font-medium px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                            active ? activeClass : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
