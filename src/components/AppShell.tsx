"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { LEARN_PAGES } from "@/data/learnPages";
import {
  BookOpen,
  Briefcase,
  Compass,
  Download,
  FlaskConical,
  Layers,
  Map,
  MessageSquareCode,
  Moon,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sun,
  Upload
} from "lucide-react";
import { useHubState } from "@/hooks/useHubState";
import type { TabId } from "@/types/hub";
import { OverviewTab } from "./OverviewTab";
import { RoadmapTab } from "./RoadmapTab";
import { LabsTab } from "./LabsTab";
import { CoursesTab } from "./CoursesTab";
import { ProjectTab } from "./ProjectTab";
import { InterviewTab } from "./InterviewTab";
import { JobsTab } from "./JobsTab";

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: typeof Compass }[] = [
  { id: "overview", label: "Overview", shortLabel: "Overview", icon: Compass },
  { id: "roadmap", label: "26-Week Roadmap", shortLabel: "Roadmap", icon: Map },
  { id: "labs", label: "Interactive Labs", shortLabel: "Labs", icon: FlaskConical },
  { id: "courses", label: "Courses & Certs", shortLabel: "Courses", icon: BookOpen },
  { id: "project", label: "Flagship Project", shortLabel: "AgentGuard", icon: Layers },
  { id: "interview", label: "Skills & Interviews", shortLabel: "Interviews", icon: MessageSquareCode },
  { id: "jobs", label: "Job Pipeline", shortLabel: "Jobs", icon: Briefcase }
];

export function AppShell() {
  const hub = useHubState();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(hub.state, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-security-engineer-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const ok = hub.importState(reader.result);
        if (!ok) alert("Could not import file — invalid JSON format.");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm("Reset all roadmap progress, lab completions, notes, and applications?")) {
      hub.resetAll();
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold truncate">AI Security Engineer Hub</h1>
              <p className="text-xs text-[var(--fg-muted)] hidden sm:block truncate">
                Python &middot; Next.js/JS &middot; AWS &middot; LLMs &middot; Canada &amp; North America
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] tabular-nums">
              Readiness: {hub.metrics.overallReadiness}%
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => handleImportFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import Progress JSON"
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              title="Export Progress JSON"
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset Progress"
              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--danger)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={hub.toggleTheme}
              title="Toggle Light / Dark Theme"
              aria-label="Toggle theme"
              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] hover:border-[var(--accent)] cursor-pointer"
            >
              {hub.state.theme === "dark" ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[var(--border)] px-3 py-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border shrink-0 cursor-pointer transition-colors ${
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]"
                    : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.shortLabel}
              </button>
            );
          })}
          {LEARN_PAGES.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border shrink-0 border-[var(--danger)]/50 text-[var(--danger)] bg-[var(--danger-soft)]"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              {p.short}
            </Link>
          ))}
        </nav>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 gap-4">
          <nav aria-label="Primary navigation" className="space-y-1 sticky top-20">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "text-[var(--fg-muted)] hover:bg-[var(--surface)] hover:text-[var(--fg)]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.id === "labs" && (
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        active ? "opacity-90" : "text-[var(--fg-muted)]"
                      }`}
                    >
                      {hub.metrics.doneLabs}/{hub.metrics.totalLabs}
                    </span>
                  )}
                  {item.id === "roadmap" && (
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        active ? "opacity-90" : "text-[var(--fg-muted)]"
                      }`}
                    >
                      {hub.metrics.taskPct}%
                    </span>
                  )}
                </button>
              );
            })}

            <div className="mt-4 pt-4 border-t border-[var(--border)] space-y-1">
              <div className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">Learn AppSec</div>
              {LEARN_PAGES.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--surface)] hover:text-[var(--danger)]"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-[var(--danger)]" />
                    {p.short}
                  </span>
                  <span aria-hidden>&rarr;</span>
                </Link>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2 text-xs">
              <div className="font-semibold text-[var(--fg)]">Progress Saved Locally</div>
              <p className="text-[var(--fg-muted)] leading-relaxed">
                All checkmarks, lab scores, interview notes, and job entries save in your browser. Use{" "}
                <strong className="text-[var(--fg)]">Export</strong> anytime to back up or move across devices.
              </p>
            </div>
          </nav>
        </aside>

        {/* Active View */}
        <main className="flex-1 min-w-0">
          {activeTab === "overview" && <OverviewTab hub={hub} onNavigate={setActiveTab} />}
          {activeTab === "roadmap" && <RoadmapTab hub={hub} />}
          {activeTab === "labs" && <LabsTab hub={hub} />}
          {activeTab === "courses" && <CoursesTab hub={hub} />}
          {activeTab === "project" && <ProjectTab hub={hub} />}
          {activeTab === "interview" && <InterviewTab hub={hub} />}
          {activeTab === "jobs" && <JobsTab hub={hub} />}
        </main>
      </div>
    </div>
  );
}
