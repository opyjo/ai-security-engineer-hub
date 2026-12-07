import type { Metadata } from "next";
import { RiskCheatSheet } from "@/components/owasp/RiskCheatSheet";
import { LLM_HOTSPOTS, LLM_RISKS } from "@/data/llmSecurity";

export const metadata: Metadata = {
  title: "OWASP Top 10 for LLM Applications (2026) — AI Security Engineer Hub",
  description:
    "The OWASP Top 10 for LLM Applications 2026 explained simply: prompt injection, excessive agency, RAG weaknesses and more, with clickable animated diagrams and code."
};

export default function LlmSecurityPage() {
  return (
    <RiskCheatSheet
      config={{
        href: "/llm-security",
        title: "AI / LLM Top 10 (2026)",
        edition: "2026",
        sourceUrl: "https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/",
        sourceLabel: "OWASP Top 10 for LLM Applications 2026",
        heading: "The 10 biggest risks in AI-powered apps, explained simply",
        intro: [
          "When an app uses a large language model, new kinds of attacks appear: the model can be tricked by text, given too much power, or leak what it can see. The 2026 edition was the first shaped by real-world incident data.",
          "The big idea to remember: assume the model will be fooled, and make sure the code around it limits the damage."
        ],
        mapHeading: "Where each risk hits an AI app",
        mapIntro: "Text goes in, the model reads hidden context and data, may call tools, and its answer comes out.",
        risks: LLM_RISKS,
        hotspots: LLM_HOTSPOTS,
        storageKey: "llm_cheatsheet_learned_v1",
        codeIntro: "Vulnerable vs fixed AI app code"
      }}
    />
  );
}
