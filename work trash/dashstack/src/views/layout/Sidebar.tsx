"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid, ShoppingBag, ClipboardList, PackageSearch, Inbox,
  FileText, Users, Table as TableIcon, Settings, LogOut, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { mainNav, pagesNav, NavItem } from "./navConfig";

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  LayoutGrid, ShoppingBag, ClipboardList, PackageSearch, Inbox,
  FileText, Users, Table: TableIcon, Settings,
};

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = iconMap[item.icon];
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all",
        active
          ? "bg-primary-500 text-white shadow-soft"
          : "text-ink-500 hover:bg-primary-50 hover:text-primary-600"
      )}
    >
      {active && (
        <span className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary-500" />
      )}
      {Icon && <Icon size={18} className={active ? "text-white" : "text-ink-300 group-hover:text-primary-500"} />}
      {item.label}
    </Link>
  );
}

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-white px-4 py-6 transition-transform duration-200 lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="mb-8 flex items-center justify-between px-2">
          <Link href="/dashboard" className="text-xl font-bold tracking-tight">
            <span className="text-primary-500">Dash</span>
            <span className="text-ink-900">Stack</span>
          </Link>
          <button onClick={onClose} className="rounded-lg p-1 text-ink-500 hover:bg-surface lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto pl-4 pr-1">
          {mainNav.map((item) => (
            <NavLink key={item.href} item={item} active={pathname.startsWith(item.href)} />
          ))}

          <p className="mb-1 mt-6 px-4 text-xs font-semibold uppercase tracking-wider text-ink-300">
            Pages
          </p>
          {pagesNav
            .filter((i) => i.href !== "/settings")
            .map((item) => (
              <NavLink key={item.href} item={item} active={pathname.startsWith(item.href)} />
            ))}
        </nav>

        <div className="mt-4 flex flex-col gap-1 border-t border-surface pt-4 pl-4 pr-1">
          <NavLink item={pagesNav.find((i) => i.href === "/settings")!} active={pathname.startsWith("/settings")} />
          <button className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-ink-500 transition-all hover:bg-red-50 hover:text-red-500">
            <LogOut size={18} className="text-ink-300" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
