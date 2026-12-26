"use client";

import {
  CircleNotchIcon,
  EyeIcon,
  EyeSlashIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message ?? "Invalid email or password");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border-subtle bg-surface p-8">
        <div className="space-y-3 text-center">
          <Link href="/" className="inline-flex justify-center">
            <Image
              src="/Watchly Chrome Logo on Green.png"
              alt="Watchly"
              width={160}
              height={44}
              preload
              className="h-10 w-auto object-contain"
            />
          </Link>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Welcome back
            </h1>
            <p className="text-sm text-muted">
              Sign in to Watchly to watch, upload, and subscribe
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border border-red-900/50 bg-red-950/50 px-4 py-3 text-sm text-red-400"
          >
            <WarningCircleIcon weight="bold" className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-secondary"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted transition focus:border-border-strong focus:outline-none focus:ring-2 focus:ring-foreground/10"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-secondary"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-canvas py-2.5 pl-3.5 pr-10 text-sm text-foreground placeholder:text-muted transition focus:border-border-strong focus:outline-none focus:ring-2 focus:ring-foreground/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted transition hover:text-foreground"
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-pill-active px-4 py-2.5 text-sm font-bold text-pill-active-fg transition hover:opacity-90 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
          >
            {loading && <CircleNotchIcon className="h-4 w-4 animate-spin" />}
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <div className="space-y-3 border-t border-border-subtle/80 pt-4 text-center">
          <Link
            href="/"
            className="block w-full rounded-full border border-border-subtle bg-canvas px-4 py-2 text-xs font-semibold text-secondary transition hover:border-border-strong hover:text-foreground"
          >
            Continue as guest
          </Link>
          <p className="text-sm text-muted">
            Need an account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-foreground transition hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
