export interface LearnPage {
  href: string;
  label: string;
  short: string;
  blurb: string;
}

export const LEARN_PAGES: LearnPage[] = [
  { href: "/owasp", label: "OWASP Top 10 (2025)", short: "OWASP Top 10", blurb: "The 10 biggest web app risks, with animated attacks" },
  { href: "/api-security", label: "API Security Top 10 (2023)", short: "API Top 10", blurb: "How APIs get broken: BOLA, mass assignment, SSRF and more" },
  { href: "/llm-security", label: "LLM Top 10 (2026)", short: "AI / LLM Top 10", blurb: "Prompt injection, excessive agency and other AI app risks" },
  { href: "/burp-guide", label: "Burp Suite Guide", short: "Burp guide", blurb: "Click-through lessons: Proxy, Repeater, Intruder, Decoder" },
  { href: "/threat-modeling", label: "Threat Modelling Playground", short: "Threat modelling", blurb: "Pick a feature, walk STRIDE, build a threat model" }
];
