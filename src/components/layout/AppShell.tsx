"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AgeGate } from "@/components/layout/AgeGate";
import { ProvisionalBanner } from "@/components/layout/ProvisionalBanner";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {!isAdmin ? <ProvisionalBanner /> : null}
      {!isAdmin ? <SiteHeader /> : null}
      {!isAdmin ? <AgeGate /> : null}
      <main id="main" className={isAdmin ? "admin-root-main" : "site-main"}>
        {children}
      </main>
      {!isAdmin ? <SiteFooter /> : null}
      {!isAdmin ? <MobileBottomNav /> : null}
    </>
  );
}
