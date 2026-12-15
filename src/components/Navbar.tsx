/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "@/components/Sign-out-btn";
import { SearchBar } from "@/components/Search-bar";
import { NavbarLeft } from "@/components/Navbar-left";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";

async function NavbarAuth() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { username: true, image: true },
    });

    const channelHref = dbUser?.username ? `/@${dbUser.username}` : "/channel";

    return (
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href={channelHref}
          className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-sm font-medium text-zinc-100 hover:bg-zinc-800 transition-colors"
        >
          {dbUser?.image ? (
            <Image
              src={dbUser.image}
              alt={session.user.name}
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover"
            />
          ) : (
            <span className="h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold text-black">
              {session.user.name.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="max-w-30 truncate">{session.user.name}</span>
        </Link>
        <Link
          href="/upload"
          className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-black hover:bg-emerald-400 transition-colors"
        >
          <PlusIcon size={14} weight="bold" />
          <span>Upload</span>
        </Link>
        <SignOutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <Link
        href="/login"
        className="rounded-full border border-zinc-700 px-4 py-1.5 text-sm font-semibold text-zinc-100 hover:bg-zinc-900 transition-colors"
      >
        Log In
      </Link>
      <Link
        href="/signup"
        className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black hover:bg-zinc-200 transition-colors"
      >
        Sign Up
      </Link>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between gap-4 border-b border-zinc-800 bg-black/90 px-4 backdrop-blur-md">
      <NavbarLeft />

      <div className="flex-1 max-w-xl mx-auto">
        <Suspense
          fallback={
            <div className="h-9.5 w-full rounded-full border border-zinc-800 bg-zinc-900" />
          }
        >
          <SearchBar />
        </Suspense>
      </div>

      <Suspense
        fallback={
          <div className="h-8 w-24 animate-pulse rounded-full bg-zinc-900" />
        }
      >
        <NavbarAuth />
      </Suspense>
    </header>
  );
}
