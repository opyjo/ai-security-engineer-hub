"use client";

import { useState, type FormEvent } from "react";
import {
  Briefcase,
  Building2,
  Check,
  ExternalLink,
  MapPin,
  Plus,
  Trash2,
  X
} from "lucide-react";
import { EMPLOYER_TARGETS } from "@/data/career";
import type { ApplicationStatus, EmployerTarget } from "@/types/hub";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

const STATUSES: ApplicationStatus[] = [
  "Target",
  "Applied",
  "Recruiter Screen",
  "Technical / Design",
  "Offer"
];

const CATEGORIES = [
  "All",
  "Canadian Bank & Fintech",
  "Canadian Tech & AI Hub",
  "Remote US Security & AI"
] as const;

export function JobsTab({ hub }: { hub: HubHook }) {
  const { state, addApplication, updateApplicationStatus, deleteApplication } = hub;

  const [composerOpen, setComposerOpen] = useState(false);
  const [stageFilter, setStageFilter] = useState<ApplicationStatus | "All">("All");
  const [employerCategory, setEmployerCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Senior AI Security Engineer");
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
    setComposerOpen(false);
  };

  const handleQuickTrack = (emp: EmployerTarget) => {
    addApplication({
      company: emp.company,
      role: emp.roles.split("·")[0]?.trim() || "Senior AI Security Engineer",
      location: emp.location,
      compRange: emp.compRange,
      status: "Target",
      url: emp.careersUrl,
      notes: emp.angle
    });
  };

  const trackedCompanies = new Set(
    state.applications.map((a) => a.company.trim().toLowerCase())
  );

  const visibleApplications =
    stageFilter === "All"
      ? state.applications
      : state.applications.filter((a) => a.status === stageFilter);

  const filteredEmployers =
    employerCategory === "All"
      ? EMPLOYER_TARGETS
      : EMPLOYER_TARGETS.filter((e) => e.category === employerCategory);

  const statusTone = (status: ApplicationStatus) => {
    switch (status) {
      case "Offer":
        return "bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]";
      case "Technical / Design":
        return "bg-[var(--indigo-soft)] text-[var(--indigo)] border-[var(--indigo)]/30";
      case "Recruiter Screen":
        return "bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning-border)]";
      case "Applied":
        return "bg-[var(--accent-soft)] text-[var(--accent-strong)] border-[var(--accent-border)]";
      default:
        return "bg-[var(--surface-subtle)] text-[var(--fg-secondary)] border-[var(--border)]";
    }
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Application Pipeline with Funnel Summary */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              Active Search CRM
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight flex items-center gap-2">
              Your Application Pipeline
              <span className="font-mono text-sm font-semibold px-2.5 py-0.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-secondary)]">
                {state.applications.length}
              </span>
            </h2>
            <p className="text-sm text-[var(--fg-muted)]">
              Track target roles, attach AgentGuard outreach notes, and move opportunities across stages.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setComposerOpen((o) => !o)}
            className="inline-flex items-center justify-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shadow-sm transition-colors cursor-pointer shrink-0"
          >
            {composerOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {composerOpen ? "Close Form" : "Add Application"}
          </button>
        </div>

        {/* Stage Funnel Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <button
            type="button"
            onClick={() => setStageFilter("All")}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              stageFilter === "All"
                ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="text-[11px] font-medium text-[var(--fg-muted)]">All Stages</div>
            <div className="text-xl font-semibold font-mono tabular-nums text-[var(--fg)] mt-0.5">
              {state.applications.length}
            </div>
          </button>
          {STATUSES.map((st) => {
            const count = state.applications.filter((a) => a.status === st).length;
            const active = stageFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-[11px] font-medium text-[var(--fg-muted)] truncate">{st}</div>
                <div className="text-xl font-semibold font-mono tabular-nums text-[var(--fg)] mt-0.5">
                  {count}
                </div>
              </button>
            );
          })}
        </div>

        {/* Collapsible Add Application Composer */}
        {composerOpen && (
          <form
            onSubmit={handleSubmit}
            className="p-5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--accent-border)] space-y-4 owasp-step-in"
          >
            <div className="text-sm font-semibold text-[var(--fg)]">New Application Entry</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              <label className="block space-y-1.5">
                <span className="font-medium text-[var(--fg-secondary)]">Company *</span>
                <input
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., 1Password, RBC, Cohere"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-medium text-[var(--fg-secondary)]">Role Title *</span>
                <input
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-medium text-[var(--fg-secondary)]">Location</span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-medium text-[var(--fg-secondary)]">Comp Band</span>
                <input
                  value={compRange}
                  onChange={(e) => setCompRange(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="font-medium text-[var(--fg-secondary)]">Job Posting URL</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2 lg:col-span-3">
                <span className="font-medium text-[var(--fg-secondary)]">
                  Notes / Outreach Angle
                </span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Referral contact, AgentGuard link shared, key security stack..."
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="text-xs font-medium px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-secondary)] hover:text-[var(--fg)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="text-xs font-semibold px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Save to Pipeline
              </button>
            </div>
          </form>
        )}

        {/* Applications List */}
        {visibleApplications.length === 0 ? (
          <div className="p-10 rounded-xl border border-dashed border-[var(--border-strong)] text-center space-y-2">
            <Briefcase className="w-6 h-6 text-[var(--fg-muted)] mx-auto" />
            <p className="text-sm font-medium text-[var(--fg)]">
              {stageFilter === "All"
                ? "No applications tracked yet."
                : `No applications in "${stageFilter}" stage.`}
            </p>
            <p className="text-xs text-[var(--fg-muted)]">
              Add a custom role above or one-click track any target employer below.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleApplications.map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-[var(--fg)]">{app.company}</span>
                    <span className="text-sm text-[var(--fg-secondary)]">&middot; {app.role}</span>
                    {app.url && (
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                        aria-label={`Open posting for ${app.company}`}
                      >
                        Posting <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fg-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {app.location}
                    </span>
                    <span className="font-mono font-medium text-[var(--success)]">
                      {app.compRange}
                    </span>
                    <span className="font-mono">Updated {app.updatedAt}</span>
                  </div>

                  {app.notes && (
                    <p className="text-xs sm:text-[13px] text-[var(--fg-secondary)] leading-relaxed pt-0.5">
                      {app.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={app.status}
                    onChange={(e) =>
                      updateApplicationStatus(app.id, e.target.value as ApplicationStatus)
                    }
                    aria-label={`Status for ${app.company}`}
                    className={`text-xs font-semibold px-3 py-2 rounded-xl border cursor-pointer focus:outline-none ${statusTone(
                      app.status
                    )}`}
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
                    className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--danger)] hover:border-[var(--danger-border)] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: High-Signal Employer Directory */}
      <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              2026 Market Intelligence
            </div>
            <h2 className="text-xl font-semibold tracking-tight">
              High-Signal Canadian &amp; Remote North America Employers
            </h2>
            <p className="text-sm text-[var(--fg-muted)]">
              Organizations actively hiring Senior AI Security, Product Security (AI), and Agentic Defense engineers.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setEmployerCategory(cat)}
              className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                employerCategory === cat
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]"
                  : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredEmployers.map((emp) => {
            const isTracked = trackedCompanies.has(emp.company.trim().toLowerCase());
            return (
              <article
                key={emp.id}
                className="p-5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--fg-muted)]">
                      <Building2 className="w-3 h-3" />
                      {emp.category}
                    </span>
                    <span className="font-mono font-semibold text-[var(--success)] tabular-nums">
                      {emp.compRange}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-[var(--fg)]">{emp.company}</h3>
                    <div className="text-xs text-[var(--fg-muted)] mt-0.5">{emp.location}</div>
                  </div>

                  <div className="text-xs font-semibold text-[var(--accent-strong)] bg-[var(--accent-soft)] px-2.5 py-1.5 rounded-lg border border-[var(--accent-border)]">
                    {emp.roles}
                  </div>

                  <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">{emp.angle}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                  <a
                    href={emp.careersUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    Careers <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    disabled={isTracked}
                    onClick={() => handleQuickTrack(emp)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                      isTracked
                        ? "bg-[var(--success-soft)] border-[var(--success-border)] text-[var(--success)] cursor-default"
                        : "bg-[var(--surface)] border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                    }`}
                  >
                    {isTracked ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> In Pipeline
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Track
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
