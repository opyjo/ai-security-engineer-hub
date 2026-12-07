import type { Metadata } from "next";
import { RiskCheatSheet } from "@/components/owasp/RiskCheatSheet";
import { API_HOTSPOTS, API_RISKS } from "@/data/apiSecurity";

export const metadata: Metadata = {
  title: "OWASP API Security Top 10 (2023) — AI Security Engineer Hub",
  description:
    "The OWASP API Security Top 10:2023 explained simply, with clickable animated attack diagrams, vulnerable vs fixed code, testing steps and a quiz."
};

export default function ApiSecurityPage() {
  return (
    <RiskCheatSheet
      config={{
        href: "/api-security",
        title: "API Security Top 10 (2023)",
        edition: "2023",
        sourceUrl: "https://owasp.org/www-project-api-security/",
        sourceLabel: "OWASP API Security Top 10:2023",
        heading: "How APIs really get broken, explained simply",
        intro: [
          "Modern apps are mostly APIs: your Next.js front end, mobile apps and partners all talk to them. OWASP keeps a separate Top 10 for APIs because their weak spots differ from classic web pages.",
          "The 2023 edition is the current one. Notice how many items are about authorization: who can reach which object, field and function."
        ],
        mapHeading: "Where each risk hits an API",
        mapIntro: "A call passes the gateway, reaches an endpoint, touches data and sometimes calls out to other services.",
        risks: API_RISKS,
        hotspots: API_HOTSPOTS,
        storageKey: "api_cheatsheet_learned_v1",
        codeIntro: "Vulnerable vs fixed API code"
      }}
    />
  );
}
