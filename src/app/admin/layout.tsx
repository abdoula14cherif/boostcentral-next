import Link from "next/link";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/security/admin";
import { AdminNav } from "./admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-dvh">
      <header className="border-b border-brume bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <Link href="/admin" aria-label="Administration">
              <Logo />
            </Link>
            <span className="rounded-full bg-nuit px-3 py-1 text-xs font-semibold text-white">Admin</span>
          </div>
          <Link href="/dashboard" className="text-sm font-medium text-nuit/60 transition-colors hover:text-nuit">
            Mon espace
          </Link>
        </div>
        <div className="mx-auto max-w-5xl px-5 pb-3">
          <AdminNav />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-6">{children}</main>
    </div>
  );
}
