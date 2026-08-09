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

export function DashboardNavbar({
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
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-6">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              className="gap-2 border-border/80 px-2.5 text-muted-foreground shadow-xs hover:text-foreground sm:px-3"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
              <span className="hidden text-sm font-medium sm:inline">Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader className="border-b border-border/60">
              <SheetTitle className="text-lg font-bold tracking-tight">
                GradeIt<span className="text-primary">Right</span>
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-2">
              {links.map((link, i) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    style={{
                      animationDelay: `${80 + i * 60}ms`,
                      animationFillMode: "both",
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      "animate-in fade-in slide-in-from-left-4 duration-300 ease-out",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    <link.icon className="size-4.5 shrink-0" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/dashboard" className="text-lg font-bold tracking-tight">
          GradeIt<span className="text-primary">Right</span>
        </Link>

        <div className="ml-auto flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary text-xs text-primary-foreground">
              {initialsFor(user)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[10rem] truncate text-sm text-muted-foreground md:inline">
            {user.email}
          </span>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
