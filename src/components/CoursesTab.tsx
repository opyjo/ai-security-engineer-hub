"use client";

import { useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { COURSES } from "@/data/courses";
import type { CourseStatus } from "@/types/hub";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

export function CoursesTab({ hub }: { hub: HubHook }) {
  const { state, setCourseStatus } = hub;
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState<string>("all");
  const [cost, setCost] = useState<string>("all");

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
        return "bg-[var(--success-soft)] text-[var(--success)]";
      case "Best Paid ROI":
        return "bg-[var(--accent-soft)] text-[var(--accent-strong)]";
      case "Canadian HR Key":
        return "bg-[var(--warning-soft)] text-[var(--warning)]";
      default:
        return "bg-[var(--surface-subtle)] text-[var(--fg-muted)]";
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Verified 2026 Courses, Free Labs &amp; Certifications</h2>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              Start with the free hands-on labs first ($0). Only pay for AWS Security Specialty (~$300) or CAISP (~$1,099) if you want formal certification or Canadian enterprise HR unlocks.
            </p>
          </div>
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-3.5 h-3.5 text-[var(--fg-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search OWASP, Promptfoo, CAISP, AWS..."
              className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)]">
          <span className="text-xs text-[var(--fg-muted)] mr-1">Track:</span>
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
              className={`text-xs px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                track === item.id
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-medium"
                  : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
              }`}
            >
              {item.label}
            </button>
          ))}

          <span className="text-xs text-[var(--fg-muted)] ml-2 mr-1">Cost:</span>
          {["all", "Free", "Paid"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCost(c)}
              className={`text-xs px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                cost === c
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-medium"
                  : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
              }`}
            >
              {c === "all" ? "Any" : c === "Free" ? "Free ($0)" : "Paid / Cert"}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-8 text-center text-xs text-[var(--fg-muted)]">
          No resources match your filter. Try clearing the search box.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((course) => {
            const status: CourseStatus = state.courses[course.id] ?? "todo";
            return (
              <div
                key={course.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-[var(--fg-muted)] font-medium">
                      {course.provider} &middot; {course.format}
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-md ${roiBadgeStyle(
                        course.roiTag
                      )}`}
                    >
                      {course.roiTag}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-semibold leading-snug">
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-baseline gap-1.5 text-[var(--fg)] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>{course.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                    </a>
                  </h3>

                  <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{course.why}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--fg-muted)]">
                    <span className="px-2 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">
                      {course.stack}
                    </span>
                    <span className="font-medium text-[var(--fg)]">{course.priceNote}</span>
                    <span>&middot; {course.duration}</span>
                  </div>

                  <select
                    value={status}
                    onChange={(e) => setCourseStatus(course.id, e.target.value as CourseStatus)}
                    aria-label={`Status for ${course.title}`}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] cursor-pointer"
                  >
                    <option value="todo">Not Started</option>
                    <option value="doing">In Progress</option>
                    <option value="done">Completed</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
