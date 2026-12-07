"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Keyboard, ListChecks, MousePointerClick, Pause, Play, RotateCcw, ShieldAlert } from "lucide-react";
import { BURP_CHECKLIST, BURP_LESSONS, BURP_SHORTCUTS, type BurpFrame, type BurpLesson, type BurpTab } from "@/data/burpGuide";
import { AttackDiagram } from "@/components/owasp/AttackDiagram";
import { LearnShell } from "./LearnShell";

const TABS: BurpTab[] = ["Dashboard", "Target", "Proxy", "Intruder", "Repeater", "Decoder", "Extensions"];
const STEP_MS = 4200;

export function BurpGuide() {
  const subNav = (
    <nav aria-label="Lessons" className="max-w-5xl mx-auto px-3 sm:px-6 py-2 flex gap-1.5 overflow-x-auto whitespace-nowrap">
      <a href="#how" className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] shrink-0">
        How it works
      </a>
      {BURP_LESSONS.map((l) => (
        <a key={l.id} href={`#${l.id}`} className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] shrink-0">
          {l.title.split(".")[0]}. {l.short}
        </a>
      ))}
      <a href="#checklist" className="text-xs font-semibold px-2.5 py-1 rounded-md border border-[var(--accent)] text-[var(--accent)] shrink-0">
        Checklist
      </a>
    </nav>
  );

  return (
    <LearnShell title="Burp Suite Guide" current="/burp-guide" subNav={subNav}>
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">Start here</p>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">Burp Suite, one click at a time</h2>
        <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
          Burp Suite sits between your browser and the website. It lets you see every request, pause it, change it and send it again. It&apos;s the main tool AppSec engineers and PortSwigger&apos;s labs use. Each lesson below is a simulated Burp screen: press Play or Next and watch what to click and what happens.
        </p>
        <div className="rounded-xl bg-[var(--danger-soft)] border border-[var(--danger)]/40 p-3 flex gap-2 text-sm">
          <ShieldAlert className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
          <span>
            Only test apps you own, PortSwigger&apos;s labs, or systems you have written permission to test. Testing other sites without permission is illegal in Canada (Criminal Code s. 342.1).
          </span>
        </div>
      </section>

      <section id="how" className="scroll-mt-32 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-3">
        <h2 className="text-lg font-semibold">How Burp works: the man in the middle (on purpose)</h2>
        <p className="text-sm text-[var(--fg-muted)]">Compare a normal request with one going through Burp.</p>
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

      <section id="checklist" className="scroll-mt-32 grid md:grid-cols-2 gap-4">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-[var(--accent)]" /> Test your own app in 10 steps
          </h2>
          <ol className="space-y-2 text-sm">
            {BURP_CHECKLIST.map((c, i) => (
              <li key={c} className="flex gap-2">
                <span className="font-mono text-xs font-bold text-[var(--accent)] pt-0.5 w-5 shrink-0">{i + 1}.</span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[var(--accent)]" /> Handy shortcuts
          </h2>
          <div className="divide-y divide-[var(--border)] text-sm">
            {BURP_SHORTCUTS.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2">
                <kbd className="font-mono text-xs px-1.5 py-0.5 rounded border border-[var(--border-strong)] bg-[var(--surface-subtle)] h-fit">{k}</kbd>
                <span className="text-right">{v}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--fg-muted)]">
            Shortcuts can differ by version; check Settings → User interface → Hotkeys. Practise everything here in{" "}
            <a className="underline" href="https://portswigger.net/web-security" target="_blank" rel="noreferrer">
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
    <section id={lesson.id} className="scroll-mt-32 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="space-y-1">
        <div className="text-xs font-mono font-bold text-[var(--accent)]">{lesson.tool}</div>
        <h2 className="text-xl font-semibold tracking-tight">{lesson.title}</h2>
        <p className="text-sm text-[var(--fg-muted)]">{lesson.goal}</p>
      </div>

      <BurpWindow frame={frame} key={`${lesson.id}-${i}`} />

      <div className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-2.5 text-sm leading-relaxed" aria-live="polite">
        <span className="font-semibold mr-1.5">
          Step {i + 1}/{total}:
        </span>
        {frame.caption}
        {frame.tip && <span className="block mt-1.5 text-xs text-[var(--fg-muted)]">Tip: {frame.tip}</span>}
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          disabled={i === 0}
          onClick={() => {
            setPlaying(false);
            setI((n) => Math.max(0, n - 1));
          }}
          className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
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
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] cursor-pointer"
        >
          {last ? <RotateCcw className="w-4 h-4" /> : isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {last ? "Replay" : isPlaying ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          disabled={last}
          onClick={() => {
            setPlaying(false);
            setI((n) => Math.min(total - 1, n + 1));
          }}
          className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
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
            className={`h-1.5 rounded-full transition-all cursor-pointer ${n === i ? "w-6 bg-[var(--accent)]" : "w-1.5 bg-[var(--border-strong)]"}`}
          />
        ))}
      </div>
    </section>
  );
}

/* ---------- Simulated Burp window ---------- */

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
      {label && <div className="text-[11px] font-semibold text-[var(--fg-muted)] mb-1">{label}</div>}
      <pre
        className="text-[11.5px] leading-relaxed rounded-lg p-2.5 overflow-x-auto font-mono min-h-[120px]"
        style={{ background: "var(--code-bg)", color: "var(--code-fg)", whiteSpace: "pre", wordBreak: "normal" }}
      >
        <code>{children}</code>
      </pre>
    </div>
  );
}

function PressButton({ label, pressed, tone = "neutral" }: { label: string; pressed: boolean; tone?: "neutral" | "accent" | "warning" }) {
  const base =
    tone === "accent"
      ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]"
      : tone === "warning"
        ? "bg-[var(--warning)] text-white border-[var(--warning)]"
        : "bg-[var(--surface)] text-[var(--fg)] border-[var(--border-strong)]";
  return (
    <span className={`relative inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-md border ${base} ${pressed ? "burp-press" : ""}`}>
      {pressed && <MousePointerClick className="w-3.5 h-3.5 absolute -right-3 -bottom-3 text-[var(--danger)] burp-cursor" />}
      {label}
    </span>
  );
}

function BurpWindow({ frame }: { frame: BurpFrame }) {
  const p = frame.panel;
  return (
    <div className="rounded-xl border border-[var(--border-strong)] overflow-hidden bg-[var(--surface-subtle)] burp-fade">
      {/* Title bar */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--surface)] border-b border-[var(--border)]">
        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-[11px] text-[var(--fg-muted)] truncate">Burp Suite Community Edition (simulated)</span>
      </div>
      {/* Tabs */}
      <div className="flex gap-0.5 px-2 pt-1.5 overflow-x-auto whitespace-nowrap bg-[var(--surface)] border-b border-[var(--border)]">
        {TABS.map((t) => (
          <span
            key={t}
            className={`text-[11px] px-2.5 py-1 rounded-t-md border-b-2 ${
              t === frame.tab ? "border-[#ff6633] text-[var(--fg)] font-semibold bg-[var(--surface-subtle)]" : "border-transparent text-[var(--fg-muted)]"
            }`}
          >
            {t}
          </span>
        ))}
      </div>

      <div className="p-3 space-y-2.5 min-h-[220px]">
        {p.kind === "browser" && (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="px-2.5 py-1.5 border-b border-[var(--border)] text-[11px] font-mono text-[var(--fg-muted)] bg-[var(--surface-subtle)]">{p.url}</div>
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
              <PressButton label={p.on ? "Intercept is on" : "Intercept is off"} pressed={p.press === "toggle"} tone={p.on ? "warning" : "neutral"} />
              <PressButton label="Open browser" pressed={p.press === "Open browser"} tone="accent" />
            </div>
            {p.request ? (
              <Code label="Intercepted request (paused)">
                <Highlight text={p.request} mark={frame.highlight} />
              </Code>
            ) : (
              <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-6 text-center text-xs text-[var(--fg-muted)]">
                {p.on ? "Waiting for the browser to send a request…" : "Intercept is off: requests pass straight through (and are still logged)."}
              </div>
            )}
          </>
        )}

        {p.kind === "history" && (
          <div className="relative rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
            <table className="w-full text-[11.5px]">
              <thead className="text-[var(--fg-muted)] bg-[var(--surface-subtle)]">
                <tr>
                  <th className="text-left px-2 py-1.5">#</th>
                  <th className="text-left px-2 py-1.5">Method</th>
                  <th className="text-left px-2 py-1.5">Host</th>
                  <th className="text-left px-2 py-1.5">Path</th>
                  <th className="text-left px-2 py-1.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {p.rows.map((r, n) => (
                  <tr
                    key={n}
                    className={`border-t border-[var(--border)] ${n === p.selected ? "bg-[#ff6633]/15" : ""} ${r.inScope ? "" : "text-[var(--fg-muted)]"}`}
                  >
                    <td className="px-2 py-1.5 font-mono">{n + 1}</td>
                    <td className="px-2 py-1.5 font-mono">{r.method}</td>
                    <td className="px-2 py-1.5 whitespace-nowrap">
                      {r.host}
                      {r.inScope && <span className="ml-1 text-[10px] px-1 rounded bg-[var(--success-soft)] text-[var(--success)]">scope</span>}
                    </td>
                    <td className="px-2 py-1.5 font-mono whitespace-nowrap">{r.path}</td>
                    <td className="px-2 py-1.5 font-mono">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {p.menu && p.selected !== undefined && (
              <div className="absolute right-2 bottom-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] shadow-lg text-[11.5px] burp-fade">
                <div className="px-3 py-1.5 text-[var(--fg-muted)]">Right-click menu</div>
                <div className="px-3 py-1.5 font-semibold bg-[#ff6633]/15 flex items-center gap-1.5">
                  <MousePointerClick className="w-3.5 h-3.5 text-[var(--danger)]" />
                  {p.menu}
                </div>
              </div>
            )}
          </div>
        )}

        {p.kind === "repeater" && (
          <>
            <div className="flex items-center gap-2">
              <PressButton label="Send" pressed={p.press === "Send"} tone="accent" />
              <span className="text-[11px] text-[var(--fg-muted)]">Edit the request, then Send.</span>
            </div>
            <div className="flex flex-col md:flex-row gap-2">
              <Code label="Request">
                <Highlight text={p.request} mark={frame.highlight} />
              </Code>
              <Code label="Response">
                {p.response ? <Highlight text={p.response} mark={frame.highlight} /> : <span className="opacity-50">(not sent yet)</span>}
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
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <div className="text-[11px] font-semibold text-[var(--fg-muted)] mb-1.5">Payloads (Simple list)</div>
                <div className="flex flex-wrap gap-1.5">
                  {p.payloads.map((x) => (
                    <span key={x} className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">
                      {x}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {p.results && (
              <>
                <PressButton label="Start attack" pressed={p.press === "Start attack"} tone="accent" />
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
                  <table className="w-full text-[11.5px]">
                    <thead className="text-[var(--fg-muted)] bg-[var(--surface-subtle)]">
                      <tr>
                        <th className="text-left px-2 py-1.5">Payload</th>
                        <th className="text-left px-2 py-1.5">Status</th>
                        <th className="text-left px-2 py-1.5">Length</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.results.map((r, n) => (
                        <tr
                          key={n}
                          className={`border-t border-[var(--border)] burp-row ${r.flag ? (r.status === 429 ? "bg-[var(--success-soft)]" : "bg-[var(--danger-soft)]") : ""}`}
                          style={{ animationDelay: `${n * 0.25}s` }}
                        >
                          <td className="px-2 py-1.5 font-mono">{r.payload}</td>
                          <td className="px-2 py-1.5 font-mono font-semibold">{r.status}</td>
                          <td className="px-2 py-1.5 font-mono">{r.length}</td>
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
          <div className="space-y-2">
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
          <div className="grid sm:grid-cols-2 gap-2">
            {p.items.map((x) => (
              <div key={x.name} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <div className="text-sm font-semibold">{x.name}</div>
                <div className="text-xs text-[var(--fg-muted)] mt-0.5 leading-relaxed">{x.what}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
