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
import { INPUT_LIMITS } from "@/lib/validation";

export default function SignUpPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const cleanUsername = username
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");
    if (
      cleanUsername.length < INPUT_LIMITS.USERNAME_MIN ||
      cleanUsername.length > INPUT_LIMITS.USERNAME_MAX
    ) {
      setError(
        `Username must be ${INPUT_LIMITS.USERNAME_MIN} to ${INPUT_LIMITS.USERNAME_MAX} characters (letters, numbers, or _).`,
      );
      return;
    }

    setLoading(true);

    const { error } = await authClient.signUp.email({
      name: cleanUsername,
      username: cleanUsername,
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message ?? "Could not create account");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-8 space-y-6">
        <div className="text-center space-y-3">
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
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
              Create your account
            </h1>
            <p className="text-sm text-zinc-400">
              Join Watchly to start your channel, upload videos, and subscribe
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl bg-red-950/50 border border-red-900/50 px-4 py-3 text-sm text-red-400"
          >
            <WarningCircleIcon weight="bold" className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="username"
              className="block text-sm font-medium text-zinc-300"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              required
              minLength={INPUT_LIMITS.USERNAME_MIN}
              maxLength={INPUT_LIMITS.USERNAME_MAX}
              autoComplete="username"
              placeholder="e.g. sero"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-white/10 transition"
            />
            <p className="text-xs text-zinc-500">
              {INPUT_LIMITS.USERNAME_MIN} to {INPUT_LIMITS.USERNAME_MAX}{" "}
              characters using letters, numbers, or underscores.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-zinc-300"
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
              className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-white/10 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-zinc-300"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-black pl-3.5 pr-10 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-white/10 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-4 h-4" />
                ) : (
                  <EyeIcon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-full bg-white hover:bg-zinc-200 active:scale-[0.99] text-black font-bold text-sm py-2.5 px-4 disabled:opacity-50 disabled:pointer-events-none transition cursor-pointer"
          >
            {loading && <CircleNotchIcon className="w-4 h-4 animate-spin" />}
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="pt-4 border-t border-zinc-800/80 text-center">
          <p className="text-sm text-zinc-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-white hover:underline transition"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
