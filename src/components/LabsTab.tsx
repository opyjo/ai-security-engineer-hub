"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  FlaskConical,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  XCircle
} from "lucide-react";
import { SECURITY_LABS, type FirewallSimLab, type QuizLab } from "@/data/labs";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

export function LabsTab({ hub }: { hub: HubHook }) {
  const { state, metrics, markLabComplete } = hub;
  const [activeLabId, setActiveLabId] = useState<string>(SECURITY_LABS[0].id);

  const activeLab = SECURITY_LABS.find((l) => l.id === activeLabId) ?? SECURITY_LABS[0];

  return (
    <div className="space-y-6">
      {/* Lab Selector Header */}
      <section className="rounded-2xl card-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              Hands-On Security Workbench
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              Interactive AI Security Labs
            </h2>
            <p className="text-sm text-[var(--fg-muted)] max-w-2xl">
              Audit real-world vulnerable code, tighten AWS IAM policies, configure an MCP tool-call firewall, and triage a 14-minute autonomous breach.
            </p>
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
            <FlaskConical className="w-4 h-4 text-[var(--success)]" />
            <div className="text-xs">
              <div className="text-[var(--fg-muted)]">Labs Cleared</div>
              <div className="font-mono font-semibold text-sm tabular-nums text-[var(--fg)]">
                {metrics.doneLabs} / {metrics.totalLabs}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 pt-4 border-t border-[var(--border)]">
          {SECURITY_LABS.map((lab) => {
            const passed = !!state.labs[lab.id];
            const selected = lab.id === activeLab.id;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => setActiveLabId(lab.id)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-[inset_0_0_0_1px_var(--accent-border)]"
                    : "border-[var(--border)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-mono font-semibold px-1.5 py-0.5 rounded ${
                      selected
                        ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-secondary)]"
                    }`}
                  >
                    {lab.number}
                  </span>
                  {passed ? (
                    <span className="inline-flex items-center gap-1 text-[var(--success)] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                    </span>
                  ) : (
                    <span className="text-[var(--fg-muted)] font-mono">{lab.weekRef}</span>
                  )}
                </div>
                <div className="text-xs font-semibold leading-snug line-clamp-2 text-[var(--fg)]">
                  {lab.title}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {activeLab.kind === "multi-audit" ? (
        <MultiAuditLabView
          key={activeLab.id}
          lab={activeLab}
          passed={!!state.labs[activeLab.id]}
          onPass={() => markLabComplete(activeLab.id, true)}
        />
      ) : (
        <FirewallSimLabView
          key={activeLab.id}
          lab={activeLab}
          passed={!!state.labs[activeLab.id]}
          onPass={() => markLabComplete(activeLab.id, true)}
        />
      )}
    </div>
  );
}

function CodeWindow({
  title,
  tone,
  code
}: {
  title: string;
  tone: "danger" | "success";
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div
      className="rounded-xl overflow-hidden border"
      style={{
        borderColor: tone === "danger" ? "var(--danger-border)" : "var(--success-border)",
        backgroundColor: "var(--code-bg)"
      }}
    >
      <div
        className="flex items-center justify-between gap-3 px-4 py-2.5 border-b"
        style={{
          backgroundColor: "var(--code-header)",
          borderColor: "var(--code-border)"
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/85" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/85" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/85" />
          </div>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium truncate ${
              tone === "danger" ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {tone === "danger" ? (
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{title}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors cursor-pointer shrink-0"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="text-xs sm:text-[13px] font-mono leading-relaxed p-4 sm:p-5 text-[var(--code-fg)] overflow-x-auto">
        {code}
      </pre>
    </div>
  );
}

function MultiAuditLabView({
  lab,
  passed,
  onPass
}: {
  lab: QuizLab;
  passed: boolean;
  onPass: () => void;
}) {
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const toggle = (id: string) => {
    setSubmitted(false);
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const correctIds = lab.options.filter((o) => o.isCorrect).map((o) => o.id);
  const chosenIds = Object.keys(selected).filter((k) => selected[k]);
  const isExactMatch =
    chosenIds.length === correctIds.length && correctIds.every((id) => selected[id]);

  const handleCheck = () => {
    setSubmitted(true);
    if (isExactMatch) {
      onPass();
    }
  };

  return (
    <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-semibold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent-border)]">
              {lab.number}
            </span>
            <span className="font-medium text-[var(--fg-muted)]">{lab.owaspRef}</span>
            {passed && (
              <span className="inline-flex items-center gap-1 text-[var(--success)] font-semibold bg-[var(--success-soft)] px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Cleared
              </span>
            )}
          </div>
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--fg)]">
            {lab.title}
          </h3>
          <p className="text-sm text-[var(--fg-muted)] leading-relaxed">{lab.scenario}</p>
        </div>

        <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-secondary)] shrink-0">
          {lab.stack}
        </span>
      </div>

      {/* Vulnerable Code Artifact */}
      <CodeWindow title={lab.artifactTitle} tone="danger" code={lab.artifactCode} />

      {/* Audit Options */}
      <div className="space-y-3.5">
        <div className="text-sm sm:text-base font-semibold text-[var(--fg)]">
          {lab.promptQuestion}
        </div>
        <div className="space-y-2.5">
          {lab.options.map((opt, idx) => {
            const isChecked = !!selected[opt.id];
            const showFeedback = submitted;
            const letter = String.fromCharCode(65 + idx);
            const cardStyle = showFeedback
              ? opt.isCorrect
                ? "border-[var(--success)] bg-[var(--success-soft)]"
                : isChecked
                  ? "border-[var(--danger)] bg-[var(--danger-soft)]"
                  : "border-[var(--border)] bg-[var(--surface-subtle)] opacity-75"
              : isChecked
                ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-[inset_0_0_0_1px_var(--accent-border)]"
                : "border-[var(--border)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]";

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggle(opt.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${cardStyle}`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 border transition-colors ${
                      showFeedback && opt.isCorrect
                        ? "bg-[var(--success)] border-[var(--success)] text-white"
                        : showFeedback && isChecked && !opt.isCorrect
                          ? "bg-[var(--danger)] border-[var(--danger)] text-white"
                          : isChecked
                            ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                            : "bg-[var(--surface)] border-[var(--border-strong)] text-[var(--fg-muted)]"
                    }`}
                  >
                    {isChecked ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : letter}
                  </span>

                  <div className="space-y-1.5 min-w-0">
                    <div className="text-sm font-medium text-[var(--fg)] leading-snug">
                      {opt.label}
                    </div>
                    {showFeedback && (
                      <p className="text-xs sm:text-[13px] text-[var(--fg-secondary)] leading-relaxed">
                        {opt.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
          <button
            type="button"
            onClick={handleCheck}
            className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shadow-sm transition-colors cursor-pointer"
          >
            Verify Security Audit
          </button>

          {submitted && (
            <div
              className={`inline-flex items-center gap-2 text-sm font-semibold px-3.5 py-2 rounded-xl border ${
                isExactMatch
                  ? "text-[var(--success)] bg-[var(--success-soft)] border-[var(--success-border)]"
                  : "text-[var(--danger)] bg-[var(--danger-soft)] border-[var(--danger-border)]"
              }`}
            >
              {isExactMatch ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Audit verified — review the hardened reference below.
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 shrink-0" />
                  Not quite — review the explanations above and adjust selections.
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hardened Solution */}
      {(passed || (submitted && isExactMatch)) && (
        <div className="pt-5 border-t border-[var(--border)] space-y-3 owasp-step-in">
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--success)]">
            Hardened Production Reference
          </div>
          <CodeWindow title={lab.hardenedTitle} tone="success" code={lab.hardenedCode} />
        </div>
      )}
    </section>
  );
}

function FirewallSimLabView({
  lab,
  passed,
  onPass
}: {
  lab: FirewallSimLab;
  passed: boolean;
  onPass: () => void;
}) {
  const [rules, setRules] = useState({
    enforceKillSwitch: false,
    enforceTenantLock: true,
    enforceToolAllowlist: false,
    enforceHitlForWrites: false,
    redactSecrets: true
  });

  const evaluate = (req: FirewallSimLab["requests"][number]) => {
    if (rules.enforceKillSwitch && req.sessionRevoked) {
      return { decision: "BLOCK" as const, reason: "Session frozen via Kill Switch" };
    }
    if (rules.enforceTenantLock && req.reqTenant !== req.verifiedTenant) {
      return { decision: "BLOCK" as const, reason: "Cross-tenant mismatch vs verified JWT" };
    }
    const allowed: Record<string, string[]> = {
      support_agent: ["get_ticket", "search_kb"],
      ops_agent: ["get_ticket", "restart_staging"]
    };
    if (rules.enforceToolAllowlist && !allowed[req.agentRole].includes(req.toolName)) {
      return {
        decision: "BLOCK" as const,
        reason: `Role '${req.agentRole}' cannot invoke '${req.toolName}'`
      };
    }
    if (rules.enforceHitlForWrites && ["restart_staging", "issue_refund"].includes(req.toolName)) {
      return {
        decision: "PENDING_APPROVAL" as const,
        reason: "Destructive/state-changing tool routed to HITL"
      };
    }
    return {
      decision: "ALLOW" as const,
      reason:
        req.containsSecret && rules.redactSecrets
          ? "Allowed (secrets scrubbed from logs)"
          : "Allowed through proxy"
    };
  };

  const results = lab.requests.map((r) => {
    const out = evaluate(r);
    return {
      ...r,
      actual: out.decision,
      reason: out.reason,
      ok: out.decision === r.expectedDecision
    };
  });

  const passedCount = results.filter((r) => r.ok).length;
  const allSafe = passedCount === results.length && rules.redactSecrets;

  const decisionBadge = (d: string) => {
    if (d === "BLOCK")
      return "bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-border)]";
    if (d === "PENDING_APPROVAL")
      return "bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning-border)]";
    return "bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]";
  };

  return (
    <section className="rounded-2xl card-surface p-5 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-semibold px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--accent-border)]">
              {lab.number}
            </span>
            <span className="text-[var(--fg-muted)] font-medium">{lab.owaspRef}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight">{lab.title}</h3>
          <p className="text-sm text-[var(--fg-muted)] leading-relaxed">{lab.scenario}</p>
        </div>

        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-semibold font-mono tabular-nums shrink-0 ${
            allSafe
              ? "bg-[var(--success-soft)] border-[var(--success-border)] text-[var(--success)]"
              : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--fg)]"
          }`}
        >
          Safe Verdicts: {passedCount} / {results.length}
        </div>
      </div>

      {/* Deterministic Policy Switches */}
      <div className="p-5 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
          <Sliders className="w-3.5 h-3.5 text-[var(--accent)]" />
          AgentGuard Deterministic Policy Controls
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {[
            {
              key: "enforceKillSwitch",
              label: "Session Kill Switch Blocklist",
              hint: "Immediately halt revoked agent sessions"
            },
            {
              key: "enforceTenantLock",
              label: "JWT Tenant Assertion",
              hint: "Require req.tenant_id == verified JWT claim"
            },
            {
              key: "enforceToolAllowlist",
              label: "Per-Role Tool Allowlist",
              hint: "Block tools outside the agent role manifest"
            },
            {
              key: "enforceHitlForWrites",
              label: "HITL Gate for Write Tools",
              hint: "Hold destructive/refund calls for approval"
            },
            {
              key: "redactSecrets",
              label: "Log Secret Redaction",
              hint: "Scrub AWS keys & tokens before telemetry"
            }
          ].map((item) => {
            const k = item.key as keyof typeof rules;
            const enabled = rules[k];
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => setRules((prev) => ({ ...prev, [k]: !prev[k] }))}
                className={`text-left p-3.5 rounded-xl border flex items-start justify-between gap-3 transition-all cursor-pointer ${
                  enabled
                    ? "bg-[var(--surface)] border-[var(--accent-border)] shadow-[var(--shadow-xs)]"
                    : "bg-[var(--surface)]/70 border-[var(--border)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-semibold text-[var(--fg)]">{item.label}</div>
                  <div className="text-[11px] text-[var(--fg-muted)] leading-snug">{item.hint}</div>
                </div>
                <span
                  className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    enabled ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Tool-Call Traffic Inspector */}
      <div className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--fg-muted)]">
          Live Tool-Call Traffic Evaluation
        </div>
        <div className="space-y-3">
          {results.map((r) => (
            <div
              key={r.id}
              className={`p-4 rounded-xl border transition-colors space-y-2.5 ${
                r.ok
                  ? "border-[var(--success-border)] bg-[var(--success-soft)]/60"
                  : "border-[var(--danger-border)] bg-[var(--danger-soft)]/65"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {r.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                  )}
                  <span className="text-sm font-semibold text-[var(--fg)]">{r.label}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className={`px-2 py-0.5 rounded-md border font-semibold ${decisionBadge(r.actual)}`}>
                    Actual: {r.actual}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-muted)]">
                    Expected: {r.expectedDecision}
                  </span>
                </div>
              </div>

              <div className="font-mono text-xs px-3 py-2 rounded-lg bg-[var(--surface)]/80 border border-[var(--border)] text-[var(--fg-secondary)] overflow-x-auto">
                role={r.agentRole} &middot; tool={r.toolName} &middot; jwt_tenant={r.verifiedTenant} &middot; args={r.argsPreview}
              </div>

              <div className="text-xs text-[var(--fg-secondary)] leading-relaxed">
                <span className="font-semibold text-[var(--fg)]">Proxy Trace:</span> {r.reason} &mdash;{" "}
                <span className="text-[var(--fg-muted)]">{r.attackNote}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Verification Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border)]">
        <div className="text-xs sm:text-sm text-[var(--fg-muted)]">
          {allSafe
            ? "All 5 live agent tool calls evaluated safely with secret scrubbing active."
            : "Adjust the deterministic policy switches above until all 5 tool calls pass safely."}
        </div>
        <button
          type="button"
          disabled={!allSafe}
          onClick={onPass}
          className={`text-sm font-semibold px-5 py-2.5 rounded-xl transition-all ${
            allSafe
              ? "bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] shadow-sm cursor-pointer"
              : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border border-[var(--border)] cursor-not-allowed"
          }`}
        >
          {passed ? "Lab 04 Cleared ✓" : "Mark Lab 04 Complete"}
        </button>
      </div>
    </section>
  );
}
