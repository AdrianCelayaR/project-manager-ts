"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { logoutAndRedirect } from "@/_lib/auth/logout-client";

interface UserMenuProps {
  email: string;
  role: string;
}

export default function UserMenu({ email, role }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    setLogoutError(false);
    try {
      await logoutAndRedirect();
    } catch {
      setLogoutError(true);
    }
  }

  const initials = email.slice(0, 2).toUpperCase();

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-zinc-900 dark:bg-zinc-900 dark:text-white">
          {initials}
        </span>
        <span className="hidden max-w-[140px] truncate sm:block">{email}</span>
        <svg
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {logoutError && (
        <p role="alert" className="text-sm text-red-600">
          No se pudo cerrar sesión. Intenta nuevamente.
        </p>
      )}

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-52 rounded-md border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {/* User info header */}
          <div className="border-b border-zinc-100 px-4 py-2.5 dark:border-zinc-800">
            <p className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
              {email}
            </p>
            <p className="mt-0.5 text-xs capitalize text-zinc-500">{role}</p>
          </div>

          {/* Admin-only: link to admin panel */}
          {role === "admin" && (
            <Link
              href="/admin/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Panel Admin
            </Link>
          )}

          {/* Logout — available for all roles */}
          <button
            role="menuitem"
            onClick={handleLogout}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
