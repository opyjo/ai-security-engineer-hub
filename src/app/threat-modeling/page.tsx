import type { Metadata } from "next";
import { ThreatModeling } from "@/components/learn/ThreatModeling";

export const metadata: Metadata = {
  title: "Threat Modelling Playground — AI Security Engineer Hub",
  description:
    "Practise threat modelling with STRIDE: pick a feature, play its data-flow diagram, decide how to handle each threat, and export your threat model as Markdown."
};

export default function ThreatModelingPage() {
  return <ThreatModeling />;
}
