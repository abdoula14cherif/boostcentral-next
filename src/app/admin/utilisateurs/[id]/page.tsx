import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import { orderStatus } from "@/lib/order-status";
import { getUserDetail } from "@/services/admin";
import { BalanceForm } from "./balance-form";
import { BanForm } from "./ban-form";

export const metadata = { title: "Utilisateur" };

export default async function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const detail = await getUserDetail(id);
  if (!detail) notFound();

  const { user, orders, recharges } = detail;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/admin/utilisateurs"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-nuit/60 transition-colors hover:text-nuit"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Utilisateurs
      </Link>

      <header>
        <h1 className="break-all font-display text-2xl font-bold tracking-tight">{user.email ?? "Compte"}</h1>
        <p className="text-sm text-nuit/60">
          {user.full_name ?? "—"} · {user.country ?? "—"} · inscrit le {user.created_at ? formatDay(user.created_at) : "—"}
        </p>
        {user.banni && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            Compte suspendu{user.banni_raison ? ` : ${user.banni_raison}` : "."}
          </p>
        )}
      </header>

      <dl className="grid grid-cols-3 divide-x divide-brume rounded-2xl border border-brume bg-white">
        <div className="px-4 py-4">
          <dt className="text-xs text-nuit/60">Solde</dt>
          <dd className="mt-1 truncate font-display text-xl font-bold tabular-nums text-cobalt">
            {formatInteger(user.balance ?? 0)}
          </dd>
        </div>
        <div className="px-4 py-4">
          <dt className="text-xs text-nuit/60">Points</dt>
          <dd className="mt-1 font-display text-xl font-bold tabular-nums text-braise">
            {formatInteger(user.points ?? 0)}
          </dd>
        </div>
        <div className="px-4 py-4">
          <dt className="text-xs text-nuit/60">Niveau</dt>
          <dd className="mt-1 font-display text-xl font-bold capitalize">{user.vip_tier_vu ?? "bronze"}</dd>
        </div>
      </dl>

      <section className="rounded-2xl border border-brume bg-white p-5">
        <h2 className="mb-4 font-semibold">Ajuster le solde</h2>
        <BalanceForm userId={user.id} />
      </section>

      <section className="rounded-2xl border border-brume bg-white p-5">
        <h2 className="mb-4 font-semibold">Suspension</h2>
        <BanForm userId={user.id} banned={Boolean(user.banni)} />
      </section>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        <h2 className="border-b border-brume px-5 py-4 font-semibold">Dernières commandes</h2>
        {orders.length > 0 ? (
          <ul className="divide-y divide-brume">
            {orders.map((order) => {
              const status = orderStatus(String(order.statut));
              return (
                <li key={String(order.id)} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{String(order.service ?? "Commande")}</p>
                    <p className="text-xs text-nuit/60">{formatDay(String(order.created_at))}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-semibold tabular-nums">{formatFcfa(Number(order.prix_total ?? 0))}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.pill}`}>{status.label}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-5 text-sm text-nuit/60">Aucune commande.</p>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        <h2 className="border-b border-brume px-5 py-4 font-semibold">Dernières recharges</h2>
        {recharges.length > 0 ? (
          <ul className="divide-y divide-brume">
            {recharges.map((item) => (
              <li key={String(item.id)} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                <span className="font-semibold tabular-nums">{formatFcfa(Number(item.montant_fcfa ?? 0))}</span>
                <span className="text-xs text-nuit/60">
                  {String(item.statut)} · {formatDay(String(item.created_at))}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-5 text-sm text-nuit/60">Aucune recharge.</p>
        )}
      </section>
    </div>
  );
}
