"use client";

import { ListIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useSidebar } from "./Sidebar-context";

export function NavbarLeft() {
  const { toggleSidebar } = useSidebar();

  return (
    <div className="flex items-center gap-3 shrink-0">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
        className="flex h-10 w-10 items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
      >
        <ListIcon size={22} weight="bold" />
      </button>

      <Link href="/" className="flex items-center">
        <Image
          src="/Watchly Chrome Logo on Green.png"
          alt="Watchly"
          width={130}
          height={36}
          preload
          className="h-8 w-auto object-contain"
        />
      </Link>
    </div>
  );
}
