/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClockCounterClockwiseIcon,
  CompassIcon,
  HouseIcon,
  PlusIcon,
  ThumbsUpIcon,
  UserCircleIcon,
  UsersThreeIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";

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
  { label: "Explore", href: "/explore", icon: CompassIcon },
  { label: "Subscriptions", href: "/subscriptions", icon: UsersThreeIcon },
];

export function SidebarClient({
  username,
  subscriptions,
  isLoggedIn,
}: SidebarClientProps) {
  const pathname = usePathname();
  const channelHref = username ? `/@${username}` : "/channel";

  const libraryNav = [
    { label: "Your Channel", href: channelHref, icon: UserCircleIcon },
    { label: "Your Videos", href: "/studio", icon: VideoCameraIcon },
    { label: "Liked Videos", href: "/liked", icon: ThumbsUpIcon },
    { label: "History", href: "/history", icon: ClockCounterClockwiseIcon },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-zinc-800 bg-black text-zinc-100 h-screen sticky top-0 flex flex-col justify-between px-3 py-4 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-zinc-950 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-700 hover:[&::-webkit-scrollbar-thumb]:bg-zinc-600">
      <div className="space-y-5">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3 py-2 text-xl font-extrabold tracking-tight"
        >
          <span className="h-3 w-3 rounded-full bg-emerald-500" />
          <span>UsTube</span>
        </Link>

        <nav className="space-y-1">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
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
          <span className="px-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            You
          </span>

          {libraryNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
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
          className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-colors"
        >
          <PlusIcon size={18} weight="bold" />
          <span>Upload Video</span>
        </Link>
      </div>
    </aside>
  );
}
