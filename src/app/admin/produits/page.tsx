import { ChevronDown } from "lucide-react";
import { formatFcfa } from "@/lib/format";
import { listAllProducts } from "@/services/admin-commerce";
import { toggleProductAction } from "../commerce-actions";
import { ProductForm } from "./product-form";

export const metadata = { title: "Produits" };

const SUMMARY =
  "flex cursor-pointer list-none items-center justify-between py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden";

export default async function AdminProductsPage() {
  const products = await listAllProducts();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Produits</h1>

      <details className="group rounded-2xl border border-brume bg-white p-5">
        <summary className={SUMMARY}>
          Ajouter un produit
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="pt-3">
          <ProductForm />
        </div>
      </details>

      <ul className="flex flex-col gap-3">
        {products.map((product) => {
          const active = Boolean(product.actif);
          return (
            <li key={product.id} className="rounded-2xl border border-brume bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{product.nom}</p>
                  <p className="text-sm tabular-nums text-nuit/70">{formatFcfa(product.prix_plateforme)}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    active ? "bg-valide/10 text-valide" : "bg-brume text-nuit/70"
                  }`}
                >
                  {active ? "Actif" : "Désactivé"}
                </span>
              </div>

              <details className="group mt-3 border-t border-brume pt-2">
                <summary className={SUMMARY}>
                  Modifier
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="pt-3">
                  <ProductForm product={product} />
                </div>
              </details>

              <form action={toggleProductAction} className="mt-2">
                <input type="hidden" name="id" value={product.id} />
                <input type="hidden" name="active" value={active ? "false" : "true"} />
                <button type="submit" className="text-sm font-medium text-nuit/70 underline">
                  {active ? "Désactiver ce produit" : "Réactiver ce produit"}
                </button>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
