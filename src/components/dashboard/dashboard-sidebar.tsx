"use client";

import type { User } from "@supabase/supabase-js";
import {
  Home,
  type LucideIcon,
  Menu,
  RefreshCw,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SignOutButton } from "~/components/auth/sign-out-button";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import { cn } from "~/lib/utils";

interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_LINKS: NavLink[] = [
  { href: "/dashboard", label: "Classes", icon: Home },
];
const WHAT_IF_LINK: NavLink = {
  href: "/dashboard/what-if",
  label: "What-If",
  icon: SlidersHorizontal,
};
const SYNC_LINK: NavLink = {
  href: "/dashboard/sync",
  label: "Auto Sync",
  icon: RefreshCw,
};
const AI_LINK: NavLink = {
  href: "/dashboard/ai",
  label: "AI Assistant",
  icon: Sparkles,
};
const SETTINGS_LINK: NavLink = {
  href: "/settings",
  label: "Settings",
  icon: Settings,
};
const ADMIN_LINK: NavLink = {
  href: "/admin",
  label: "Admin",
  icon: ShieldCheck,
};

function initialsFor(user: User) {
  const source = user.user_metadata?.full_name ?? user.email ?? "?";
  return source.slice(0, 2).toUpperCase();
}

// Settings has a sub-route (/settings/billing) that should still light up
// the parent nav item; Classes must stay an exact match so it doesn't also
// light up for the other /dashboard/* leaf routes, which have their own links.
function isLinkActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({
  links,
  pathname,
  onNavigate,
}: {
  links: NavLink[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-0.5">
      {links.map((link) => {
        const active = isLinkActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/65 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            <link.icon className="size-4 shrink-0" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Wordmark() {
  return (
    <span className="text-[15px] font-bold tracking-tight text-sidebar-foreground">
      GradeIt<span className="text-primary">Right</span>
    </span>
  );
}

function UserRow({ user, isAdmin }: { user: User; isAdmin: boolean }) {
  return (
    <div className="flex items-center gap-2.5 border-t border-sidebar-border px-3 py-3">
      <Avatar className="size-8 shrink-0">
        <AvatarFallback className="bg-primary text-xs font-medium text-primary-foreground">
          {initialsFor(user)}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-xs font-medium text-sidebar-foreground">
          {user.email}
        </span>
        {isAdmin && (
          <span className="text-[11px] text-sidebar-foreground/50">Admin</span>
        )}
      </div>
      <SignOutButton />
    </div>
  );
}

export function DashboardSidebar({
  user,
  isAdmin = false,
  isPremium = false,
}: {
  user: User;
  isAdmin?: boolean;
  isPremium?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    ...NAV_LINKS,
    WHAT_IF_LINK,
    ...(isPremium ? [SYNC_LINK, AI_LINK] : []),
    SETTINGS_LINK,
    ...(isAdmin ? [ADMIN_LINK] : []),
  ];

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon-sm"
              className="shrink-0"
              aria-label="Open menu"
            >
              <Menu className="size-4.5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex w-72 flex-col border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
          >
            <SheetHeader className="border-b border-sidebar-border px-4 py-3.5">
              <SheetTitle asChild>
                <div className="text-left">
                  <Wordmark />
                </div>
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-1 flex-col justify-between overflow-y-auto">
              <div className="px-3 py-3">
                <NavList
                  links={links}
                  pathname={pathname}
                  onNavigate={() => setOpen(false)}
                />
              </div>
              <UserRow user={user} isAdmin={isAdmin} />
            </div>
          </SheetContent>
        </Sheet>
        <Wordmark />
      </header>

      <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-14 shrink-0 items-center px-4">
          <Link href="/dashboard">
            <Wordmark />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <NavList links={links} pathname={pathname} />
        </div>
        <UserRow user={user} isAdmin={isAdmin} />
      </aside>
    </>
  );
}
