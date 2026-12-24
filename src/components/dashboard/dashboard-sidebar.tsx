"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  FileCheck2,
  LayoutDashboard,
  MessageSquareText,
  Search,
  Tags,
  UserRoundCog,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DashboardNavigationItem } from "@/types/dashboard";
import { cn } from "@/utils/cn";

const navigationIcons: Record<DashboardNavigationItem["icon"], LucideIcon> = {
  overview: LayoutDashboard,
  marketplace: Search,
  users: Users,
  staff: UserRoundCog,
  applications: FileCheck2,
  departments: Building2,
  categories: Tags,
  assignments: BriefcaseBusiness,
  feedback: MessageSquareText,
};

export function DashboardSidebar({
  navigation,
  roleLabel,
  onNavigate,
  id,
}: {
  navigation: DashboardNavigationItem[];
  roleLabel: string;
  onNavigate?: () => void;
  id?: string;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-5 py-4">
        <Link
          href="/dashboard"
          className="font-heading text-lg font-semibold text-foreground"
          onClick={onNavigate}
        >
          NagarLink
        </Link>
        <p className="mt-1 text-xs font-medium text-muted-foreground">
          {roleLabel} workspace
        </p>
      </div>
      <nav
        className="flex-1 space-y-1 p-3"
        aria-label={`${roleLabel} dashboard navigation`}
        id={id}
      >
        {navigation.map((item) => {
          const active =
            item.kind === "dashboard" &&
            (pathname === item.href || pathname.startsWith(`${item.href}/`));
          const Icon = navigationIcons[item.icon];

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span className="min-w-0 flex-1">{item.label}</span>
              {item.count && item.count > 0 ? (
                <span
                  className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold leading-none text-primary-foreground"
                  aria-label={`${item.count} pending`}
                >
                  {item.count > 99 ? "99+" : item.count}
                </span>
              ) : null}
              {item.kind === "public" ? (
                <ArrowUpRight className="ml-auto size-4" aria-hidden="true" />
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
