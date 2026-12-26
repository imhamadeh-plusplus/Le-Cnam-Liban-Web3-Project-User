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
