"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import type { AdminProduct } from "@/services/admin-commerce";
import { createProductAction, updateProductAction, type CommerceState } from "../commerce-actions";

const initialState: CommerceState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function ProductForm({ product }: { product?: AdminProduct }) {
  const [state, action] = useActionState(product ? updateProductAction : createProductAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      {product && <input type="hidden" name="id" value={product.id} />}
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Nom
        <input name="name" required maxLength={80} defaultValue={product?.nom} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Description
        <textarea name="description" rows={3} maxLength={1000} defaultValue={product?.description ?? ""} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Prix plateforme (FCFA)
        <input name="price" required inputMode="numeric" defaultValue={product?.prix_plateforme} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Lien de livraison (donné à l’acheteur après paiement)
        <input name="deliveryUrl" type="url" defaultValue={product?.lien_livraison ?? ""} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Image (lien https)
        <input name="imageUrl" type="url" defaultValue={product?.image_url ?? ""} className={INPUT} />
      </label>
      {!product && (
        <label className="flex items-center gap-3 text-sm text-nuit/80">
          <input type="checkbox" name="notify" className="size-4 accent-[#0066ff]" />
          Prévenir les utilisateurs par e-mail
        </label>
      )}
      <FormMessage state={state} />
      <SubmitButton>{product ? "Enregistrer" : "Ajouter le produit"}</SubmitButton>
    </form>
  );
}
