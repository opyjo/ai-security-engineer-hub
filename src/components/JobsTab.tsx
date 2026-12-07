"use client";

import { useState, type FormEvent } from "react";
import { Briefcase, ExternalLink, Plus, Trash2 } from "lucide-react";
import { EMPLOYER_TARGETS } from "@/data/career";
import type { ApplicationStatus } from "@/types/hub";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

const STATUSES: ApplicationStatus[] = [
  "Target",
  "Applied",
  "Recruiter Screen",
  "Technical / Design",
  "Offer"
];

export function JobsTab({ hub }: { hub: HubHook }) {
  const { state, addApplication, updateApplicationStatus, deleteApplication } = hub;

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Application Security Engineer");
  const [location, setLocation] = useState("Remote Canada / Toronto");
  const [compRange, setCompRange] = useState("$160k – $220k CAD");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    addApplication({
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || "Canada / Remote",
      compRange: compRange.trim() || "TBD",
      status: "Applied",
      url: url.trim(),
      notes: notes.trim()
    });
    setCompany("");
    setUrl("");
    setNotes("");
  };

  return (
    <div className="space-y-6">
      {/* Target Canadian & Remote US Employers */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">High-Signal Canadian &amp; Remote North America Employers (2026)</h2>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Organizations actively expanding Senior AI Security, Product Security (AI), and Agentic Defense teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {EMPLOYER_TARGETS.map((emp) => (
            <div
              key={emp.id}
              className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--fg-muted)]">{emp.category}</span>
                  <span className="font-semibold text-[var(--success)] tabular-nums">
                    {emp.compRange}
                  </span>
                </div>
                <h3 className="text-sm font-semibold">{emp.company}</h3>
                <div className="text-xs text-[var(--fg-muted)]">{emp.location}</div>
                <div className="text-xs font-medium text-[var(--fg)] pt-1">{emp.roles}</div>
                <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{emp.angle}</p>
              </div>
              <div className="pt-2 border-t border-[var(--border)]">
                <a
                  href={emp.careersUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  Open Careers Page <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Application Pipeline Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3 h-fit"
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-base font-semibold">Add Application</h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <span className="text-[var(--fg-muted)]">Company *</span>
              <input
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., 1Password, RBC, Cohere"
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[var(--fg-muted)]">Role Title *</span>
              <input
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[var(--fg-muted)]">Location</span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[var(--fg-muted)]">Comp Band</span>
                <input
                  value={compRange}
                  onChange={(e) => setCompRange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[var(--fg-muted)]">Job Posting URL</span>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[var(--fg-muted)]">Notes / Outreach Angle</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Referral contact, AgentGuard link sent, key stack..."
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full text-xs sm:text-sm font-medium py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
          >
            Save to Pipeline
          </button>
        </form>

        <div className="lg:col-span-8 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-base font-semibold">
                Your Application Pipeline ({state.applications.length})
              </h3>
            </div>
          </div>

          {state.applications.length === 0 ? (
            <p className="text-xs text-[var(--fg-muted)] py-6 text-center">
              No applications tracked yet. Add your first target company on the left.
            </p>
          ) : (
            <div className="space-y-2.5">
              {state.applications.map((app) => (
                <div
                  key={app.id}
                  className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{app.company}</span>
                      <span className="text-xs text-[var(--fg-muted)]">&middot; {app.role}</span>
                      {app.url && (
                        <a
                          href={app.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--accent)] hover:opacity-80"
                          aria-label={`Open posting for ${app.company}`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    <div className="text-xs text-[var(--fg-muted)]">
                      {app.location} &middot; {app.compRange} &middot; Updated {app.updatedAt}
                    </div>
                    {app.notes && <p className="text-xs text-[var(--fg)]">{app.notes}</p>}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        updateApplicationStatus(app.id, e.target.value as ApplicationStatus)
                      }
                      aria-label={`Status for ${app.company}`}
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] cursor-pointer"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteApplication(app.id)}
                      aria-label={`Delete ${app.company}`}
                      className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--danger)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
