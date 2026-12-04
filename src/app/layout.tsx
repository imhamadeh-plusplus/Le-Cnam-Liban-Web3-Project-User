/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import type { Metadata } from "next";
import "./globals.css";
import "@uploadthing/react/styles.css";
import { SidebarProvider } from "@/components/Sidebar-context";
import { Navbar } from "@/components/Navbar";
import { NavbarShell } from "@/components/Navbar-shell";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Watchly",
  description: "Video sharing platform",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-black text-zinc-100 font-sans">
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