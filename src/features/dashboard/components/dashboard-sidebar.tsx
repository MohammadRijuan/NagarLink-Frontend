"use client";

import { Landmark } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { AuthNavigation } from "@/features/auth/components/auth-navigation";
import type { AuthUser } from "@/features/auth/types/auth";
import { ROLE_LABELS, type UserRole } from "@/lib/auth/roles";
import { DASHBOARD_NAVIGATION } from "../config/dashboard-config";

interface DashboardSidebarProps {
  role?: UserRole;
  user?: AuthUser;
}

export function DashboardSidebar({ role, user }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { state } = useSidebar();
  const navigationItems = role ? DASHBOARD_NAVIGATION[role] : null;

  return (
    <Sidebar aria-label="Primary navigation">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              aria-label="NagarLink home"
              render={<Link href="/" />}
              title="NagarLink"
            >
              <Landmark aria-hidden="true" size={20} />
              <span className="font-semibold text-foreground group-data-[collapsible=icon]/sidebar:hidden">
                NagarLink
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu className="min-h-24">
            {navigationItems
              ? navigationItems.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== `/` && pathname.startsWith(`${item.href}/`));
                  const Icon = item.icon;

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        aria-label={item.label}
                        isActive={isActive}
                        render={<Link href={item.href} />}
                        title={item.label}
                      >
                        <Icon aria-hidden="true" size={18} />
                        <span className="group-data-[collapsible=icon]/sidebar:hidden">
                          {item.label}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })
              : [0, 1].map((item) => (
                  <li
                    aria-hidden="true"
                    className="flex min-h-11 items-center gap-3 px-3"
                    key={item}
                  >
                    <span className="size-4 animate-pulse rounded bg-surface-muted" />
                    <span className="h-4 w-28 animate-pulse rounded bg-surface-muted group-data-[collapsible=icon]/sidebar:hidden" />
                  </li>
                ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="min-w-0 px-1 group-data-[collapsible=icon]/sidebar:hidden">
          {user ? (
            <>
              <p className="truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="mt-0.5 text-xs text-foreground-secondary">
                {ROLE_LABELS[user.role]}
              </p>
            </>
          ) : (
            <div aria-hidden="true" className="space-y-2 py-1">
              <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-16 animate-pulse rounded bg-surface-muted" />
            </div>
          )}
        </div>
        <AuthNavigation
          compact={state === "collapsed"}
          showDashboardLink={false}
          showProfile={false}
          showGuestLinks={false}
          showSessionStatus={false}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
