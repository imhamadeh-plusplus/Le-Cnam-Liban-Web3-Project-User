"use client";

import {
  CaretDownIcon,
  GearIcon,
  UserCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface UserMenuProps {
  name: string;
  username: string | null;
  image: string | null;
  channelHref: string;
}

export function UserMenu({
  name,
  username,
  image,
  channelHref,
}: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-700 hover:bg-zinc-800"
      >
        {image ? (
          <Image
            src={image}
            alt={name}
            width={24}
            height={24}
            className="h-6 w-6 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-black">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="max-w-30 truncate">{name}</span>
        <CaretDownIcon
          size={13}
          weight="bold"
          className={`text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-2xl border border-zinc-800 bg-zinc-950/95 p-1.5 shadow-2xl backdrop-blur-md"
        >
          <div className="border-b border-zinc-800/80 px-3.5 py-3">
            <p className="truncate text-lg font-semibold text-zinc-100">
              {name}
            </p>
            {username && (
              <p className="truncate text-md text-zinc-400">@{username}</p>
            )}
          </div>

          <div className="pt-1 flex flex-col gap-0.5">
            <Link
              href={channelHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-200 transition-colors hover:bg-zinc-900 hover:text-emerald-400"
            >
              <UserCircleIcon size={18} />
              <span>View your channel</span>
            </Link>

            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-200 transition-colors hover:bg-zinc-900 hover:text-emerald-400"
            >
              <GearIcon size={18} />
              <span>Settings</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
