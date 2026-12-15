"use client";

import type { ReactNode } from "react";
import { useSidebar } from "./Sidebar-context";

export function NavbarShell({ children }: { children: ReactNode }) {
  const { isAuthPage } = useSidebar();

  if (isAuthPage) {
    return null;
  }

  return <>{children}</>;
}
