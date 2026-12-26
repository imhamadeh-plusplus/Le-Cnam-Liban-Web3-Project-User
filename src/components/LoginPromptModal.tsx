"use client";

import { LockSimpleIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "watchly_login_prompt_seen";

interface LoginPromptModalProps {
  isLoggedIn: boolean;
}

export function LoginPromptModal({ isLoggedIn }: LoginPromptModalProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Never show to signed-in users, or anywhere other than "/"
    if (isLoggedIn || pathname !== "/") return;

    // Already shown/dismissed during this visit
    if (sessionStorage.getItem(STORAGE_KEY) === "1") return;

    const timer = setTimeout(() => {
      sessionStorage.setItem(STORAGE_KEY, "1");
      setOpen(true);
    }, 4000);

    // Cancels the timer if the user navigates away before 4s
    return () => clearTimeout(timer);
  }, [isLoggedIn, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-prompt-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close sign in prompt"
        onClick={() => setOpen(false)}
        className="fixed inset-0 bg-canvas/75 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute top-4 right-4 text-muted transition-colors hover:text-foreground"
        >
          <XIcon size={18} weight="bold" />
        </button>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent-soft text-accent-soft-fg">
          <LockSimpleIcon size={22} weight="bold" />
        </div>

        <h2
          id="login-prompt-heading"
          className="text-lg font-bold text-foreground"
        >
          Sign in to get the full experience
        </h2>
        <p className="mt-2 text-sm text-muted">
          Log in to like videos, comment, subscribe to creators, and upload your
          own content.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="w-full rounded-full bg-pill-active px-5 py-2.5 text-sm font-bold text-pill-active-fg transition-opacity hover:opacity-90"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            onClick={() => setOpen(false)}
            className="w-full rounded-full border border-border-strong bg-canvas px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover"
          >
            Create Account
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-1 text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
