"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/bills", label: "Bills", icon: "≡" },
  { href: "/sectors", label: "Sectors", icon: "◫" },
  { href: "/vendors", label: "Vendors", icon: "☺" },
  { href: "/reports", label: "Reports", icon: "↗" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = (
    <ul className="space-y-1">
      {LINKS.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-emerald-600 text-white" : "text-stone-700 hover:bg-stone-200/70"
              }`}
            >
              <span aria-hidden className="w-4 text-center">{l.icon}</span>
              {l.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Link href="/" className="font-semibold text-stone-900">
          🏗️ Build Ledger
        </Link>
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-lg leading-none"
        >
          {open ? "✕" : "☰"}
        </button>
      </header>
      {open && (
        <nav className="fixed inset-x-0 top-[53px] z-30 border-b border-stone-200 bg-white p-3 shadow-lg md:hidden">
          {links}
        </nav>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-stone-200 bg-stone-50 p-4 md:flex">
        <Link href="/" className="mb-6 px-3 text-lg font-semibold text-stone-900">
          🏗️ Build Ledger
        </Link>
        <nav>{links}</nav>
        <Link
          href="/bills/new"
          className="mt-6 rounded-lg bg-emerald-600 px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + New Bill
        </Link>
        <p className="mt-auto px-3 text-xs text-stone-400">House construction budget</p>
      </aside>
    </>
  );
}
