"use client";

import { Menu as MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuSheet } from "./menu-sheet";
import { HOME_ITEM, MENU_GROUPS, PRIMARY_ITEMS, type NavItem } from "./nav-items";

function useIsActive() {
  const pathname = usePathname();
  return (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  if (!item.ready) {
    return (
      <span
        aria-disabled="true"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-nuit/40"
      >
        <Icon className="size-5" aria-hidden="true" />
        {item.label}
        <span className="ml-auto rounded-full bg-fond px-2 py-0.5 text-[11px] font-medium text-nuit/50">
          Bientôt
        </span>
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
        active ? "bg-cobalt/10 text-cobalt" : "text-nuit/70 hover:bg-fond hover:text-nuit"
      }`}
    >
      <Icon className="size-5" aria-hidden="true" />
      {item.label}
    </Link>
  );
}

export function SidebarNav() {
  const isActive = useIsActive();
  const groups = [{ title: "", items: [HOME_ITEM] }, ...MENU_GROUPS];

  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.title || "home"} className="flex flex-col gap-1">
          {group.title && <p className="px-3 pb-1 text-xs font-medium text-nuit/50">{group.title}</p>}
          {group.items.map((item) => (
            <SidebarLink key={item.href} item={item} active={isActive(item)} />
          ))}
        </div>
      ))}
    </nav>
  );
}

const TAB_BASE = "relative flex w-full flex-col items-center gap-1 py-2.5 text-xs";

function TabLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  const content = (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-x-6 top-0 h-0.5 rounded-b-full transition-colors ${
          active ? "bg-braise" : "bg-transparent"
        }`}
      />
      <Icon className={`size-5 ${active ? "text-braise" : ""}`} aria-hidden="true" />
      {item.label}
    </>
  );

  if (!item.ready) {
    return (
      <span aria-disabled="true" className={`${TAB_BASE} text-nuit/35`}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${TAB_BASE} font-medium ${active ? "text-nuit" : "text-nuit/60"}`}
    >
      {content}
    </Link>
  );
}

export function TabBar({ name, email }: { name: string; email: string | null }) {
  const isActive = useIsActive();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-brume bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="flex">
          {PRIMARY_ITEMS.map((item) => (
            <li key={item.href} className="flex-1">
              <TabLink item={item} active={isActive(item)} />
            </li>
          ))}
          <li className="flex-1">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setMenuOpen(true)}
              className={`${TAB_BASE} font-medium text-nuit/60`}
            >
              <MenuIcon className="size-5" aria-hidden="true" />
              Menu
            </button>
          </li>
        </ul>
      </nav>
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} name={name} email={email} />
    </>
  );
}
