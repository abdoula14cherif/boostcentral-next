import { LogOut } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/auth/actions";
import { Logo } from "@/components/logo";
import { NetworkIcon } from "@/components/network-icon";
import { formatFcfa } from "@/lib/format";
import { getCurrentProfile } from "@/services/profile";
import { SidebarNav, TabBar } from "./nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");

  const displayName = profile.full_name ?? profile.email ?? "Mon compte";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto border-r border-brume bg-white px-4 py-6 lg:flex">
        <Link href="/dashboard" aria-label="BoostCentral, tableau de bord" className="px-2">
          <Logo />
        </Link>
        <SidebarNav />
        <form action={logout} className="mt-auto">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-nuit/70 transition-colors hover:bg-fond hover:text-nuit"
          >
            <LogOut className="size-5" aria-hidden="true" />
            Déconnexion
          </button>
        </form>
      </aside>

      <div className="flex min-h-dvh flex-col pb-24 lg:pb-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-brume bg-white/90 px-5 py-3 backdrop-blur lg:hidden">
          <Link href="/dashboard" aria-label="BoostCentral, tableau de bord">
            <Logo />
          </Link>
          <span className="whitespace-nowrap rounded-full bg-fond px-3 py-1.5 text-sm font-semibold tabular-nums">
            {formatFcfa(profile.balance)}
          </span>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-6 lg:px-10 lg:py-10">{children}</main>
      </div>

      <TabBar name={displayName} email={profile.email} />

      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Écrire au support sur WhatsApp"
          className="fixed bottom-24 right-4 z-20 grid size-12 place-items-center rounded-full bg-[#25d366] text-white shadow-lg transition-transform active:scale-95 lg:bottom-6 lg:right-6"
        >
          <NetworkIcon network="whatsapp" className="size-6" />
        </a>
      )}
    </div>
  );
}
