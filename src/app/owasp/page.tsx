import type { Metadata } from "next";
import { OwaspCheatSheet } from "@/components/owasp/OwaspCheatSheet";

export const metadata: Metadata = {
  title: "OWASP Top 10 (2025) Cheat Sheet — AI Security Engineer Hub",
  description:
    "The OWASP Top 10:2025 explained simply, with clickable animated attack diagrams, vulnerable vs fixed Next.js code, testing steps, prevention checklists, interview questions and a quiz."
};

export default function OwaspPage() {
  return <OwaspCheatSheet />;
}
