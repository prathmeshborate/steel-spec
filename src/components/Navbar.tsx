// src/components/Navbar.tsx
import Link from "next/link";
import { Factory } from "lucide-react";
import { QuoteDrawer } from "@/components/QuoteDrawer";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Factory className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              SteelSpec<span className="text-orange-600">.io</span>
            </span>
            <p className="hidden text-[11px] leading-none text-slate-500 sm:block">
              B2B Industrial Configurator &amp; RFQ Engine
            </p>
          </div>
        </Link>

        {/* Right Side Navigation */}
        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Product Catalog
          </Link>

          <QuoteDrawer />
        </nav>
      </div>
    </header>
  );
}