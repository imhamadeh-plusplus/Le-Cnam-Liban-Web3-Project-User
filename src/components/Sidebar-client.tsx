/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
/** biome-ignore-all lint/correctness/noComponentHookFactories: <ignoring extension> */
/** biome-ignore-all lint/a11y/noStaticElementInteractions: <ignoring extension> */
/** biome-ignore-all lint/a11y/useKeyWithClickEvents: <ignoring extension> */
/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ClockCounterClockwiseIcon,
  CompassIcon,
  FilmStripIcon,
  HouseIcon,
  ListIcon,
  PlusIcon,
  ThumbsUpIcon,
  UserCircleIcon,
  UsersThreeIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";
import { useSidebar } from "./Sidebar-context";

export interface SidebarChannel {
  id: string;
  name: string;
  username: string | null;
  image: string | null;
  hasNew: boolean;
}

interface SidebarClientProps {
  username?: string | null;
  subscriptions: SidebarChannel[];
  isLoggedIn: boolean;
}

const mainNav = [
  { label: "Home", href: "/", icon: HouseIcon },
  { label: "Shorts", href: "/shorts", icon: FilmStripIcon },
  { label: "Explore", href: "/explore", icon: CompassIcon },
  { label: "Subscriptions", href: "/subscriptions", icon: UsersThreeIcon },
];

export function SidebarClient({
  username,
  subscriptions,
  isLoggedIn,
}: SidebarClientProps) {
  const {
    pathname,
    isCollapsed,
    isDrawerOpen,
    isWatchPage,
    isAuthPage,
    closeDrawer,
    toggleSidebar,
  } = useSidebar();

  if (isAuthPage) {
    return null;
  }

  const channelHref = username ? `/@${username}` : "/channel";

  const libraryNav = [
    { label: "Your Channel", href: channelHref, icon: UserCircleIcon },
    { label: "Your Videos", href: "/studio", icon: VideoCameraIcon },
    { label: "Liked Videos", href: "/liked", icon: ThumbsUpIcon },
    { label: "History", href: "/history", icon: ClockCounterClockwiseIcon },
  ];

  const miniNav = [
    { label: "Home", href: "/", icon: HouseIcon },
    { label: "Shorts", href: "/shorts", icon: FilmStripIcon },
    { label: "Subscriptions", href: "/subscriptions", icon: UsersThreeIcon },
    { label: "You", href: channelHref, icon: UserCircleIcon },
  ];

  const FullSidebarContent = () => (
    <>
      <div className="space-y-5">
        <nav className="space-y-1">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeDrawer}
                className={`flex items-center gap-4 px-4 py-2.5 rounded-full text-[15px] transition-colors ${
                  isActive
                    ? "font-bold text-white bg-zinc-900"
                    : "font-medium text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-100"
                }`}
              >
                <Icon size={22} weight={isActive ? "fill" : "regular"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800/80" />

        <div className="space-y-2">
          <div className="px-4 flex items-center justify-between">
            <Link
              href="/subscriptions"
              onClick={closeDrawer}
              className="text-xs font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Subscriptions
            </Link>
            {subscriptions.length > 0 && (
              <span className="text-[11px] text-zinc-600">
                {subscriptions.length}
              </span>
            )}
          </div>

          {!isLoggedIn ? (
            <p className="px-4 py-1 text-xs text-zinc-500">
              <Link
                href="/login"
                onClick={closeDrawer}
                className="text-emerald-400 hover:underline font-medium"
              >
                Sign in
              </Link>{" "}
              to see your subscriptions.
            </p>
          ) : subscriptions.length === 0 ? (
            <p className="px-4 py-1 text-xs text-zinc-500">
              No subscriptions yet.
            </p>
          ) : (
            <div className="space-y-1">
              {subscriptions.map((sub) => {
                const subHref = sub.username
                  ? `/@${sub.username}`
                  : "/subscriptions";
                const isSubActive = pathname === subHref;

                return (
                  <Link
                    key={sub.id}
                    href={subHref}
                    onClick={closeDrawer}
                    className={`flex items-center justify-between px-4 py-2 rounded-full text-sm transition-colors ${
                      isSubActive
                        ? "bg-zinc-900 font-semibold text-white"
                        : "text-zinc-300 hover:bg-zinc-900/70"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {sub.image ? (
                        <Image
                          src={sub.image}
                          alt={sub.name}
                          width={24}
                          height={24}
                          className="h-6 w-6 rounded-full object-cover shrink-0 border border-zinc-800"
                        />
                      ) : (
                        <span className="h-6 w-6 rounded-full bg-emerald-500 shrink-0 flex items-center justify-center text-[11px] font-bold text-black">
                          {sub.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="truncate">{sub.name}</span>
                    </div>

                    {sub.hasNew && (
                      <span
                        title="New video"
                        className="h-2 w-2 rounded-full bg-emerald-400 shrink-0"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-zinc-800/80" />

        <div className="space-y-1">
          <Link
            href={channelHref}
            onClick={closeDrawer}
            className="block px-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            You
          </Link>

          {libraryNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeDrawer}
                className={`flex items-center gap-4 px-4 py-2.5 rounded-full text-[15px] transition-colors ${
                  isActive
                    ? "font-bold text-white bg-zinc-900"
                    : "font-medium text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-100"
                }`}
              >
                <Icon size={22} weight={isActive ? "fill" : "regular"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="pt-4">
        <Link
          href="/upload"
          onClick={closeDrawer}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-colors"
        >
          <PlusIcon size={18} weight="bold" />
          <span>Upload Video</span>
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* 1. Floating Overlay Drawer (used on /watch) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-64 flex-col justify-between border-r border-zinc-800 bg-black px-3 py-4 text-zinc-100 overflow-y-auto">
            <div className="mb-4 flex items-center gap-3 px-1">
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Close sidebar"
                className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 hover:bg-zinc-900 hover:text-white"
              >
                <ListIcon size={22} weight="bold" />
              </button>
              <Link href="/" onClick={closeDrawer} className="flex items-center">
                <Image
                  src="/Watchly Chrome Logo on Green.png"
                  alt="Watchly"
                  width={130}
                  height={36}
                  className="h-8 w-auto object-contain"
                />
              </Link>
            </div>
            <FullSidebarContent />
          </aside>
        </div>
      )}

      {/* 2. On /watch pages: hidden until drawer opens */}
      {isWatchPage ? null : isCollapsed ? (
        /* 3. Mini Icon Rail */
        <aside className="flex w-18 shrink-0 border-r border-zinc-800 bg-black text-zinc-100 h-[calc(100vh-4rem)] sticky top-16 flex-col items-center py-3 gap-1">
          {miniNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-3 text-[10px] transition-colors ${
                  isActive
                    ? "bg-zinc-900 font-semibold text-white"
                    : "text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-100"
                }`}
              >
                <Icon size={22} weight={isActive ? "fill" : "regular"} />
                <span className="truncate max-w-full px-1">{item.label}</span>
              </Link>
            );
          })}
        </aside>
      ) : (
        /* 4. Expanded Desktop Sidebar */
        <aside className="flex w-64 shrink-0 border-r border-zinc-800 bg-black text-zinc-100 h-[calc(100vh-4rem)] sticky top-16 flex-col justify-between px-3 py-4 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-zinc-950 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-700 hover:[&::-webkit-scrollbar-thumb]:bg-zinc-600">
          <FullSidebarContent />
        </aside>
      )}
    </>
  );
}