import type { Metadata } from "next";
import { RiskCheatSheet } from "@/components/owasp/RiskCheatSheet";
import { OWASP_HOTSPOTS, OWASP_RISKS } from "@/data/owasp";

export const metadata: Metadata = {
  title: "OWASP Top 10 (2025) Cheat Sheet — AI Security Engineer Hub",
  description:
    "The OWASP Top 10:2025 explained simply, with clickable animated attack diagrams, vulnerable vs fixed Next.js code, testing steps, prevention checklists, interview questions and a quiz."
};

export default function OwaspPage() {
  return (
    <RiskCheatSheet
      config={{
        href: "/owasp",
        title: "OWASP Top 10 (2025) Cheat Sheet",
        edition: "2025",
        sourceUrl: "https://top10.owasp.org/2025/",
        sourceLabel: "OWASP Top 10:2025",
        heading: "The 10 most important web app security risks, explained simply",
        intro: [
          "The OWASP Top 10 is the industry's shared list of the most serious web application risks. Interviewers expect you to know it, and almost every AppSec job uses it."
        ],
        mapHeading: "Where each risk hits a typical app",
        mapIntro: "A request flows from the browser to your server, database and services.",
        risks: OWASP_RISKS,
        hotspots: OWASP_HOTSPOTS,
        storageKey: "owasp_cheatsheet_learned_v1",
        codeIntro: "Vulnerable vs fixed Next.js code"
      }}
    />
  );
}
