"use client";

import { useState } from "react";
import { Check, Copy, FolderTree, Layers } from "lucide-react";
import {
  ARCH_LAYERS,
  PROJECT_MILESTONES,
  PROJECT_SNIPPETS,
  REPO_STRUCTURE
} from "@/data/project";
import type { useHubState } from "@/hooks/useHubState";

type HubHook = ReturnType<typeof useHubState>;

export function ProjectTab({ hub }: { hub: HubHook }) {
  const { state, toggleProjectMilestone } = hub;
  const [selectedLayerId, setSelectedLayerId] = useState<string>("proxy");
  const [snippetKey, setSnippetKey] = useState<string>("policy");
  const [copied, setCopied] = useState(false);

  const activeLayer =
    ARCH_LAYERS.find((l) => l.id === selectedLayerId) ?? ARCH_LAYERS[2];
  const activeSnippet = PROJECT_SNIPPETS[snippetKey] ?? PROJECT_SNIPPETS.policy;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeSnippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="space-y-5">
      {/* Architecture Explorer */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent)]">
              <Layers className="w-3.5 h-3.5" />
              Weeks 4–5 Flagship Portfolio Project
            </div>
            <h2 className="text-lg sm:text-xl font-semibold">
              AgentGuard &mdash; Agentic Tool-Call Firewall &amp; Forensic Audit Gateway
            </h2>
            <p className="text-xs sm:text-sm text-[var(--fg-muted)] max-w-3xl leading-relaxed">
              The single portfolio project that proves Senior AI Security readiness across your full
              stack: Python FastAPI, Next.js/React, AWS IAM/DynamoDB, and automated Promptfoo +
              Semgrep CI gates. Click any architecture layer below to inspect its security spec.
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0">
            FastAPI · Next.js · AWS · Promptfoo
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-[var(--border)]">
          <div className="lg:col-span-5 space-y-2">
            {ARCH_LAYERS.map((layer, idx) => {
              const selected = layer.id === activeLayer.id;
              return (
                <div key={layer.id} className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedLayerId(layer.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[var(--accent-strong)]">
                        LAYER {layer.step}
                      </span>
                      <span className="text-[var(--fg-muted)]">{layer.stack}</span>
                    </div>
                    <div className="text-sm font-semibold mt-0.5 text-[var(--fg)]">
                      {layer.name}
                    </div>
                  </button>
                  {idx < ARCH_LAYERS.length - 1 && (
                    <div className="text-center text-xs text-[var(--fg-muted)] select-none">
                      &darr;
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7 p-5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <div>
                  <span className="text-xs font-mono text-[var(--accent)]">
                    LAYER {activeLayer.step}
                  </span>
                  <h3 className="text-base font-semibold">{activeLayer.name}</h3>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-muted)]">
                  {activeLayer.stack}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed">
                {activeLayer.summary}
              </p>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                  Deterministic Security Controls
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-[var(--fg)] leading-relaxed">
                  {activeLayer.controls.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs">
              <span className="font-semibold text-[var(--fg)]">Shippable Deliverable: </span>
              <span className="text-[var(--fg-muted)]">{activeLayer.deliverable}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Starter Code + Repo Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-semibold">Production Starter Templates</h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {Object.entries(PROJECT_SNIPPETS).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSnippetKey(key)}
                  className={`text-xs px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                    snippetKey === key
                      ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-medium"
                      : "bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={handleCopy}
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <pre className="text-xs font-mono leading-relaxed p-4 pt-11 sm:pt-4 rounded-xl bg-[var(--code-bg)] text-[var(--code-fg)] overflow-x-auto border border-[var(--border)] max-h-[430px]">
              {activeSnippet.code}
            </pre>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm sm:text-base font-semibold">Target GitHub Repo Layout</h3>
          </div>
          <p className="text-xs text-[var(--fg-muted)]">
            Clean monorepo layout recruiters and staff engineers can review in 2 minutes.
          </p>
          <pre className="text-xs font-mono leading-relaxed p-4 rounded-xl bg-[var(--code-bg)] text-[var(--code-fg)] overflow-x-auto border border-[var(--border)]">
            {REPO_STRUCTURE}
          </pre>
        </div>
      </div>

      {/* 10 Ship-Ready Milestones */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold">10 Ship-Ready Engineering Milestones</h3>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              Each milestone includes objective acceptance criteria so your portfolio holds up under Senior/Staff technical scrutiny.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PROJECT_MILESTONES.map((m) => {
            const checked = !!state.project[m.id];
            return (
              <label
                key={m.id}
                className={`flex items-start gap-3 p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] cursor-pointer transition-opacity ${
                  checked ? "opacity-75" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleProjectMilestone(m.id)}
                  className="mt-0.5 accent-[var(--accent)] shrink-0"
                />
                <div className="space-y-1 text-xs">
                  <div className="text-[var(--accent)] font-medium">{m.phase}</div>
                  <div
                    className={`text-sm font-medium ${
                      checked ? "line-through text-[var(--fg-muted)]" : "text-[var(--fg)]"
                    }`}
                  >
                    {m.title}
                  </div>
                  <div className="text-[var(--fg-muted)] leading-relaxed">
                    Done when: {m.acceptanceCriteria}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
