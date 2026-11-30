import { Download } from "lucide-react";

export const metadata = { title: "Exports" };

const EXPORTS = [
  { type: "commandes", label: "Commandes", hint: "Toutes les commandes (20 000 maximum)" },
  { type: "recharges", label: "Recharges", hint: "Toutes les recharges, avec le code promo utilisé" },
  { type: "utilisateurs", label: "Utilisateurs", hint: "Données personnelles : à manipuler avec soin" },
];

export default function AdminExportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Exports</h1>
        <p className="mt-1 text-sm leading-relaxed text-nuit/60">
          Fichiers CSV compatibles Excel (séparateur point-virgule). Chaque export est enregistré dans le journal
          d’administration.
        </p>
      </div>

      <ul className="divide-y divide-brume overflow-hidden rounded-2xl border border-brume bg-white">
        {EXPORTS.map((item) => (
          <li key={item.type}>
            <a
              href={`/admin/export/${item.type}`}
              download
              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-fond"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cobalt/10 text-cobalt">
                <Download className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold">{item.label}</p>
                <p className="text-sm text-nuit/60">{item.hint}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
