"use client";

import {
  CaretDownIcon,
  ClockCounterClockwiseIcon,
  CompassIcon,
  GearIcon,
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
import { useEffect, useState } from "react";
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
  const [moreOpen, setMoreOpen] = useState(() =>
    pathname.startsWith("/settings"),
  );

  const libraryNav = [
    { label: "Your Channel", href: channelHref, icon: UserCircleIcon },
    { label: "Your Videos", href: "/studio", icon: VideoCameraIcon },
    { label: "Liked Videos", href: "/liked", icon: ThumbsUpIcon },
    { label: "History", href: "/history", icon: ClockCounterClockwiseIcon },
  ];

  const isSettingsActive = pathname.startsWith("/settings");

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
                className={`flex items-center gap-4 rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                  isActive
                    ? "bg-surface font-bold text-foreground"
                    : "font-medium text-muted hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                <Icon size={22} weight={isActive ? "fill" : "regular"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border-subtle" />

        <div className="space-y-2">
          <div className="flex items-center justify-between px-4">
            <Link
              href="/subscriptions"
              onClick={onNavigate}
              className="text-xs font-semibold uppercase tracking-wider text-muted transition-colors hover:text-foreground"
            >
              Subscriptions
            </Link>
            {subscriptions.length > 0 && (
              <span className="text-[11px] text-muted">
                {subscriptions.length}
              </span>
            )}
          </div>

          {!isLoggedIn ? (
            <p className="px-4 py-1 text-xs text-muted">
              <Link
                href="/login"
                onClick={onNavigate}
                className="font-medium text-accent hover:underline"
              >
                Sign in
              </Link>{" "}
              to see your subscriptions.
            </p>
          ) : subscriptions.length === 0 ? (
            <p className="px-4 py-1 text-xs text-muted">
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
                    className={`flex items-center justify-between rounded-full px-4 py-2 text-sm transition-colors ${
                      isSubActive
                        ? "bg-surface font-semibold text-foreground"
                        : "text-secondary hover:bg-surface-hover"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {sub.image ? (
                        <Image
                          src={sub.image}
                          alt={sub.name}
                          width={24}
                          height={24}
                          className="h-6 w-6 shrink-0 rounded-full border border-border-subtle object-cover"
                        />
                      ) : (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-ink">
                          {sub.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="truncate">{sub.name}</span>
                    </div>

                    {sub.hasNew && (
                      <span
                        title="New video"
                        className="h-2 w-2 shrink-0 rounded-full bg-accent"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-border-subtle" />

        <div className="space-y-1">
          <Link
            href={channelHref}
            onClick={onNavigate}
            className="block px-4 text-xs font-semibold uppercase tracking-wider text-muted transition-colors hover:text-foreground"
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
                className={`flex items-center gap-4 rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                  isActive
                    ? "bg-surface font-bold text-foreground"
                    : "font-medium text-muted hover:bg-surface-hover hover:text-foreground"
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
              className={`flex items-center gap-4 rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                pathname === "/admin"
                  ? "border border-accent/30 bg-accent-soft font-bold text-accent-soft-fg"
                  : "font-medium text-accent-soft-fg hover:bg-accent-soft"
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

        <div className="border-t border-border-subtle" />

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            className="flex w-full items-center justify-between rounded-full px-4 py-2.5 text-[15px] font-medium text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <span>More</span>
            <CaretDownIcon
              size={16}
              weight="bold"
              className={`transition-transform duration-200 ${
                moreOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {moreOpen && (
            <Link
              href="/settings"
              onClick={onNavigate}
              className={`flex items-center gap-4 rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                isSettingsActive
                  ? "bg-surface font-bold text-foreground"
                  : "font-medium text-muted hover:bg-surface-hover hover:text-foreground"
              }`}
            >
              <GearIcon
                size={22}
                weight={isSettingsActive ? "fill" : "regular"}
              />
              <span>Settings</span>
            </Link>
          )}
        </div>
      </div>

      <div className="mt-2 pt-2">
        <Link
          href="/upload"
          onClick={onNavigate}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-pill-active px-4 py-3 text-sm font-bold text-pill-active-fg transition-opacity hover:opacity-90"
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
        <div className="fixed inset-0 z-50 flex overflow-hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeDrawer}
            className="fixed inset-0 bg-canvas/55 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-64 shrink-0 flex-col justify-start gap-4 overflow-y-auto border-r border-border-subtle bg-canvas px-3 py-4 text-foreground [scrollbar-color:var(--border-strong)_var(--bg-canvas)] scrollbar-thin [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-canvas [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border-strong">
            <div className="mb-4 flex items-center gap-3 px-1">
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Close sidebar"
                className="flex h-10 w-10 items-center justify-center rounded-full text-secondary hover:bg-surface-hover hover:text-foreground"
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
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-18 shrink-0 flex-col items-center gap-1 border-r border-border-subtle bg-canvas py-3 text-foreground md:flex">
          {miniNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-3 text-[10px] transition-colors ${
                  isActive
                    ? "bg-surface font-semibold text-foreground"
                    : "text-muted hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                <Icon size={22} weight={isActive ? "fill" : "regular"} />
                <span className="max-w-full truncate px-1">{item.label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              className={`flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-3 text-[10px] transition-colors ${
                pathname === "/admin"
                  ? "bg-accent-soft font-semibold text-accent-soft-fg"
                  : "text-accent-soft-fg hover:bg-accent-soft"
              }`}
            >
              <ShieldCheckIcon
                size={22}
                weight={pathname === "/admin" ? "fill" : "regular"}
              />
              <span className="max-w-full truncate px-1">Admin</span>
            </Link>
          )}

          <Link
            href="/settings"
            className={`flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-3 text-[10px] transition-colors ${
              pathname.startsWith("/settings")
                ? "bg-surface font-semibold text-foreground"
                : "text-muted hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            <GearIcon
              size={22}
              weight={pathname.startsWith("/settings") ? "fill" : "regular"}
            />
            <span className="max-w-full truncate px-1">More</span>
          </Link>
        </aside>
      ) : (
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col justify-start gap-6 overflow-y-auto border-r border-border-subtle bg-canvas px-3 py-4 text-foreground md:flex [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-canvas [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border-strong hover:[&::-webkit-scrollbar-thumb]:bg-muted">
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
