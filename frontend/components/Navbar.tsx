"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../lib/auth";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-amber-500 text-lg">
          ☀️ SolarMart
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
            Shops
          </Link>
          {user?.role === "shop_owner" && (
            <Link href="/dashboard" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
              Dashboard
            </Link>
          )}
          {user?.role === "admin" && (
            <Link href="/admin" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
              Admin
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-3 md:flex">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">{user.name}</span>
              <button
                onClick={logout}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="hidden gap-2 md:flex">
              <Link
                href="/auth/login"
                className="rounded-lg px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
              >
                Get started
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="rounded p-1 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <span className="block h-0.5 w-5 bg-zinc-700 dark:bg-zinc-300 mb-1" />
            <span className="block h-0.5 w-5 bg-zinc-700 dark:bg-zinc-300 mb-1" />
            <span className="block h-0.5 w-5 bg-zinc-700 dark:bg-zinc-300" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950 md:hidden flex flex-col gap-2 text-sm">
          <Link href="/" onClick={() => setOpen(false)} className="py-1 text-zinc-700 dark:text-zinc-300">Shops</Link>
          {user?.role === "shop_owner" && (
            <Link href="/dashboard" onClick={() => setOpen(false)} className="py-1 text-zinc-700 dark:text-zinc-300">Dashboard</Link>
          )}
          {user?.role === "admin" && (
            <Link href="/admin" onClick={() => setOpen(false)} className="py-1 text-zinc-700 dark:text-zinc-300">Admin</Link>
          )}
          {user ? (
            <button onClick={() => { logout(); setOpen(false); }} className="mt-1 text-left text-red-500">Sign out</button>
          ) : (
            <>
              <Link href="/auth/login" onClick={() => setOpen(false)} className="py-1 text-zinc-700 dark:text-zinc-300">Sign in</Link>
              <Link href="/auth/register" onClick={() => setOpen(false)} className="py-1 font-medium text-amber-500">Get started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
