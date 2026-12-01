"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AgeGate } from "@/components/layout/AgeGate";
import { ProvisionalBanner } from "@/components/layout/ProvisionalBanner";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { DiscoveryRail } from "@/components/layout/DiscoveryRail";
import { TopBrowseBar } from "@/components/layout/TopBrowseBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <main id="main" className="admin-root-main">
          {children}
        </main>
      </>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ProvisionalBanner />
      <AgeGate />
      <div className="discovery-shell">
        <DiscoveryRail />
        <div className="discovery-column">
          <div className="discovery-mobile-header">
            <SiteHeader />
          </div>
          <TopBrowseBar />
          <main id="main" className="site-main site-main--discovery">
            {children}
          </main>
          <SiteFooter />
        </div>
      </div>
      <MobileBottomNav />
    </>
  );
}
