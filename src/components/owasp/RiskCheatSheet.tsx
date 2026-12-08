"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Bot,
  Check,
  CheckCircle2,
  Circle,
  Cloud,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  FlaskConical,
  Globe,
  KeyRound,
  Layers,
  Lightbulb,
  ListChecks,
  MessageSquareCode,
  Package,
  ScrollText,
  Search,
  Server,
  Shield,
  Webhook,
  Wrench
} from "lucide-react";
import type { Hotspot, OwaspRisk } from "@/data/owasp";
import { LearnShell, readJSON, writeJSON } from "@/components/learn/LearnShell";
import { AttackDiagram } from "./AttackDiagram";

export interface CheatSheetConfig {
  href: string;
  title: string;
  edition: string;
  sourceUrl: string;
  sourceLabel: string;
  heading: string;
  intro: string[];
  mapHeading: string;
  mapIntro: string;
  risks: OwaspRisk[];
  hotspots: Hotspot[];
  storageKey: string;
  codeIntro?: string;
}

export function RiskCheatSheet({ config }: { config: CheatSheetConfig }) {
  const { risks, storageKey } = config;
  const [learned, setLearned] = useState<string[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLearned(readJSON<string[]>(storageKey, []));
  }, [storageKey]);

  const toggleLearned = (code: string) => {
    setLearned((prev) => {
      const next = prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code];
      writeJSON(storageKey, next);
      return next;
    });
  };

  const subNav = (
    <nav
      aria-label="Jump to risk"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex gap-1.5 overflow-x-auto whitespace-nowrap"
    >
      {risks.map((r) => (
        <a
          key={r.code}
          href={`#${r.slug}`}
          className={`inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-lg border shrink-0 transition-colors ${
            learned.includes(r.code)
              ? "border-[var(--success-border)] text-[var(--success)] bg-[var(--success-soft)]"
              : "border-[var(--border)] text-[var(--fg-muted)] bg-[var(--surface)] hover:text-[var(--fg)] hover:border-[var(--border-strong)]"
          }`}
        >
          {r.code}
        </a>
      ))}
      <a
        href="#quiz"
        className="text-xs font-semibold px-3 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-strong)] shrink-0 hover:bg-[var(--accent)] hover:text-white transition-colors"
      >
        Quiz
      </a>
    </nav>
  );

  const badge = (
    <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-strong)] tabular-nums">
      Learned {learned.length}/{risks.length}
    </span>
  );

  return (
    <LearnShell title={config.title} current={config.href} badge={badge} subNav={subNav}>
      <Intro config={config} />
      <AppMap config={config} />
      <QuickReference risks={risks} learned={learned} />
      {risks.map((r) => (
        <RiskSection
          key={r.code}
          risk={r}
          edition={config.edition}
          learned={learned.includes(r.code)}
          onToggle={() => toggleLearned(r.code)}
        />
      ))}
      <Quiz risks={risks} />
      <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
        Category names and order follow the official{" "}
        <a
          className="text-[var(--accent)] hover:underline"
          href={config.sourceUrl}
          target="_blank"
          rel="noreferrer"
        >
          {config.sourceLabel}
        </a>
        . Explanations, examples and diagrams are simplified for learning. Only ever test apps you
        own or have written permission to test.
      </p>
    </LearnShell>
  );
}

function Intro({ config }: { config: CheatSheetConfig }) {
  return (
    <section className="relative overflow-hidden rounded-2xl card-surface">
      <div aria-hidden className="absolute inset-0 hero-grid-bg opacity-55 pointer-events-none" />
      <div className="relative p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
          Field Guide Overview
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--fg)]">
          {config.heading}
        </h2>
        <div className="space-y-2.5 max-w-3xl">
          {config.intro.map((p) => (
            <p key={p} className="text-sm sm:text-[15px] text-[var(--fg-muted)] leading-relaxed">
              {p}
            </p>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {[
            ["01", "Plain English + everyday analogy"],
            ["02", "Clickable, animated attack diagram"],
            ["03", config.codeIntro ?? "Vulnerable vs fixed code"],
            ["04", "Testing steps, prevention & interview Q"]
          ].map(([n, t]) => (
            <div
              key={n}
              className="rounded-xl bg-[var(--surface)]/90 border border-[var(--border)] p-3.5 space-y-1"
            >
              <span className="font-mono text-xs font-bold text-[var(--accent)]">{n}</span>
              <div className="text-xs sm:text-[13px] font-medium text-[var(--fg)] leading-snug">
                {t}
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-[var(--fg-muted)]">
          Tip: inside each sequence diagram, click{" "}
          <strong className="text-[var(--fg)]">Play</strong> to watch the exploit, then switch to{" "}
          <strong className="text-[var(--fg)]">With the fix</strong> to see the defense block it.
        </p>
      </div>
    </section>
  );
}

function getHotspotIcon(id: string) {
  switch (id) {
    case "browser":
    case "input":
      return Globe;
    case "server":
    case "endpoints":
      return Server;
    case "db":
    case "data":
      return Database;
    case "packages":
    case "supply":
      return Package;
    case "cloud":
    case "inventory":
      return Cloud;
    case "logs":
      return ScrollText;
    case "gateway":
    case "context":
      return KeyRound;
    case "business":
    case "training":
      return Cpu;
    case "outbound":
      return Webhook;
    case "tools":
      return Wrench;
    case "output":
      return Bot;
    default:
      return Layers;
  }
}

function AppMap({ config }: { config: CheatSheetConfig }) {
  return (
    <section className="rounded-2xl border border-[var(--border)] overflow-hidden shadow-[var(--shadow-sm)]">
      <div className="px-5 sm:px-6 py-4 bg-[var(--surface)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            Architecture Attack Surface Map
          </div>
          <h2 className="text-lg font-semibold tracking-tight">{config.mapHeading}</h2>
          <p className="text-xs sm:text-sm text-[var(--fg-muted)] mt-0.5">
            {config.mapIntro} Click any risk chip to jump directly to its interactive walkthrough.
          </p>
        </div>
        <span className="text-xs font-mono text-[var(--fg-muted)] px-2.5 py-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)]">
          {config.hotspots.length} surface zones &middot; {config.risks.length} risks
        </span>
      </div>

      {/* Dark Blueprint Topology Grid */}
      <div
        className="relative p-5 sm:p-6"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(244,63,94,0.1), transparent 70%), radial-gradient(ellipse 70% 60% at 85% 100%, rgba(59,130,246,0.12), transparent 70%), #090d16"
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            backgroundImage: "radial-gradient(rgba(148,163,184,0.28) 1px, transparent 1px)",
            backgroundSize: "18px 18px"
          }}
        />

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {config.hotspots.map((h, idx) => {
            const risks = config.risks.filter((r) => r.hotspot === h.id);
            const Icon = getHotspotIcon(h.id);
            const heatColor =
              risks.length >= 3
                ? "#fb7185"
                : risks.length >= 2
                  ? "#fbbf24"
                  : risks.length === 1
                    ? "#60a5fa"
                    : "#34d399";

            return (
              <div
                key={h.id}
                className="relative rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors"
                style={{
                  backgroundColor: "rgba(15, 22, 36, 0.88)",
                  borderColor:
                    risks.length >= 2 ? "rgba(251,113,133,0.34)" : "rgba(148,163,184,0.2)"
                }}
              >
                {/* Top heat accent bar */}
                <div
                  className="absolute top-0 left-4 right-4 h-[2.5px] rounded-b-full"
                  style={{ backgroundColor: heatColor, opacity: 0.75 }}
                />

                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center border shrink-0"
                        style={{
                          backgroundColor: "rgba(255,255,255,0.04)",
                          borderColor: "rgba(148,163,184,0.2)",
                          color: heatColor
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                          ZONE 0{idx + 1}
                        </div>
                        <div className="text-sm font-semibold text-slate-100 leading-tight">
                          {h.label}
                        </div>
                      </div>
                    </div>

                    <span
                      className="text-[10.5px] font-mono font-semibold px-2 py-0.5 rounded-full border shrink-0"
                      style={{
                        color: heatColor,
                        borderColor: `${heatColor}55`,
                        backgroundColor: `${heatColor}18`
                      }}
                    >
                      {risks.length} {risks.length === 1 ? "risk" : "risks"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{h.detail}</p>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
                  {risks.length ? (
                    risks.map((r) => (
                      <a
                        key={r.code}
                        href={`#${r.slug}`}
                        title={r.name}
                        className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-400/35 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-colors"
                      >
                        <span>{r.code}</span>
                        <ArrowRight className="w-2.5 h-2.5 opacity-75" />
                      </a>
                    ))
                  ) : (
                    <span className="text-[11px] text-slate-400 leading-snug">{h.fallback}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function QuickReference({ risks, learned }: { risks: OwaspRisk[]; learned: string[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight">Quick Reference Index</h2>
      <div className="rounded-2xl card-surface divide-y divide-[var(--border)] overflow-hidden">
        {risks.map((r) => (
          <a
            key={r.code}
            href={`#${r.slug}`}
            className="group flex items-start gap-4 p-4 hover:bg-[var(--surface-hover)] transition-colors"
          >
            <span className="font-mono text-xs font-bold px-2 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] shrink-0 mt-0.5">
              {r.code}
            </span>
            <span className="min-w-0 flex-1 space-y-1">
              <span className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                {r.name}
                {learned.includes(r.code) && (
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                )}
              </span>
              <span className="block text-xs sm:text-[13px] text-[var(--fg-muted)]">
                {r.oneLiner}
              </span>
              <span className="block text-xs pt-0.5">
                <span className="text-[var(--success)] font-semibold">Primary Fix: </span>
                <span className="text-[var(--fg-secondary)]">{r.prevent[0]}</span>
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-[var(--fg-muted)] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
          </a>
        ))}
      </div>
    </section>
  );
}

function RiskSection({
  risk,
  edition,
  learned,
  onToggle
}: {
  risk: OwaspRisk;
  edition: string;
  learned: boolean;
  onToggle: () => void;
}) {
  const [codeTab, setCodeTab] = useState<"bad" | "good">("bad");
  const [copied, setCopied] = useState(false);

  const currentCode = codeTab === "bad" ? risk.vulnerableCode : risk.fixedCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <section
      id={risk.slug}
      className="scroll-mt-32 rounded-2xl card-surface p-5 sm:p-7 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent-border)]">
              {risk.code}:{edition}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--fg)]">
            {risk.name}
          </h2>
          <p className="text-sm sm:text-[15px] font-medium text-[var(--fg-secondary)]">
            {risk.oneLiner}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border shrink-0 transition-colors cursor-pointer ${
            learned
              ? "border-[var(--success-border)] text-[var(--success)] bg-[var(--success-soft)]"
              : "border-[var(--border-strong)] text-[var(--fg-secondary)] bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
          }`}
        >
          {learned ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
          {learned ? "Learned" : "Mark learned"}
        </button>
      </div>

      {/* Analogy + Deep Dive */}
      <div className="space-y-3.5">
        <div className="rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-border)] p-4 flex gap-3">
          <Lightbulb className="w-4.5 h-4.5 text-[var(--warning)] shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed text-[var(--fg)]">
            <span className="font-semibold">Mental model: </span>
            {risk.analogy}
          </p>
        </div>
        <p className="text-sm sm:text-[15px] text-[var(--fg-muted)] leading-relaxed">
          {risk.explanation}
        </p>
      </div>

      {/* Animated Attack Diagram */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
          Interactive Attack Walkthrough
        </h3>
        <AttackDiagram
          actors={risk.actors}
          attackFlow={risk.attackFlow}
          fixedFlow={risk.fixedFlow}
          title={risk.name}
        />
      </div>

      {/* IDE Code Diff Switcher */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
            In Code: Vulnerable vs Hardened
          </h3>
          <div className="inline-flex rounded-xl border border-[var(--border)] p-1 bg-[var(--surface-subtle)]">
            <button
              type="button"
              onClick={() => setCodeTab("bad")}
              className={`text-xs font-semibold px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                codeTab === "bad"
                  ? "bg-[var(--danger)] text-white shadow-xs"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              Vulnerable
            </button>
            <button
              type="button"
              onClick={() => setCodeTab("good")}
              className={`text-xs font-semibold px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                codeTab === "good"
                  ? "bg-[var(--success)] text-white shadow-xs"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              Fixed
            </button>
          </div>
        </div>

        <div
          className="rounded-xl overflow-hidden border"
          style={{
            backgroundColor: "var(--code-bg)",
            borderColor: codeTab === "bad" ? "var(--danger-border)" : "var(--success-border)"
          }}
        >
          <div
            className="flex items-center justify-between px-4 py-2 border-b"
            style={{ backgroundColor: "var(--code-header)", borderColor: "var(--code-border)" }}
          >
            <span
              className={`text-[11px] font-mono font-semibold ${
                codeTab === "bad" ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {codeTab === "bad" ? "vulnerable.ts" : "hardened.ts"}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre
            className="text-xs sm:text-[13px] leading-relaxed p-4 overflow-x-auto font-mono"
            style={{
              whiteSpace: "pre",
              wordBreak: "normal",
              color: "var(--code-fg)"
            }}
          >
            <code>{currentCode}</code>
          </pre>
        </div>
      </div>

      {/* Test + Prevent */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-2.5">
          <h3 className="text-sm font-semibold flex items-center gap-2 text-[var(--fg)]">
            <Search className="w-4 h-4 text-[var(--accent)]" /> How to Test Your Own Apps
          </h3>
          <ul className="space-y-2 text-xs sm:text-[13.5px] text-[var(--fg-secondary)] leading-relaxed">
            {risk.howToTest.map((t) => (
              <li key={t} className="flex gap-2">
                <span className="text-[var(--accent)] font-bold">&rsaquo;</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-2.5">
          <h3 className="text-sm font-semibold flex items-center gap-2 text-[var(--fg)]">
            <ListChecks className="w-4 h-4 text-[var(--success)]" /> How to Prevent It
          </h3>
          <ul className="space-y-2 text-xs sm:text-[13.5px] text-[var(--fg-secondary)] leading-relaxed">
            {risk.prevent.map((t) => (
              <li key={t} className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Practice + Interview */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-2.5">
          <h3 className="text-sm font-semibold flex items-center gap-2 text-[var(--fg)]">
            <FlaskConical className="w-4 h-4 text-[var(--accent)]" /> Hands-On Practice
          </h3>
          <div className="space-y-2">
            {risk.practice.map((p) => (
              <a
                key={p.url}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" /> {p.label}
              </a>
            ))}
          </div>
        </div>

        <details className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 group">
          <summary className="text-sm font-semibold flex items-center gap-2 cursor-pointer list-none text-[var(--fg)]">
            <MessageSquareCode className="w-4 h-4 text-[var(--accent)]" /> Interview Question
            <span className="ml-auto text-xs font-medium text-[var(--accent)] group-open:hidden">
              Reveal answer
            </span>
          </summary>
          <p className="text-sm font-semibold text-[var(--fg)] mt-3">{risk.interview.q}</p>
          <p className="text-sm text-[var(--fg-secondary)] mt-2 leading-relaxed">
            {risk.interview.a}
          </p>
        </details>
      </div>
    </section>
  );
}

function Quiz({ risks }: { risks: OwaspRisk[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const finished = i >= risks.length;
  const r = risks[i];

  return (
    <section id="quiz" className="scroll-mt-32 rounded-2xl card-surface p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight flex items-center gap-2">
          <BookOpenCheck className="w-5 h-5 text-[var(--accent)]" /> Knowledge Check
        </h2>
        <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-secondary)] tabular-nums">
          {finished ? "Completed" : `Question ${i + 1}/${risks.length}`} &middot; Score {score}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-[var(--surface-hover)] overflow-hidden">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${(Math.min(i, risks.length) / risks.length) * 100}%` }}
        />
      </div>

      {finished ? (
        <div className="space-y-4 py-2">
          <p className="text-base text-[var(--fg)]">
            You scored <strong className="font-mono text-[var(--accent)]">{score}/{risks.length}</strong>.{" "}
            {score >= Math.ceil(risks.length * 0.8)
              ? "Strong command of this risk list."
              : "Review the categories you missed above, then try again."}
          </p>
          <button
            type="button"
            onClick={() => {
              setI(0);
              setScore(0);
              setPicked(null);
            }}
            className="text-sm font-semibold px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            Retake Quiz
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs font-mono font-semibold text-[var(--accent)]">
            {r.code} &middot; {r.name}
          </div>
          <p className="text-base font-semibold text-[var(--fg)] leading-snug">{r.quiz.q}</p>
          <div className="grid gap-2.5">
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
                  className={`text-left text-sm px-4 py-3 rounded-xl border transition-all cursor-pointer disabled:cursor-default ${
                    show && isAnswer
                      ? "border-[var(--success)] bg-[var(--success-soft)] text-[var(--fg)] font-medium"
                      : show && idx === picked
                        ? "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--fg)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-3 owasp-step-in">
              <p className="text-sm leading-relaxed text-[var(--fg-secondary)]">
                <strong
                  className={
                    picked === r.quiz.answer ? "text-[var(--success)]" : "text-[var(--danger)]"
                  }
                >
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
                className="text-xs font-semibold px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                {i === risks.length - 1 ? "View Final Score" : "Next Question →"}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-1.5 text-xs text-[var(--fg-muted)] pt-2 border-t border-[var(--border)]">
        <Shield className="w-3.5 h-3.5" /> Only test apps you own or have written permission to test.
      </div>
    </section>
  );
}
