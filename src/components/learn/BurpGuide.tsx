"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Keyboard,
  ListChecks,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert
} from "lucide-react";
import {
  BURP_CHECKLIST,
  BURP_LESSONS,
  BURP_SHORTCUTS,
  type BurpFrame,
  type BurpLesson,
  type BurpTab
} from "@/data/burpGuide";
import { AttackDiagram } from "@/components/owasp/AttackDiagram";
import { LearnShell } from "./LearnShell";

const TABS: BurpTab[] = ["Dashboard", "Target", "Proxy", "Intruder", "Repeater", "Decoder", "Extensions"];
const STEP_MS = 4200;

export function BurpGuide() {
  const subNav = (
    <nav
      aria-label="Lessons"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex gap-1.5 overflow-x-auto whitespace-nowrap"
    >
      <a
        href="#how"
        className="text-xs font-medium px-3 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] shrink-0"
      >
        How it works
      </a>
      {BURP_LESSONS.map((l) => (
        <a
          key={l.id}
          href={`#${l.id}`}
          className="text-xs font-medium px-3 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] shrink-0"
        >
          {l.title.split(".")[0]}. {l.short}
        </a>
      ))}
      <a
        href="#checklist"
        className="text-xs font-semibold px-3 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-strong)] shrink-0"
      >
        Checklist
      </a>
    </nav>
  );

  return (
    <LearnShell title="Burp Suite Guide" current="/burp-guide" subNav={subNav}>
      <section className="relative overflow-hidden rounded-2xl card-surface">
        <div aria-hidden className="absolute inset-0 hero-grid-bg opacity-55 pointer-events-none" />
        <div className="relative p-6 sm:p-8 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            Interactive Tool Walkthrough
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--fg)]">
            Burp Suite, one click at a time
          </h2>
          <p className="text-sm sm:text-[15px] text-[var(--fg-muted)] leading-relaxed max-w-3xl">
            Burp Suite sits between your browser and the website so you can inspect every request,
            pause it, modify it, and replay it. Each lesson below simulates the live Burp interface:
            press Play or Next to watch the exact workflow.
          </p>
          <div className="rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] p-3.5 flex gap-2.5 text-xs sm:text-sm text-[var(--fg)]">
            <ShieldAlert className="w-4.5 h-4.5 text-[var(--danger)] shrink-0 mt-0.5" />
            <span>
              Only test apps you own, PortSwigger&apos;s labs, or systems you have written
              permission to test. Testing other sites without permission is illegal in Canada
              (Criminal Code s. 342.1).
            </span>
          </div>
        </div>
      </section>

      <section id="how" className="scroll-mt-32 rounded-2xl card-surface p-5 sm:p-7 space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight">
            How Burp works: the man in the middle (on purpose)
          </h2>
          <p className="text-sm text-[var(--fg-muted)] mt-0.5">
            Compare a direct request with traffic routed through the Burp proxy.
          </p>
        </div>
        <AttackDiagram
          title="How Burp works"
          actors={[
            { id: "browser", label: "Your browser" },
            { id: "tool", label: "Burp proxy" },
            { id: "server", label: "Your app" }
          ]}
          attackFlow={[
            { from: "browser", to: "server", text: "Normally, your browser sends requests straight to the app." },
            { from: "server", to: "browser", text: "The app replies. You only ever see the finished page, not the raw request." }
          ]}
          fixedFlow={[
            { from: "browser", to: "tool", text: "With Burp, every request goes to Burp first." },
            { from: "tool", to: "tool", text: "Burp records it, and can pause it so you can read or edit it.", tone: "good" },
            { from: "tool", to: "server", text: "You forward it (changed or not) to the app." },
            { from: "server", to: "tool", text: "The response comes back through Burp too, and is recorded." },
            { from: "tool", to: "browser", text: "Your browser shows the page as usual." }
          ]}
          labels={{
            first: "Without Burp",
            second: "With Burp",
            firstHint: "Press Play to see a normal request.",
            secondHint: "Now watch the same request passing through Burp.",
            cta: "Now see it through Burp"
          }}
        />
      </section>

      {BURP_LESSONS.map((l) => (
        <Lesson key={l.id} lesson={l} />
      ))}

      <section id="checklist" className="scroll-mt-32 grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl card-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-[var(--accent)]" /> Test your own app in 10 steps
          </h2>
          <ol className="space-y-2.5 text-sm text-[var(--fg-secondary)]">
            {BURP_CHECKLIST.map((c, i) => (
              <li key={c} className="flex gap-2.5 leading-relaxed">
                <span className="font-mono text-xs font-bold text-[var(--accent)] pt-0.5 w-5 shrink-0">
                  {i + 1}.
                </span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl card-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[var(--accent)]" /> Handy shortcuts
          </h2>
          <div className="divide-y divide-[var(--border)] text-sm">
            {BURP_SHORTCUTS.map(([k, v]) => (
              <div key={k} className="flex justify-between items-center gap-3 py-2.5">
                <kbd className="font-mono text-xs font-semibold px-2 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] h-fit text-[var(--fg)]">
                  {k}
                </kbd>
                <span className="text-right text-[var(--fg-secondary)]">{v}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
            Shortcuts can differ by version; check Settings &rarr; User interface &rarr; Hotkeys.
            Practise everything here in{" "}
            <a
              className="text-[var(--accent)] hover:underline"
              href="https://portswigger.net/web-security"
              target="_blank"
              rel="noreferrer"
            >
              PortSwigger&apos;s free Web Security Academy
            </a>
            .
          </p>
        </div>
      </section>
    </LearnShell>
  );
}

function Lesson({ lesson }: { lesson: BurpLesson }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = lesson.frames.length;
  const last = i >= total - 1;
  const isPlaying = playing && !last;
  const frame = lesson.frames[i];

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => setI((n) => Math.min(total - 1, n + 1)), STEP_MS);
    return () => clearTimeout(t);
  }, [isPlaying, i, total]);

  return (
    <section id={lesson.id} className="scroll-mt-32 rounded-2xl card-surface p-5 sm:p-7 space-y-5">
      <div className="space-y-1.5">
        <span className="inline-block text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent-border)]">
          {lesson.tool}
        </span>
        <h2 className="text-xl font-semibold tracking-tight text-[var(--fg)]">{lesson.title}</h2>
        <p className="text-sm text-[var(--fg-muted)]">{lesson.goal}</p>
      </div>

      <BurpWindow frame={frame} key={`${lesson.id}-${i}`} />

      <div
        className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 text-sm leading-relaxed"
        aria-live="polite"
      >
        <span className="font-mono text-xs font-bold uppercase text-[var(--accent-strong)] mr-2">
          Step {i + 1}/{total}
        </span>
        <span className="text-[var(--fg)]">{frame.caption}</span>
        {frame.tip && (
          <span className="block mt-1.5 text-xs text-[var(--fg-secondary)]">
            <strong className="text-[var(--fg)]">Tip:</strong> {frame.tip}
          </span>
        )}
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          disabled={i === 0}
          onClick={() => {
            setPlaying(false);
            setI((n) => Math.max(0, n - 1));
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] disabled:opacity-40 hover:bg-[var(--surface-hover)] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          onClick={() => {
            if (last) {
              setI(0);
              setPlaying(true);
            } else setPlaying(!isPlaying);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shadow-xs cursor-pointer"
        >
          {last ? (
            <RotateCcw className="w-4 h-4" />
          ) : isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          {last ? "Replay" : isPlaying ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          disabled={last}
          onClick={() => {
            setPlaying(false);
            setI((n) => Math.min(total - 1, n + 1));
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] disabled:opacity-40 hover:bg-[var(--surface-hover)] cursor-pointer"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex justify-center gap-1.5" aria-hidden>
        {lesson.frames.map((_, n) => (
          <button
            key={n}
            type="button"
            tabIndex={-1}
            onClick={() => {
              setPlaying(false);
              setI(n);
            }}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              n === i ? "w-7 bg-[var(--accent)]" : "w-2 bg-[var(--border-strong)] hover:bg-[var(--fg-muted)]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

function Highlight({ text, mark }: { text: string; mark?: string }) {
  if (!mark || !text.includes(mark)) return <>{text}</>;
  const [a, ...rest] = text.split(mark);
  return (
    <>
      {a}
      <mark className="burp-mark rounded px-0.5">{mark}</mark>
      {rest.join(mark)}
    </>
  );
}

function Code({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="min-w-0 flex-1">
      {label && <div className="text-[11px] font-semibold text-[var(--fg-muted)] mb-1.5">{label}</div>}
      <pre
        className="text-[12px] leading-relaxed rounded-xl p-3.5 overflow-x-auto font-mono min-h-[120px] border"
        style={{
          background: "var(--code-bg)",
          color: "var(--code-fg)",
          borderColor: "var(--code-border)",
          whiteSpace: "pre",
          wordBreak: "normal"
        }}
      >
        <code>{children}</code>
      </pre>
    </div>
  );
}

function PressButton({
  label,
  pressed,
  tone = "neutral"
}: {
  label: string;
  pressed: boolean;
  tone?: "neutral" | "accent" | "warning";
}) {
  const base =
    tone === "accent"
      ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]"
      : tone === "warning"
        ? "bg-[var(--warning)] text-white border-[var(--warning)]"
        : "bg-[var(--surface)] text-[var(--fg)] border-[var(--border-strong)]";
  return (
    <span
      className={`relative inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${base} ${
        pressed ? "burp-press" : ""
      }`}
    >
      {pressed && (
        <MousePointerClick className="w-3.5 h-3.5 absolute -right-3 -bottom-3 text-[var(--danger)] burp-cursor" />
      )}
      {label}
    </span>
  );
}

function BurpWindow({ frame }: { frame: BurpFrame }) {
  const p = frame.panel;
  return (
    <div className="rounded-2xl border border-[var(--border-strong)] overflow-hidden bg-[var(--surface-subtle)] shadow-[var(--shadow-sm)] burp-fade">
      {/* Window Title Bar */}
      <div className="flex items-center gap-1.5 px-3.5 py-2 bg-[var(--surface)] border-b border-[var(--border)]">
        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-[11px] font-mono text-[var(--fg-muted)] truncate">
          Burp Suite Community Edition (simulated)
        </span>
      </div>
      {/* Tabs */}
      <div className="flex gap-0.5 px-2.5 pt-1.5 overflow-x-auto whitespace-nowrap bg-[var(--surface)] border-b border-[var(--border)]">
        {TABS.map((t) => (
          <span
            key={t}
            className={`text-[11px] px-2.5 py-1.5 rounded-t-lg border-b-2 ${
              t === frame.tab
                ? "border-[#ff6633] text-[var(--fg)] font-semibold bg-[var(--surface-subtle)]"
                : "border-transparent text-[var(--fg-muted)]"
            }`}
          >
            {t}
          </span>
        ))}
      </div>

      <div className="p-4 space-y-3 min-h-[220px]">
        {p.kind === "browser" && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="px-3 py-1.5 border-b border-[var(--border)] text-[11px] font-mono text-[var(--fg-muted)] bg-[var(--surface-subtle)]">
              {p.url}
            </div>
            <div className="p-4 space-y-2 text-sm">
              {p.page.map((l, n) => (
                <div key={l} className={n === 0 ? "font-semibold" : "text-[var(--fg-muted)]"}>
                  {l}
                </div>
              ))}
              {p.button && <PressButton label={p.button} pressed tone="accent" />}
            </div>
          </div>
        )}

        {p.kind === "intercept" && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <PressButton label="Forward" pressed={p.press === "Forward"} />
              <PressButton label="Drop" pressed={p.press === "Drop"} />
              <PressButton
                label={p.on ? "Intercept is on" : "Intercept is off"}
                pressed={p.press === "toggle"}
                tone={p.on ? "warning" : "neutral"}
              />
              <PressButton
                label="Open browser"
                pressed={p.press === "Open browser"}
                tone="accent"
              />
            </div>
            {p.request ? (
              <Code label="Intercepted request (paused)">
                <Highlight text={p.request} mark={frame.highlight} />
              </Code>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-7 text-center text-xs text-[var(--fg-muted)]">
                {p.on
                  ? "Waiting for the browser to send a request…"
                  : "Intercept is off: requests pass straight through (and are still logged)."}
              </div>
            )}
          </>
        )}

        {p.kind === "history" && (
          <div className="relative rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
            <table className="w-full text-[11.5px]">
              <thead className="text-[var(--fg-muted)] bg-[var(--surface-subtle)]">
                <tr>
                  <th className="text-left px-2.5 py-2">#</th>
                  <th className="text-left px-2.5 py-2">Method</th>
                  <th className="text-left px-2.5 py-2">Host</th>
                  <th className="text-left px-2.5 py-2">Path</th>
                  <th className="text-left px-2.5 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {p.rows.map((r, n) => (
                  <tr
                    key={n}
                    className={`border-t border-[var(--border)] ${
                      n === p.selected ? "bg-[#ff6633]/15" : ""
                    } ${r.inScope ? "" : "text-[var(--fg-muted)]"}`}
                  >
                    <td className="px-2.5 py-2 font-mono">{n + 1}</td>
                    <td className="px-2.5 py-2 font-mono">{r.method}</td>
                    <td className="px-2.5 py-2 whitespace-nowrap">
                      {r.host}
                      {r.inScope && (
                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-[var(--success-soft)] text-[var(--success)] font-medium">
                          scope
                        </span>
                      )}
                    </td>
                    <td className="px-2.5 py-2 font-mono whitespace-nowrap">{r.path}</td>
                    <td className="px-2.5 py-2 font-mono">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {p.menu && p.selected !== undefined && (
              <div className="absolute right-2.5 bottom-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-lg text-[11.5px] overflow-hidden burp-fade">
                <div className="px-3 py-1.5 text-[var(--fg-muted)] border-b border-[var(--border)]">
                  Right-click menu
                </div>
                <div className="px-3 py-2 font-semibold bg-[#ff6633]/15 flex items-center gap-1.5">
                  <MousePointerClick className="w-3.5 h-3.5 text-[var(--danger)]" />
                  {p.menu}
                </div>
              </div>
            )}
          </div>
        )}

        {p.kind === "repeater" && (
          <>
            <div className="flex items-center gap-2.5">
              <PressButton label="Send" pressed={p.press === "Send"} tone="accent" />
              <span className="text-[11px] text-[var(--fg-muted)]">
                Edit the request, then click Send.
              </span>
            </div>
            <div className="flex flex-col md:flex-row gap-3">
              <Code label="Request">
                <Highlight text={p.request} mark={frame.highlight} />
              </Code>
              <Code label="Response">
                {p.response ? (
                  <Highlight text={p.response} mark={frame.highlight} />
                ) : (
                  <span className="opacity-50">(not sent yet)</span>
                )}
              </Code>
            </div>
          </>
        )}

        {p.kind === "intruder" && (
          <>
            {p.request && (
              <Code label="Positions (§ marks the part that changes)">
                <Highlight text={p.request} mark={frame.highlight} />
              </Code>
            )}
            {p.payloads && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="text-[11px] font-semibold text-[var(--fg-muted)] mb-2">
                  Payloads (Simple list)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.payloads.map((x) => (
                    <span
                      key={x}
                      className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)]"
                    >
                      {x}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {p.results && (
              <>
                <PressButton
                  label="Start attack"
                  pressed={p.press === "Start attack"}
                  tone="accent"
                />
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
                  <table className="w-full text-[11.5px]">
                    <thead className="text-[var(--fg-muted)] bg-[var(--surface-subtle)]">
                      <tr>
                        <th className="text-left px-2.5 py-2">Payload</th>
                        <th className="text-left px-2.5 py-2">Status</th>
                        <th className="text-left px-2.5 py-2">Length</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.results.map((r, n) => (
                        <tr
                          key={n}
                          className={`border-t border-[var(--border)] burp-row ${
                            r.flag
                              ? r.status === 429
                                ? "bg-[var(--success-soft)]"
                                : "bg-[var(--danger-soft)]"
                              : ""
                          }`}
                          style={{ animationDelay: `${n * 0.25}s` }}
                        >
                          <td className="px-2.5 py-2 font-mono">{r.payload}</td>
                          <td className="px-2.5 py-2 font-mono font-semibold">{r.status}</td>
                          <td className="px-2.5 py-2 font-mono">{r.length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {p.kind === "decoder" && (
          <div className="space-y-2.5">
            <Code label="Input">
              <Highlight text={p.input} mark={frame.highlight} />
            </Code>
            {p.press && (
              <div className="flex flex-wrap gap-2">
                <PressButton label={p.press} pressed tone="accent" />
              </div>
            )}
            {p.output && (
              <Code label="Output">
                <Highlight text={p.output} mark={frame.highlight} />
              </Code>
            )}
          </div>
        )}

        {p.kind === "extensions" && (
          <div className="grid sm:grid-cols-2 gap-2.5">
            {p.items.map((x) => (
              <div
                key={x.name}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"
              >
                <div className="text-sm font-semibold">{x.name}</div>
                <div className="text-xs text-[var(--fg-muted)] mt-1 leading-relaxed">{x.what}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
