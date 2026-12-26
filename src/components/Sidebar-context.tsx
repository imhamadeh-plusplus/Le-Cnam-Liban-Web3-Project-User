"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface SidebarContextValue {
  pathname: string;
  isCollapsed: boolean;
  isDrawerOpen: boolean;
  isWatchPage: boolean;
  isSettingsPage: boolean;
  isAuthPage: boolean;
  toggleSidebar: () => void;
  closeDrawer: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({
  pathname: "/",
  isCollapsed: false,
  isDrawerOpen: false,
  isWatchPage: false,
  isSettingsPage: false,
  isAuthPage: false,
  toggleSidebar: () => {},
  closeDrawer: () => {},
});

function PathnameWatcher({
  onPathChange,
}: {
  onPathChange: (pathname: string) => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    onPathChange(pathname);
  }, [pathname, onPathChange]);

  return null;
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState("/");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isWatchPage = pathname.startsWith("/watch");
  const isSettingsPage = pathname.startsWith("/settings");
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  const handlePathChange = useCallback((nextPath: string) => {
    setPathname(nextPath);
    setIsDrawerOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isWatchPage || isSettingsPage || isMobile) {
      setIsDrawerOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  }, [isWatchPage, isSettingsPage]);

  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  return (
    <SidebarContext.Provider
      value={{
        pathname,
        isCollapsed,
        isDrawerOpen,
        isWatchPage,
        isSettingsPage,
        isAuthPage,
        toggleSidebar,
        closeDrawer,
      }}
    >
      <Suspense fallback={null}>
        <PathnameWatcher onPathChange={handlePathChange} />
      </Suspense>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  return useContext(SidebarContext);
}
