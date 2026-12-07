import type { Metadata } from "next";
import { BurpGuide } from "@/components/learn/BurpGuide";

export const metadata: Metadata = {
  title: "Burp Suite Guide — AI Security Engineer Hub",
  description:
    "Click-through Burp Suite Community lessons: intercept requests, use HTTP history and scope, test IDOR in Repeater, check rate limits with Intruder, decode tokens and pick extensions."
};

export default function BurpGuidePage() {
  return <BurpGuide />;
}
