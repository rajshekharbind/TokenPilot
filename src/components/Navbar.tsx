import Link from "next/link";
import { ArrowDownRight, Gauge, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-card)] bg-[var(--bg-main)]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-main)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-md"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D4FF]/25 to-[#8B5CF6]/25 border border-[#00D4FF]/45 text-[var(--accent-primary)] shadow-md shadow-[#00D4FF]/15">
            <Gauge className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="text-base font-bold tracking-tight text-[var(--text-main)]">
              TokenPilot
            </span>
            <span className="ml-2 hidden rounded-full border border-[var(--border-card)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] sm:inline-block">
              by Meterline
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-3 sm:gap-5 text-sm"
        >
          <a
            href="#how-it-works"
            className="hidden md:inline text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          >
            How It Works
          </a>
          <a
            href="#analyzer"
            className="text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          >
            Calculator
          </a>
          <a
            href="#methodology"
            className="hidden sm:inline text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          >
            Models &amp; Math
          </a>
          <a
            href="#faq"
            className="text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          >
            FAQ
          </a>
          <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Free · No login
          </span>
          <ThemeToggle />
          <a
            href="#analyzer"
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-[var(--accent-primary-ink)] shadow-md shadow-[#00D4FF]/20 hover:opacity-90 transition-opacity"
          >
            Audit Bill
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
