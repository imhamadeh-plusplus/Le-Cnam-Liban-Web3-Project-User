/** biome-ignore-all assist/source/organizeImports: <ignore extension> */
"use client";
import Image from "next/image";

import Link from "next/link";
import { ListIcon } from "@phosphor-icons/react";
import { useSidebar } from "./Sidebar-context";

export function NavbarLeft() {
  const { toggleSidebar } = useSidebar();

  return (
    <div className="flex items-center gap-3 shrink-0">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
        className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-zinc-900 hover:text-white"
      >
        <ListIcon size={22} weight="bold" />
      </button>

      <Link href="/" className="flex items-center">
        <Image
            src="/Watchly Chrome Logo on Green.png"
            alt="Watchly"
            width={130}
            height={36}
            priority
            className="h-8 w-auto object-contain"
        />
      </Link>
    </div>
  );
}