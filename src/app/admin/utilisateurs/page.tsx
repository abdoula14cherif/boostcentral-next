import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatDay, formatFcfa } from "@/lib/format";
import { searchUsers } from "@/services/admin";

export const metadata = { title: "Utilisateurs" };

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").slice(0, 80);
  const users = await searchUsers(query);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Utilisateurs</h1>

      <form action="/admin/utilisateurs" className="flex gap-2">
        <input
          name="q"
          defaultValue={query}
          placeholder="Email ou nom"
          className="min-w-0 flex-1 rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
        />
        <button
          type="submit"
          className="rounded-lg bg-cobalt px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0052cc]"
        >
          Chercher
        </button>
      </form>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        {users.length > 0 ? (
          <ul className="divide-y divide-brume">
            {users.map((user) => (
              <li key={user.id}>
                <Link
                  href={`/admin/utilisateurs/${user.id}`}
                  className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-fond"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {user.email ?? "?"}
                      {user.banni && (
                        <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                          Suspendu
                        </span>
                      )}
                      {user.est_revendeur && (
                        <span className="ml-2 rounded-full bg-cobalt/10 px-2 py-0.5 text-xs font-medium text-cobalt">
                          Revendeur
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-nuit/60">
                      {user.full_name ?? "—"} · inscrit le {user.created_at ? formatDay(user.created_at) : "—"}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums">{formatFcfa(user.balance ?? 0)}</p>
                  <ChevronRight className="size-4 shrink-0 text-nuit/40" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-nuit/60">Aucun utilisateur trouvé.</p>
        )}
      </section>
    </div>
  );
}
