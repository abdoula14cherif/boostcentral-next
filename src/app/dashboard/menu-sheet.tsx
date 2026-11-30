"use client";

import { LogOut, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { logout } from "@/app/auth/actions";
import { Avatar } from "@/components/avatar";
import { MENU_GROUPS } from "./nav-items";

type MenuSheetProps = {
  open: boolean;
  onClose: () => void;
  name: string;
  email: string | null;
};

export function MenuSheet({ open, onClose, name, email }: MenuSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white p-0 text-nuit backdrop:bg-nuit/50 open:animate-[sheet-up_0.25s_ease-out]"
    >
      <div className="flex flex-col gap-6 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
        <div className="sticky top-0 z-10 -mx-5 -mt-5 flex items-center gap-3 bg-white px-5 pb-3 pt-5">
          <Avatar name={name} className="size-11 text-lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{name}</p>
            {email && <p className="truncate text-sm text-nuit/60">{email}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="rounded-lg p-2 text-nuit/60 transition-colors hover:text-nuit"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {MENU_GROUPS.map((group) => (
          <section key={group.title} aria-label={group.title}>
            <h2 className="px-1 pb-2 text-sm font-medium text-nuit/60">{group.title}</h2>
            <ul className="divide-y divide-brume overflow-hidden rounded-2xl border border-brume">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    {item.ready ? (
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className="flex items-center gap-3 px-4 py-3.5 font-medium transition-colors hover:bg-fond"
                      >
                        <Icon className="size-5 text-cobalt" aria-hidden="true" />
                        {item.label}
                      </Link>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="flex items-center gap-3 px-4 py-3.5 text-nuit/40"
                      >
                        <Icon className="size-5" aria-hidden="true" />
                        {item.label}
                        <span className="ml-auto rounded-full bg-fond px-2 py-0.5 text-[11px] font-medium text-nuit/50">
                          Bientôt
                        </span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-brume px-4 py-3 font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut className="size-5" aria-hidden="true" />
            Déconnexion
          </button>
        </form>
      </div>
    </dialog>
  );
}
