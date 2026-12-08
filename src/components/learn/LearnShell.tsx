"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  GitBranch,
  Menu,
  Moon,
  Radar,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Webhook,
  X
} from "lucide-react";
import { LEARN_PAGES } from "@/data/learnPages";

const HUB_KEY = "ai_security_engineer_hub_nextjs_v1";

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

function getGuideIcon(href: string) {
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

function useHubTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const hub = readJSON<{ theme?: string } | null>(HUB_KEY, null);
    const isDark = hub?.theme
      ? hub.theme === "dark"
      : window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(Boolean(isDark));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    const hub = readJSON<Record<string, unknown> | null>(HUB_KEY, null);
    if (hub) writeJSON(HUB_KEY, { ...hub, theme: next ? "dark" : "light" });
  };

  return { dark, toggle };
}

interface Props {
  title: string;
  current: string;
  badge?: ReactNode;
  subNav?: ReactNode;
  children: ReactNode;
}

export function LearnShell({ title, current, badge, subNav, children }: Props) {
  const { dark, toggle } = useHubTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const others = LEARN_PAGES.filter((p) => p.href !== current);

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 h-16 flex items-center justify-between border-b border-[var(--border)] shrink-0">
        <Link href="/" className="flex items-center gap-3 group min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--indigo)] text-white flex items-center justify-center shadow-sm shrink-0 group-hover:scale-[1.03] transition-transform">
            <Shield className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight text-[var(--fg)] truncate">
              AI Security Hub
            </div>
            <div className="text-[11px] text-[var(--fg-muted)] truncate">
              AppSec Field Guides
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hover)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <Link
          href="/"
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Command Hub
        </Link>

        <nav aria-label="AppSec field guides" className="space-y-1">
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
            Interactive Field Guides
          </div>
          {LEARN_PAGES.map((p) => {
            const Icon = getGuideIcon(p.href);
            const active = p.href === current;
            return (
              <Link
                key={p.href}
                href={p.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`relative w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all ${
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
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
                  }`}
                />
                <span className="truncate">{p.short}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-[var(--border)] shrink-0 bg-[var(--surface)]">
        <button
          type="button"
          onClick={toggle}
          aria-label="Toggle theme"
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
        >
          {dark ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[var(--warning)]" /> Switch to Light Mode
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" /> Switch to Dark Mode
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      {/* Desktop Rail */}
      <aside className="hidden lg:block w-66 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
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

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/88 backdrop-blur-md">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] cursor-pointer"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
              <Link
                href="/"
                className="lg:hidden inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Hub
              </Link>
              <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate text-[var(--fg)]">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {badge}
              <button
                type="button"
                onClick={toggle}
                aria-label="Toggle theme"
                className="lg:hidden p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] cursor-pointer"
              >
                {dark ? (
                  <Sun className="w-4 h-4 text-[var(--warning)]" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {subNav && (
            <div className="border-t border-[var(--border)] bg-[var(--surface)]/70">{subNav}</div>
          )}
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          {children}

          <section className="space-y-4 pt-6 border-t border-[var(--border)] pb-10">
            <h2 className="text-xs font-semibold text-[var(--fg-muted)] uppercase tracking-[0.08em]">
              Continue Exploring AppSec Field Guides
            </h2>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {others.map((p) => {
                const Icon = getGuideIcon(p.href);
                return (
                  <Link
                    key={p.href}
                    href={p.href}
                    className="group rounded-2xl card-interactive p-4 flex items-start gap-3.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--accent)] flex items-center justify-center shrink-0 group-hover:bg-[var(--accent-soft)] group-hover:border-[var(--accent-border)] transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--accent)] flex items-center justify-between gap-2 transition-colors">
                        <span className="truncate">{p.label}</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0 text-[var(--fg-muted)] group-hover:text-[var(--accent)]" />
                      </div>
                      <div className="text-xs text-[var(--fg-muted)] mt-1 leading-relaxed">
                        {p.blurb}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
