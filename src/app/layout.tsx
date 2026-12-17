import type { Metadata } from "next";
import { NetworkBackdrop } from "@/components/NetworkBackdrop";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://tokenpilot-optimizer.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TokenPilot — LLM Cost Intelligence & Optimization Calculator",
    template: "%s | TokenPilot",
  },
  description:
    "Analyze your OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and Groq workloads. Find cheaper quality-matched models, caching, batch, and routing savings in 30 seconds — no login required.",
  openGraph: {
    title: "TokenPilot — Stop Overpaying for Frontier LLM APIs",
    description:
      "Deterministic LLM cost optimization across 6 providers: model downgrade, prompt caching, batch pricing, and intelligent routing.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenPilot — LLM Cost Intelligence & Optimization",
    description:
      "Deterministic LLM cost optimization across OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and Groq.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full flex flex-col selection:bg-[#D6A84B]/30 selection:text-[var(--text-main)]">
        <NetworkBackdrop />
        {children}
      </body>
    </html>
  );
}
