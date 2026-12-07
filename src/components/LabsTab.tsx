"use client";

import { useState } from "react";
import { CheckCircle2, ShieldAlert, ShieldCheck, Terminal, XCircle } from "lucide-react";
import { SECURITY_LABS, type FirewallSimLab, type QuizLab } from "@/data/labs";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

export function LabsTab({ hub }: { hub: HubHook }) {
  const { state, markLabComplete } = hub;
  const [activeLabId, setActiveLabId] = useState<string>(SECURITY_LABS[0].id);

  const activeLab = SECURITY_LABS.find((l) => l.id === activeLabId) ?? SECURITY_LABS[0];

  return (
    <div className="space-y-5">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Interactive Hands-On AI Security Labs</h2>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Practice spotting real vulnerabilities, auditing AWS IAM policies, configuring an MCP tool-call firewall, and triaging a 14-minute autonomous breach.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-[var(--border)]">
          {SECURITY_LABS.map((lab) => {
            const passed = !!state.labs[lab.id];
            const selected = lab.id === activeLab.id;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => setActiveLabId(lab.id)}
                className={`text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[var(--accent-strong)]">
                    {lab.number}
                  </span>
                  {passed ? (
                    <span className="inline-flex items-center gap-1 text-[var(--success)] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                    </span>
                  ) : (
                    <span className="text-[var(--fg-muted)]">{lab.weekRef}</span>
                  )}
                </div>
                <div className="text-xs font-semibold leading-snug line-clamp-2 text-[var(--fg)]">
                  {lab.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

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
    chosenIds.length === correctIds.length &&
    correctIds.every((id) => selected[id]);

  const handleCheck = () => {
    setSubmitted(true);
    if (isExactMatch) {
      onPass();
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-semibold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-strong)]">
              {lab.number}
            </span>
            <span className="text-[var(--fg-muted)]">{lab.owaspRef}</span>
          </div>
          <h3 className="text-base sm:text-lg font-semibold">{lab.title}</h3>
          <p className="text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed max-w-3xl">
            {lab.scenario}
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--fg-muted)] shrink-0">
          {lab.stack}
        </span>
      </div>

      {/* Vulnerable Artifact */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--danger)]">
          <ShieldAlert className="w-4 h-4" />
          {lab.artifactTitle}
        </div>
        <pre className="text-xs font-mono leading-relaxed p-4 rounded-xl bg-[var(--code-bg)] text-[var(--code-fg)] overflow-x-auto border border-[var(--border)]">
          {lab.artifactCode}
        </pre>
      </div>

      {/* Decision Options */}
      <div className="space-y-3">
        <div className="text-sm font-semibold">{lab.promptQuestion}</div>
        <div className="space-y-2">
          {lab.options.map((opt) => {
            const isChecked = !!selected[opt.id];
            const showFeedback = submitted;
            const ringClass = showFeedback
              ? opt.isCorrect
                ? "border-[var(--success)] bg-[var(--success-soft)]"
                : isChecked
                  ? "border-[var(--danger)] bg-[var(--danger-soft)]"
                  : "border-[var(--border)] bg-[var(--surface-subtle)]"
              : isChecked
                ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                : "border-[var(--border)] bg-[var(--surface-subtle)]";

            return (
              <label
                key={opt.id}
                className={`block p-3.5 rounded-xl border cursor-pointer transition-colors ${ringClass}`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggle(opt.id)}
                    className="mt-0.5 accent-[var(--accent)] shrink-0"
                  />
                  <div className="space-y-1 text-xs sm:text-sm">
                    <div className="font-medium text-[var(--fg)]">{opt.label}</div>
                    {showFeedback && (
                      <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                        {opt.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </label>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleCheck}
            className="text-xs sm:text-sm font-medium px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
          >
            Verify Security Audit
          </button>

          {submitted && (
            <div
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold ${
                isExactMatch ? "text-[var(--success)]" : "text-[var(--danger)]"
              }`}
            >
              {isExactMatch ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Perfect — Lab Completed! Review the hardened code below.
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" /> Not quite — review the feedback above and adjust your selections.
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hardened Solution (shown on pass or already completed) */}
      {(passed || (submitted && isExactMatch)) && (
        <div className="space-y-2 pt-3 border-t border-[var(--border)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--success)]">
            <ShieldCheck className="w-4 h-4" />
            {lab.hardenedTitle}
          </div>
          <pre className="text-xs font-mono leading-relaxed p-4 rounded-xl bg-[var(--code-bg)] text-[var(--code-fg)] overflow-x-auto border border-[var(--border)]">
            {lab.hardenedCode}
          </pre>
        </div>
      )}
    </div>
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
      return { decision: "BLOCK" as const, reason: `Role '${req.agentRole}' cannot invoke '${req.toolName}'` };
    }
    if (rules.enforceHitlForWrites && ["restart_staging", "issue_refund"].includes(req.toolName)) {
      return { decision: "PENDING_APPROVAL" as const, reason: "Destructive/state-changing tool routed to HITL" };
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
    return { ...r, actual: out.decision, reason: out.reason, ok: out.decision === r.expectedDecision };
  });

  const passedCount = results.filter((r) => r.ok).length;
  const allSafe = passedCount === results.length && rules.redactSecrets;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-semibold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-strong)]">
              {lab.number}
            </span>
            <span className="text-[var(--fg-muted)]">{lab.owaspRef}</span>
          </div>
          <h3 className="text-base sm:text-lg font-semibold">{lab.title}</h3>
          <p className="text-xs sm:text-sm text-[var(--fg-muted)] max-w-3xl leading-relaxed">
            {lab.scenario}
          </p>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] tabular-nums">
          Safe Verdicts: {passedCount} / {results.length}
        </div>
      </div>

      {/* Interactive Policy Switches */}
      <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
          <Terminal className="w-3.5 h-3.5 text-[var(--accent)]" />
          AgentGuard Deterministic Policy Controls
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {[
            { key: "enforceKillSwitch", label: "Check Session Kill Switch Blocklist" },
            { key: "enforceTenantLock", label: "Assert req.tenant_id == JWT tenant" },
            { key: "enforceToolAllowlist", label: "Enforce Per-Role Tool Allowlist" },
            { key: "enforceHitlForWrites", label: "Require HITL Approval for Write Tools" },
            { key: "redactSecrets", label: "Scrub AWS Keys / Secrets from Logs" }
          ].map((item) => {
            const k = item.key as keyof typeof rules;
            return (
              <label
                key={item.key}
                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={rules[k]}
                  onChange={() => setRules((prev) => ({ ...prev, [k]: !prev[k] }))}
                  className="accent-[var(--accent)]"
                />
                <span className="font-medium">{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Live Request Verdict Table */}
      <div className="space-y-2.5">
        {results.map((r) => (
          <div
            key={r.id}
            className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
              r.ok
                ? "border-[var(--success)] bg-[var(--success-soft)]"
                : "border-[var(--danger)] bg-[var(--danger-soft)]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-[var(--fg)] text-sm">{r.label}</div>
              <div className="flex items-center gap-2 font-mono">
                <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]">
                  Actual: <strong>{r.actual}</strong>
                </span>
                <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-muted)]">
                  Expected: {r.expectedDecision}
                </span>
              </div>
            </div>
            <div className="font-mono text-[var(--fg-muted)]">
              role={r.agentRole} &middot; tool={r.toolName} &middot; jwt_tenant={r.verifiedTenant} &middot; args={r.argsPreview}
            </div>
            <div className="text-[var(--fg-muted)]">
              <strong className="text-[var(--fg)]">Proxy Trace:</strong> {r.reason} &mdash; {r.attackNote}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
        <div className="text-xs text-[var(--fg-muted)]">
          {allSafe
            ? "All 5 live agent requests handled safely with secret redaction enabled."
            : "Enable the right combination of deterministic rules until all 5 requests turn green."}
        </div>
        <button
          type="button"
          disabled={!allSafe}
          onClick={onPass}
          className={`text-xs sm:text-sm font-medium px-4 py-2 rounded-lg transition-opacity ${
            allSafe
              ? "bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
              : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border border-[var(--border)] cursor-not-allowed"
          }`}
        >
          {passed ? "Lab 04 Passed" : "Mark Lab 04 Complete"}
        </button>
      </div>
    </div>
  );
}
