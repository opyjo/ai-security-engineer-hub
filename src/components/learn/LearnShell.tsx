"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun } from "lucide-react";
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

function useHubTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    // Match the hub's saved theme, otherwise the system setting
    const hub = readJSON<{ theme?: string } | null>(HUB_KEY, null);
    const isDark = hub?.theme ? hub.theme === "dark" : window.matchMedia?.("(prefers-color-scheme: dark)").matches;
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
  const others = LEARN_PAGES.filter((p) => p.href !== current);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)] shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Hub
            </Link>
            <h1 className="text-sm font-semibold truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {badge}
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] cursor-pointer"
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
        {subNav && <div className="border-t border-[var(--border)]">{subNav}</div>}
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        {children}

        <section className="space-y-3 pb-10">
          <h2 className="text-sm font-semibold text-[var(--fg-muted)] uppercase tracking-wider">Keep learning</h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {others.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 hover:border-[var(--accent)]"
              >
                <div className="text-sm font-semibold">{p.label} &rarr;</div>
                <div className="text-xs text-[var(--fg-muted)] mt-0.5">{p.blurb}</div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
