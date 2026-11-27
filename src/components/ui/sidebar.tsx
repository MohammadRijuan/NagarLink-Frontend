"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { Dialog } from "@base-ui/react/dialog";
import { PanelLeft } from "lucide-react";
import type { ComponentProps, Dispatch, SetStateAction } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { cn } from "@/lib/utils/cn";

interface SidebarContextValue {
  isMobile: boolean;
  open: boolean;
  openMobile: boolean;
  setOpen: (open: boolean) => void;
  setOpenMobile: Dispatch<SetStateAction<boolean>>;
  state: "expanded" | "collapsed";
  toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("Sidebar components must be used inside SidebarProvider.");
  }
  return context;
}

interface SidebarProviderProps extends ComponentProps<"div"> {
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
}

export function SidebarProvider({
  children,
  className,
  defaultOpen = true,
  onOpenChange,
  open: openProp,
  ...props
}: SidebarProviderProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [openMobile, setOpenMobile] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const open = openProp ?? uncontrolledOpen;
  const state = open ? "expanded" : "collapsed";

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateIsMobile = () => {
      setIsMobile(mediaQuery.matches);
      if (!mediaQuery.matches) {
        setOpenMobile(false);
      }
    };
    updateIsMobile();
    mediaQuery.addEventListener("change", updateIsMobile);
    return () => mediaQuery.removeEventListener("change", updateIsMobile);
  }, []);

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (openProp === undefined) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, openProp],
  );

  const toggleSidebar = useCallback(() => {
    if (isMobile || window.matchMedia("(max-width: 767px)").matches) {
      setOpenMobile((current) => !current);
      return;
    }
    setOpen(!open);
  }, [isMobile, open, setOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "b" ||
        (!event.metaKey && !event.ctrlKey) ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }

      event.preventDefault();
      toggleSidebar();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  return (
    <SidebarContext.Provider
      value={{
        isMobile,
        open,
        openMobile,
        setOpen,
        setOpenMobile,
        state,
        toggleSidebar,
      }}
    >
      <div
        className={cn(
          "group/sidebar-wrapper flex min-h-svh w-full bg-canvas",
          className,
        )}
        data-state={state}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

interface SidebarProps extends ComponentProps<"aside"> {
  collapsible?: "icon" | "none" | "offcanvas";
  side?: "left" | "right";
  variant?: "floating" | "inset" | "sidebar";
}

export function Sidebar({
  children,
  className,
  collapsible = "icon",
  side = "left",
  variant = "sidebar",
  ...props
}: SidebarProps) {
  const { isMobile, open, openMobile, setOpenMobile, state } = useSidebar();
  const desktopWidth =
    collapsible === "none" || open
      ? "w-64"
      : collapsible === "icon"
        ? "w-16"
        : "w-0";
  const desktopOffset =
    collapsible === "offcanvas" && !open
      ? side === "left"
        ? "-translate-x-full"
        : "translate-x-full"
      : "";
  const sidePosition = side === "left" ? "left-0 border-r" : "right-0 border-l";

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "hidden shrink-0 transition-[width] duration-200 md:block",
          desktopWidth,
        )}
      />
      <aside
        className={cn(
          "group/sidebar fixed inset-y-0 z-30 hidden h-svh flex-col border-border bg-surface text-foreground transition-[width,transform] duration-200 md:flex",
          sidePosition,
          desktopWidth,
          desktopOffset,
          variant === "floating" &&
            "m-2 h-[calc(100svh-1rem)] rounded-md border shadow-sm",
          className,
        )}
        data-collapsible={open ? "none" : collapsible}
        data-side={side}
        data-state={state}
        {...props}
      >
        <div className="flex size-full flex-col">{children}</div>
      </aside>
      <Dialog.Root onOpenChange={setOpenMobile} open={isMobile && openMobile}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/30" />
          <Dialog.Popup
            className={cn(
              "group/sidebar fixed inset-y-0 z-50 flex h-svh w-[min(18rem,calc(100vw-2rem))] flex-col border-border bg-surface text-foreground shadow-xl outline-none",
              side === "left" ? "left-0 border-r" : "right-0 border-l",
            )}
          >
            <Dialog.Title className="sr-only">
              NagarLink navigation
            </Dialog.Title>
            <div className="flex size-full flex-col">{children}</div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-b border-border p-3",
        className,
      )}
      data-slot="sidebar-header"
      {...props}
    />
  );
}

export function SidebarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-3",
        className,
      )}
      data-slot="sidebar-content"
      {...props}
    />
  );
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-border p-3",
        className,
      )}
      data-slot="sidebar-footer"
      {...props}
    />
  );
}

export function SidebarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <section
      className={cn("flex min-w-0 flex-col gap-2", className)}
      data-slot="sidebar-group"
      {...props}
    />
  );
}

export function SidebarGroupLabel({
  className,
  ...props
}: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "px-3 text-xs font-semibold uppercase tracking-[0.12em] text-foreground-secondary group-data-[collapsible=icon]/sidebar:hidden",
        className,
      )}
      data-slot="sidebar-group-label"
      {...props}
    />
  );
}

export function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn("flex min-w-0 flex-col gap-1", className)}
      data-slot="sidebar-menu"
      {...props}
    />
  );
}

export function SidebarMenuItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      className={cn("group/menu-item relative min-w-0", className)}
      data-slot="sidebar-menu-item"
      {...props}
    />
  );
}

interface SidebarMenuButtonProps extends ComponentProps<typeof BaseButton> {
  isActive?: boolean;
}

export function SidebarMenuButton({
  children,
  className,
  isActive = false,
  onClick,
  ...props
}: SidebarMenuButtonProps) {
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <BaseButton
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-sm font-medium text-foreground-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary group-data-[collapsible=icon]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:px-0",
        isActive && "bg-primary-soft font-semibold text-primary",
        className,
      )}
      data-active={isActive}
      data-slot="sidebar-menu-button"
      onClick={(event) => {
        onClick?.(event);
        if (isMobile) {
          setOpenMobile(false);
        }
      }}
      {...props}
    >
      {children}
    </BaseButton>
  );
}

export function SidebarTrigger({
  className,
  onClick,
  ...props
}: ComponentProps<typeof BaseButton>) {
  const { isMobile, openMobile, state, toggleSidebar } = useSidebar();

  return (
    <BaseButton
      aria-expanded={isMobile ? openMobile : state === "expanded"}
      aria-label="Toggle dashboard navigation"
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-foreground hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className,
      )}
      data-slot="sidebar-trigger"
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      type="button"
      {...props}
    >
      <PanelLeft aria-hidden="true" size={18} />
      <span className="sr-only">Toggle dashboard navigation</span>
    </BaseButton>
  );
}

export function SidebarInset({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex min-h-svh min-w-0 flex-1 flex-col", className)}
      data-slot="sidebar-inset"
      {...props}
    />
  );
}
