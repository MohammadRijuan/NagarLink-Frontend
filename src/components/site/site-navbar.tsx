"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FindServiceCta } from "@/components/site/find-service-cta";
import { SiteLogo } from "@/components/site/site-logo";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/utils/cn";

const navItems = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Why NagarLink", href: "/#why-nagarlink" },
  { label: "For Providers", href: "/#become-a-provider" },
  { label: "Contact", href: "/contact" },
] as const;

export function SiteNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <SiteLogo />

        <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={
                item.href.startsWith("/#") && pathname === "/"
                  ? item.href.slice(1)
                  : item.href
              }
              className={cn(
                "text-sm font-medium transition-colors",
                item.href === "/contact" && pathname === item.href
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {!isAuthenticated ? (
            <Link
              href="/login"
              className="text-sm font-medium text-foreground hover:text-primary"
            >
              Login
            </Link>
          ) : (
            <Link
              href="/dashboard"
              className="text-sm font-medium text-foreground hover:text-primary"
            >
              Dashboard
            </Link>
          )}
          <FindServiceCta />
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-foreground hover:bg-muted lg:hidden"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-surface px-4 py-4 lg:hidden">
          <nav
            className="mx-auto flex max-w-6xl flex-col"
            aria-label="Mobile navigation"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={
                  item.href.startsWith("/#") && pathname === "/"
                    ? item.href.slice(1)
                    : item.href
                }
                onClick={() => setOpen(false)}
                className={cn(
                  "border-b border-border/70 py-3 text-sm font-medium",
                  item.href === "/contact" && pathname === item.href
                    ? "text-primary"
                    : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 flex items-center justify-between gap-3">
              {!isAuthenticated ? (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium"
                >
                  Login
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium"
                >
                  Dashboard
                </Link>
              )}
              <FindServiceCta />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
