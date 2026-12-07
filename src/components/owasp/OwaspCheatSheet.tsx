"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Circle,
  ExternalLink,
  FlaskConical,
  Lightbulb,
  ListChecks,
  MessageSquareCode,
  Moon,
  Search,
  Shield,
  Sun
} from "lucide-react";
import { OWASP_HOTSPOTS, OWASP_RISKS, type OwaspRisk } from "@/data/owasp";
import { AttackDiagram } from "./AttackDiagram";

const HUB_KEY = "ai_security_engineer_hub_nextjs_v1";
const LEARNED_KEY = "owasp_cheatsheet_learned_v1";

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function OwaspCheatSheet() {
  const [dark, setDark] = useState(false);
  const [learned, setLearned] = useState<string[]>([]);

  useEffect(() => {
    // Match the hub's saved theme, otherwise the system setting
    const hub = readJSON<{ theme?: string } | null>(HUB_KEY, null);
    const isDark = hub?.theme ? hub.theme === "dark" : window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(Boolean(isDark));
    setLearned(readJSON<string[]>(LEARNED_KEY, []));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    try {
      const hub = readJSON<Record<string, unknown> | null>(HUB_KEY, null);
      if (hub) window.localStorage.setItem(HUB_KEY, JSON.stringify({ ...hub, theme: next ? "dark" : "light" }));
    } catch {
      /* storage unavailable */
    }
  };

  const toggleLearned = (code: string) => {
    setLearned((prev) => {
      const next = prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code];
      try {
        window.localStorage.setItem(LEARNED_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)] shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Hub
            </Link>
            <h1 className="text-sm font-semibold truncate">OWASP Top 10 (2025) Cheat Sheet</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] tabular-nums">
              Learned {learned.length}/10
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] cursor-pointer"
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
        {/* Jump strip */}
        <nav aria-label="Jump to risk" className="border-t border-[var(--border)]">
          <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2 flex gap-1.5 overflow-x-auto whitespace-nowrap">
            {OWASP_RISKS.map((r) => (
              <a
                key={r.code}
                href={`#${r.slug}`}
                className={`inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-md border shrink-0 ${
                  learned.includes(r.code)
                    ? "border-[var(--success)] text-[var(--success)] bg-[var(--success-soft)]"
                    : "border-[var(--border)] text-[var(--fg-muted)] bg-[var(--surface-subtle)]"
                }`}
              >
                {r.code}
              </a>
            ))}
            <a href="#quiz" className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[var(--accent)] text-[var(--accent)] shrink-0">
              Quiz
            </a>
          </div>
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        <Intro />
        <AppMap />
        <QuickReference learned={learned} />
        {OWASP_RISKS.map((r) => (
          <RiskSection key={r.code} risk={r} learned={learned.includes(r.code)} onToggle={() => toggleLearned(r.code)} />
        ))}
        <Quiz />
        <footer className="text-xs text-[var(--fg-muted)] pb-10 leading-relaxed">
          Category names and order follow the official{" "}
          <a className="underline" href="https://top10.owasp.org/2025/" target="_blank" rel="noreferrer">
            OWASP Top 10:2025
          </a>
          . Explanations, examples and diagrams are simplified for learning. Only ever test apps you own or have written permission to test.
        </footer>
      </main>
    </div>
  );
}

function Intro() {
  return (
    <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-3">
      <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">Start here</p>
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">The 10 most important web app security risks, explained simply</h2>
      <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
        The OWASP Top 10 is the industry&apos;s shared list of the most serious web application risks. Interviewers expect you to know it, and almost every AppSec job uses it.
      </p>
      <p className="text-sm text-[var(--fg-muted)] leading-relaxed">Each risk below has the same parts:</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {[
          ["1", "Plain English + an everyday comparison"],
          ["2", "A clickable, animated attack diagram"],
          ["3", "Vulnerable vs fixed Next.js code"],
          ["4", "How to test it, how to prevent it, and an interview question"]
        ].map(([n, t]) => (
          <div key={n} className="rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] p-2.5 flex gap-2">
            <span className="font-mono font-bold text-[var(--accent)]">{n}</span>
            <span>{t}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-[var(--fg-muted)]">
        Tip: in each diagram, press <strong className="text-[var(--fg)]">Play</strong> to watch the attack, then <strong className="text-[var(--fg)]">With the fix</strong> to see it blocked.
      </p>
    </section>
  );
}

function AppMap() {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">Where each risk hits a typical app</h2>
        <p className="text-sm text-[var(--fg-muted)]">A request flows from the browser to your server, database and services. Tap a code to jump to it.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {OWASP_HOTSPOTS.map((h, i) => {
          const risks = OWASP_RISKS.filter((r) => r.hotspot === h.id);
          return (
            <div key={h.id} className="relative rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-sm">{h.label}</div>
                <span className="text-[10px] font-mono text-[var(--fg-muted)]">{i < 3 ? "request path" : "around the app"}</span>
              </div>
              <div className="text-xs text-[var(--fg-muted)]">{h.detail}</div>
              <div className="flex flex-wrap gap-1.5">
                {risks.length ? (
                  risks.map((r) => (
                    <a
                      key={r.code}
                      href={`#${r.slug}`}
                      title={r.name}
                      className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger)]/40"
                    >
                      {r.code}
                    </a>
                  ))
                ) : (
                  <span className="text-xs text-[var(--fg-muted)]">
                    Mostly via A05 (XSS), A07 (cookies) and A08 (scripts)
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function QuickReference({ learned }: { learned: string[] }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Quick reference</h2>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
        {OWASP_RISKS.map((r) => (
          <a key={r.code} href={`#${r.slug}`} className="flex gap-3 p-3 hover:bg-[var(--surface-subtle)]">
            <span className="font-mono text-xs font-bold text-[var(--accent)] pt-0.5 w-8 shrink-0">{r.code}</span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                {r.name}
                {learned.includes(r.code) && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" />}
              </span>
              <span className="block text-xs text-[var(--fg-muted)] mt-0.5">{r.oneLiner}</span>
              <span className="block text-xs mt-1">
                <span className="text-[var(--success)] font-medium">Main fix: </span>
                {r.prevent[0]}
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function RiskSection({ risk, learned, onToggle }: { risk: OwaspRisk; learned: boolean; onToggle: () => void }) {
  const [codeTab, setCodeTab] = useState<"bad" | "good">("bad");
  return (
    <section id={risk.slug} className="scroll-mt-32 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-5">
      {/* Title */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-mono font-bold text-[var(--accent)]">{risk.code}:2025</div>
          <h2 className="text-xl font-semibold tracking-tight">{risk.name}</h2>
          <p className="text-sm font-medium">{risk.oneLiner}</p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border shrink-0 cursor-pointer ${
            learned
              ? "border-[var(--success)] text-[var(--success)] bg-[var(--success-soft)]"
              : "border-[var(--border)] text-[var(--fg-muted)] bg-[var(--surface-subtle)]"
          }`}
        >
          {learned ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
          {learned ? "Learned" : "Mark learned"}
        </button>
      </div>

      {/* Analogy + explanation */}
      <div className="rounded-xl bg-[var(--warning-soft)] border border-[var(--warning)]/40 p-3.5 flex gap-2.5">
        <Lightbulb className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed">
          <span className="font-semibold">Think of it like this: </span>
          {risk.analogy}
        </p>
      </div>
      <p className="text-sm text-[var(--fg-muted)] leading-relaxed">{risk.explanation}</p>

      {/* Diagram */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">See it happen</h3>
        <AttackDiagram actors={risk.actors} attackFlow={risk.attackFlow} fixedFlow={risk.fixedFlow} title={risk.name} />
      </div>

      {/* Code */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">In code</h3>
          <div className="inline-flex rounded-lg border border-[var(--border)] p-0.5 bg-[var(--surface-subtle)]">
            <button
              type="button"
              onClick={() => setCodeTab("bad")}
              className={`text-xs font-medium px-2.5 py-1 rounded-md cursor-pointer ${codeTab === "bad" ? "bg-[var(--danger)] text-white" : "text-[var(--fg-muted)]"}`}
            >
              Vulnerable
            </button>
            <button
              type="button"
              onClick={() => setCodeTab("good")}
              className={`text-xs font-medium px-2.5 py-1 rounded-md cursor-pointer ${codeTab === "good" ? "bg-[var(--success)] text-white" : "text-[var(--fg-muted)]"}`}
            >
              Fixed
            </button>
          </div>
        </div>
        <pre
          className="text-xs leading-relaxed rounded-xl p-3.5 overflow-x-auto font-mono border-l-4"
          style={{
            whiteSpace: "pre",
            wordBreak: "normal",
            background: "var(--code-bg)",
            color: "var(--code-fg)",
            borderLeftColor: codeTab === "bad" ? "var(--danger)" : "var(--success)"
          }}
        >
          <code>{codeTab === "bad" ? risk.vulnerableCode : risk.fixedCode}</code>
        </pre>
      </div>

      {/* Test + prevent */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border)] p-3.5 space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Search className="w-4 h-4 text-[var(--accent)]" /> How to test your own apps
          </h3>
          <ul className="space-y-1.5 text-sm">
            {risk.howToTest.map((t) => (
              <li key={t} className="flex gap-2">
                <span className="text-[var(--accent)]">›</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-[var(--border)] p-3.5 space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <ListChecks className="w-4 h-4 text-[var(--success)]" /> How to prevent it
          </h3>
          <ul className="space-y-1.5 text-sm">
            {risk.prevent.map((t) => (
              <li key={t} className="flex gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Practice + interview */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--border)] p-3.5 space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4 text-[var(--accent)]" /> Practise
          </h3>
          {risk.practice.map((p) => (
            <a key={p.url} href={p.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm text-[var(--accent)] hover:underline">
              <ExternalLink className="w-3.5 h-3.5 shrink-0" /> {p.label}
            </a>
          ))}
        </div>
        <details className="rounded-xl border border-[var(--border)] p-3.5 group">
          <summary className="text-sm font-semibold flex items-center gap-1.5 cursor-pointer list-none">
            <MessageSquareCode className="w-4 h-4 text-[var(--accent)]" /> Interview question
            <span className="ml-auto text-xs font-normal text-[var(--fg-muted)] group-open:hidden">Tap to reveal answer</span>
          </summary>
          <p className="text-sm font-medium mt-2">{risk.interview.q}</p>
          <p className="text-sm text-[var(--fg-muted)] mt-2 leading-relaxed">{risk.interview.a}</p>
        </details>
        <p className="sm:col-span-2 text-xs text-[var(--fg-muted)] -mt-1">Try answering out loud before you open the model answer.</p>
      </div>
    </section>
  );
}

function Quiz() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const finished = i >= OWASP_RISKS.length;
  const r = OWASP_RISKS[i];

  return (
    <section id="quiz" className="scroll-mt-32 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <BookOpenCheck className="w-5 h-5 text-[var(--accent)]" /> Check yourself
        </h2>
        <span className="text-xs text-[var(--fg-muted)] tabular-nums">
          {finished ? "Done" : `Question ${i + 1}/10`} · Score {score}
        </span>
      </div>

      {finished ? (
        <div className="space-y-3">
          <p className="text-sm">
            You scored <strong>{score}/10</strong>.{" "}
            {score >= 8 ? "Great work. You know the Top 10 well." : "Review the risks you missed, then try again."}
          </p>
          <button
            type="button"
            onClick={() => {
              setI(0);
              setScore(0);
              setPicked(null);
            }}
            className="text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-mono text-[var(--accent)]">
            {r.code} · {r.name}
          </p>
          <p className="text-sm font-medium">{r.quiz.q}</p>
          <div className="grid gap-2">
            {r.quiz.options.map((o, idx) => {
              const isAnswer = idx === r.quiz.answer;
              const show = picked !== null;
              return (
                <button
                  key={o}
                  type="button"
                  disabled={show}
                  onClick={() => {
                    setPicked(idx);
                    if (isAnswer) setScore((s) => s + 1);
                  }}
                  className={`text-left text-sm px-3 py-2.5 rounded-lg border cursor-pointer disabled:cursor-default ${
                    show && isAnswer
                      ? "border-[var(--success)] bg-[var(--success-soft)]"
                      : show && idx === picked
                        ? "border-[var(--danger)] bg-[var(--danger-soft)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)]"
                  }`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed">
                <strong className={picked === r.quiz.answer ? "text-[var(--success)]" : "text-[var(--danger)]"}>
                  {picked === r.quiz.answer ? "Correct. " : "Not quite. "}
                </strong>
                {r.quiz.why}
              </p>
              <button
                type="button"
                onClick={() => {
                  setI((n) => n + 1);
                  setPicked(null);
                }}
                className="text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] cursor-pointer"
              >
                {i === OWASP_RISKS.length - 1 ? "See score" : "Next question"}
              </button>
            </div>
          )}
        </div>
      )}
      <div className="flex items-center gap-1.5 text-xs text-[var(--fg-muted)]">
        <Shield className="w-3.5 h-3.5" /> Only test apps you own or have written permission to test.
      </div>
    </section>
  );
}
