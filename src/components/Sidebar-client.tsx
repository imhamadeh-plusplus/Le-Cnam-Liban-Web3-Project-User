"use client";

import {
  ClockCounterClockwiseIcon,
  CompassIcon,
  HouseIcon,
  ListIcon,
  PlusIcon,
  ShieldCheckIcon,
  ThumbsUpIcon,
  UserCircleIcon,
  UsersThreeIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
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
  isAdmin: boolean;
}

const mainNav = [
  { label: "Home", href: "/", icon: HouseIcon },
  { label: "Explore", href: "/explore", icon: CompassIcon },
  { label: "Subscriptions", href: "/subscriptions", icon: UsersThreeIcon },
];

function FullSidebarContent({
  pathname,
  channelHref,
  subscriptions,
  isLoggedIn,
  isAdmin,
  onNavigate,
}: {
  pathname: string;
  channelHref: string;
  subscriptions: SidebarChannel[];
  isLoggedIn: boolean;
  isAdmin: boolean;
  onNavigate: () => void;
}) {
  const libraryNav = [
    { label: "Your Channel", href: channelHref, icon: UserCircleIcon },
    { label: "Your Videos", href: "/studio", icon: VideoCameraIcon },
    { label: "Liked Videos", href: "/liked", icon: ThumbsUpIcon },
    { label: "History", href: "/history", icon: ClockCounterClockwiseIcon },
  ];

  return (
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
                onClick={onNavigate}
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
              onClick={onNavigate}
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
                onClick={onNavigate}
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
                    onClick={onNavigate}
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
            onClick={onNavigate}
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
                onClick={onNavigate}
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

          {isAdmin && (
            <Link
              href="/admin"
              onClick={onNavigate}
              className={`flex items-center gap-4 px-4 py-2.5 rounded-full text-[15px] transition-colors ${
                pathname === "/admin"
                  ? "font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30"
                  : "font-medium text-emerald-400 hover:bg-emerald-500/10"
              }`}
            >
              <ShieldCheckIcon
                size={22}
                weight={pathname === "/admin" ? "fill" : "regular"}
              />
              <span>Admin Analytics</span>
            </Link>
          )}
        </div>
      </div>

      <div className="pt-2 mt-2">
        <Link
          href="/upload"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-colors"
        >
          <PlusIcon size={18} weight="bold" />
          <span>Upload Video</span>
        </Link>
      </div>
    </>
  );
}

export function SidebarClient({
  username,
  subscriptions,
  isLoggedIn,
  isAdmin,
}: SidebarClientProps) {
  const {
    pathname,
    isCollapsed,
    isDrawerOpen,
    isWatchPage,
    isSettingsPage,
    isAuthPage,
    closeDrawer,
    toggleSidebar,
  } = useSidebar();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (isAuthPage) {
    return null;
  }

  const channelHref = username ? `/@${username}` : "/channel";

  const miniNav = [
    { label: "Home", href: "/", icon: HouseIcon },
    { label: "Explore", href: "/explore", icon: CompassIcon },
    { label: "Subscriptions", href: "/subscriptions", icon: UsersThreeIcon },
    { label: "You", href: channelHref, icon: UserCircleIcon },
  ];

  return (
    <>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/60 backdrop:blur-md"
          />
          <aside className="relative z-10 flex h-full w-64 flex-col justify-start gap-4 border-r border-zinc-800 bg-black px-3 py-4 text-zinc-100 overflow-y-auto">
            <div className="mb-4 flex items-center gap-3 px-1">
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Close sidebar"
                className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 hover:bg-zinc-900 hover:text-white"
              >
                <ListIcon size={22} weight="bold" />
              </button>
              <Link
                href="/"
                onClick={closeDrawer}
                className="flex items-center"
              >
                <Image
                  src="/Watchly Chrome Logo on Green.png"
                  alt="Watchly"
                  width={130}
                  height={36}
                  className="h-8 w-auto object-contain"
                />
              </Link>
            </div>
            <FullSidebarContent
              pathname={pathname}
              channelHref={channelHref}
              subscriptions={subscriptions}
              isLoggedIn={isLoggedIn}
              isAdmin={isAdmin}
              onNavigate={closeDrawer}
            />
          </aside>
        </div>
      )}

      {isWatchPage || isSettingsPage ? null : isCollapsed ? (
        <aside className="hidden md:flex w-18 shrink-0 border-r border-zinc-800 bg-black text-zinc-100 h-[calc(100vh-4rem)] sticky top-16 flex-col items-center py-3 gap-1">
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

          {isAdmin && (
            <Link
              href="/admin"
              className={`flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-3 text-[10px] transition-colors ${
                pathname === "/admin"
                  ? "bg-emerald-500/15 font-semibold text-emerald-300"
                  : "text-emerald-400 hover:bg-emerald-500/10"
              }`}
            >
              <ShieldCheckIcon
                size={22}
                weight={pathname === "/admin" ? "fill" : "regular"}
              />
              <span className="truncate max-w-full px-1">Admin</span>
            </Link>
          )}
        </aside>
      ) : (
        <aside className="hidden md:flex w-64 shrink-0 border-r border-zinc-800 bg-black text-zinc-100 h-[calc(100vh-4rem)] sticky top-16 flex-col justify-start gap-6 px-3 py-4 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-zinc-950 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-700 hover:[&::-webkit-scrollbar-thumb]:bg-zinc-600">
          <FullSidebarContent
            pathname={pathname}
            channelHref={channelHref}
            subscriptions={subscriptions}
            isLoggedIn={isLoggedIn}
            isAdmin={isAdmin}
            onNavigate={closeDrawer}
          />
        </aside>
      )}
    </>
  );
}
