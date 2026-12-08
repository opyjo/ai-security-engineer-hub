"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Compass,
  Download,
  FlaskConical,
  GitBranch,
  Layers,
  Map,
  Menu,
  MessageSquareCode,
  Moon,
  Radar,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Upload,
  Webhook,
  X
} from "lucide-react";
import { LEARN_PAGES } from "@/data/learnPages";
import { ROADMAP_WEEKS } from "@/data/roadmap";
import { SECURITY_LABS } from "@/data/labs";
import { useHubState } from "@/hooks/useHubState";
import type { TabId } from "@/types/hub";
import { OverviewTab } from "./OverviewTab";
import { RoadmapTab } from "./RoadmapTab";
import { LabsTab } from "./LabsTab";
import { CoursesTab } from "./CoursesTab";
import { ProjectTab } from "./ProjectTab";
import { InterviewTab } from "./InterviewTab";
import { JobsTab } from "./JobsTab";

const NAV_ITEMS: {
  id: TabId;
  label: string;
  subtitle: string;
  icon: typeof Compass;
}[] = [
  { id: "overview", label: "Overview", subtitle: "Readiness telemetry & next moves", icon: Compass },
  { id: "roadmap", label: "26-Week Roadmap", subtitle: "Phased execution curriculum", icon: Map },
  { id: "labs", label: "Interactive Labs", subtitle: "Hands-on audits & policy sim", icon: FlaskConical },
  { id: "project", label: "AgentGuard", subtitle: "Flagship portfolio architecture", icon: Layers },
  { id: "courses", label: "Courses & Certs", subtitle: "Verified free labs & ROI certs", icon: BookOpen },
  { id: "interview", label: "Skills & Interviews", subtitle: "Competency matrix & timed drills", icon: MessageSquareCode },
  { id: "jobs", label: "Job Pipeline", subtitle: "Target employers & applications", icon: Briefcase }
];

export function getLearnIcon(href: string) {
  switch (href) {
    case "/owasp":
      return ShieldCheck;
    case "/api-security":
      return Webhook;
    case "/llm-security":
      return Sparkles;
    case "/burp-guide":
      return Radar;
    case "/threat-modeling":
      return GitBranch;
    default:
      return Shield;
  }
}

export function AppShell() {
  const hub = useHubState();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
    showToast("Progress exported to JSON");
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const ok = hub.importState(reader.result);
        showToast(ok ? "Progress imported successfully" : "Invalid JSON backup file");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm("Reset all roadmap progress, lab completions, notes, and applications?")) {
      hub.resetAll();
      showToast("All progress reset to defaults");
    }
  };

  const commandResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const items: {
      id: string;
      group: string;
      label: string;
      meta: string;
      action: () => void;
    }[] = [];

    for (const item of NAV_ITEMS) {
      items.push({
        id: `tab-${item.id}`,
        group: "Workspace",
        label: item.label,
        meta: item.subtitle,
        action: () => {
          handleSelectTab(item.id);
          setCmdOpen(false);
        }
      });
    }

    for (const page of LEARN_PAGES) {
      items.push({
        id: `learn-${page.href}`,
        group: "AppSec Field Guides",
        label: page.label,
        meta: page.blurb,
        action: () => {
          setCmdOpen(false);
          router.push(page.href);
        }
      });
    }

    for (const lab of SECURITY_LABS) {
      items.push({
        id: `lab-${lab.id}`,
        group: "Interactive Labs",
        label: `${lab.number} · ${lab.title}`,
        meta: lab.owaspRef,
        action: () => {
          handleSelectTab("labs");
          setCmdOpen(false);
        }
      });
    }

    for (const week of ROADMAP_WEEKS) {
      items.push({
        id: `week-${week.id}`,
        group: "Roadmap Milestones",
        label: `${week.weekLabel}: ${week.title}`,
        meta: week.phase,
        action: () => {
          handleSelectTab("roadmap");
          setCmdOpen(false);
        }
      });
    }

    if (!q) return items.slice(0, 12);
    return items
      .filter((it) => (it.label + " " + it.meta + " " + it.group).toLowerCase().includes(q))
      .slice(0, 14);
  }, [cmdQuery, router]);

  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Lockup */}
      <div className="px-4 h-16 flex items-center justify-between border-b border-[var(--border)] shrink-0">
        <button
          type="button"
          onClick={() => handleSelectTab("overview")}
          className="flex items-center gap-3 text-left group cursor-pointer min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--indigo)] text-white flex items-center justify-center shadow-sm shrink-0 group-hover:scale-[1.03] transition-transform">
            <Shield className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight text-[var(--fg)] truncate">
              AI Security Hub
            </div>
            <div className="text-[11px] text-[var(--fg-muted)] truncate">
              Senior Engineer Track
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hover)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Readiness Telemetry Pill Card */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--fg-muted)]">
              Job Readiness
            </span>
            <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
              {hub.metrics.overallReadiness}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--indigo)] transition-all duration-500"
              style={{ width: `${Math.max(4, hub.metrics.overallReadiness)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--fg-muted)] tabular-nums">
            <span>
              {hub.metrics.doneHours.toFixed(1).replace(/\.0$/, "")}h / {hub.metrics.totalHours}h
            </span>
            <span>~{hub.metrics.weeksToReady}w left</span>
          </div>
        </div>

        {/* Workspace Group */}
        <nav aria-label="Workspace navigation" className="space-y-1">
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
            Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badgeText =
              item.id === "roadmap"
                ? `${hub.metrics.taskPct}%`
                : item.id === "labs"
                  ? `${hub.metrics.doneLabs}/${hub.metrics.totalLabs}`
                  : item.id === "project"
                    ? `${hub.metrics.doneProject}/${hub.metrics.totalProject}`
                    : item.id === "jobs" && hub.state.applications.length > 0
                      ? `${hub.state.applications.length}`
                      : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-[inset_0_0_0_1px_var(--accent-border)]"
                    : "text-[var(--fg-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[var(--accent)]"
                  />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeText && (
                  <span
                    className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                      active
                        ? "bg-[var(--accent)]/15 text-[var(--accent-strong)] font-semibold"
                        : "text-[var(--fg-muted)]"
                    }`}
                  >
                    {badgeText}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Field Guides Group */}
        <nav aria-label="AppSec field guides" className="space-y-1">
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
            AppSec Field Guides
          </div>
          {LEARN_PAGES.map((page) => {
            const Icon = getLearnIcon(page.href);
            return (
              <Link
                key={page.href}
                href={page.href}
                className="group w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium text-[var(--fg-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0 text-[var(--fg-muted)] group-hover:text-[var(--accent)] transition-colors" />
                  <span className="truncate">{page.short}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[var(--fg-muted)] opacity-0 -translate-x-0.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Utility Dock */}
      <div className="p-3 border-t border-[var(--border)] space-y-2 shrink-0 bg-[var(--surface)]">
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Import JSON backup"
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10.5px] font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            title="Export JSON backup"
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10.5px] font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={hub.toggleTheme}
            title="Switch light / dark theme"
            aria-label="Toggle theme"
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10.5px] font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
          >
            {hub.state.theme === "dark" ? (
              <Sun className="w-3.5 h-3.5 text-[var(--warning)]" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
            <span>{hub.state.theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset all progress"
            className="flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10.5px] font-medium text-[var(--fg-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
        <div className="px-1.5 text-[10.5px] text-[var(--fg-muted)] flex items-center justify-between">
          <span>Saved locally in browser</span>
          <span className="inline-flex items-center gap-1 text-[var(--success)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
            Synced
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => handleImportFile(e.target.files?.[0])}
      />

      {/* Desktop Permanent Rail */}
      <aside className="hidden lg:block w-66 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--surface)] border-r border-[var(--border)] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] cursor-pointer"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-semibold tracking-tight text-[var(--fg)] truncate">
                    {activeNav.label}
                  </h1>
                  <span className="hidden sm:inline-block text-[var(--border-strong)]">/</span>
                  <span className="hidden sm:inline-block text-xs text-[var(--fg-muted)] truncate">
                    {activeNav.subtitle}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCmdQuery("");
                  setCmdOpen(true);
                }}
                className="inline-flex items-center gap-2.5 text-xs px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--border-strong)] shadow-[var(--shadow-xs)] transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quick jump…</span>
                <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-muted)]">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={hub.toggleTheme}
                aria-label="Toggle theme"
                className="lg:hidden p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] cursor-pointer"
              >
                {hub.state.theme === "dark" ? (
                  <Sun className="w-4 h-4 text-[var(--warning)]" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Active View Canvas */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeTab === "overview" && <OverviewTab hub={hub} onNavigate={handleSelectTab} />}
          {activeTab === "roadmap" && <RoadmapTab hub={hub} />}
          {activeTab === "labs" && <LabsTab hub={hub} />}
          {activeTab === "courses" && <CoursesTab hub={hub} />}
          {activeTab === "project" && <ProjectTab hub={hub} />}
          {activeTab === "interview" && <InterviewTab hub={hub} />}
          {activeTab === "jobs" && <JobsTab hub={hub} />}
        </main>
      </div>

      {/* Command Palette Modal */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setCmdOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] shadow-[var(--shadow-lg)] overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-[var(--border)]">
              <Search className="w-4 h-4 text-[var(--fg-muted)] shrink-0" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to a tab, lab, roadmap milestone, or field guide..."
                className="flex-1 bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-[11px] font-mono px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {commandResults.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--fg-muted)]">
                  No matching destinations for &ldquo;{cmdQuery}&rdquo;.
                </div>
              ) : (
                commandResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[var(--surface-hover)] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--fg)] truncate">
                        {item.label}
                      </div>
                      <div className="text-xs text-[var(--fg-muted)] truncate">{item.meta}</div>
                    </div>
                    <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-muted)] shrink-0">
                      {item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[var(--fg)] text-[var(--bg)] text-xs font-medium shadow-[var(--shadow-lg)] owasp-step-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
