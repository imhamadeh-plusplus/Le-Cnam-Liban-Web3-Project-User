/** biome-ignore-all lint/correctness/noUnusedVariables: <ignoring extension> */
import "./globals.css";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { NavbarShell } from "@/components/Navbar-shell";
import { Sidebar } from "@/components/Sidebar";
import { SidebarProvider } from "@/components/Sidebar-context";

export const metadata: Metadata = {
  title: "Watchly",
  description: "Video sharing platform",
};

const themeScript = `
(function () {
  var match = document.cookie.match(/(?:^|; )watchly-theme=(light|dark)/);
  var theme = match ? match[1] : null;

  if (theme) {
    // Refresh 7-day sliding expiry on every visit
    document.cookie = "watchly-theme=" + theme + "; path=/; max-age=604800; samesite=lax";
  } else {
    // First visit with no cookie: follow OS preference
    theme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  document.documentElement.setAttribute("data-theme", theme);
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script src="/theme-init.js" />
      </head>

      <body className="min-h-full flex flex-col bg-canvas text-foreground font-sans">
        <SidebarProvider>
          <NavbarShell>
            <Navbar />
          </NavbarShell>
          <div className="flex flex-1 min-w-0">
            <Sidebar />
            <div className="flex flex-1 flex-col min-w-0">{children}</div>
          </div>
        </SidebarProvider>
      </body>
    </html>
  );
}
