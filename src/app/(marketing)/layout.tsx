import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNavbar } from "@/components/site/site-navbar";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <SiteNavbar />
      {children}
      <SiteFooter />
    </div>
  );
}
