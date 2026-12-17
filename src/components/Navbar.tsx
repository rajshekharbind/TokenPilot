import Link from "next/link";
import { Gauge, ShieldCheck } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090b0f]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Gauge className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="text-base font-bold tracking-tight text-white">
              TokenPilot
            </span>
            <span className="ml-2 hidden rounded-full border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300 sm:inline-block">
              by Meterline
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-4 sm:gap-6 text-sm"
        >
          <a
            href="#analyzer"
            className="text-slate-300 hover:text-white transition-colors"
          >
            Analyzer
          </a>
          <a
            href="#methodology"
            className="hidden sm:inline text-slate-300 hover:text-white transition-colors"
          >
            Methodology
          </a>
          <a
            href="#faq"
            className="text-slate-300 hover:text-white transition-colors"
          >
            FAQ
          </a>
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            No login required
          </span>
        </nav>
      </div>
    </header>
  );
}
