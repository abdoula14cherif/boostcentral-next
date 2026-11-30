"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { FormMessage } from "@/app/auth/form-message";
import { formatFcfa, formatInteger } from "@/lib/format";
import type { NetworkService } from "@/services/network-catalog";
import { placeOrderAction, quoteAction, type OrderState, type QuoteResult } from "./actions";

const initialState: OrderState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

function PlaceOrderButton({ disabled, label }: { disabled: boolean; label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="w-full rounded-lg bg-braise-fonce px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-[#a63d00] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? "Commande en cours…" : label}
    </button>
  );
}

export function ServiceCard({ service, balance }: { service: NetworkService; balance: number }) {
  const [state, action] = useActionState(placeOrderAction, initialState);
  const [quantityText, setQuantityText] = useState(String(service.min));
  const [comments, setComments] = useState("");
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [calculating, startTransition] = useTransition();

  const commentCount = comments.split(/\r?\n/).filter((line) => line.trim() !== "").length;
  const parsedQuantity = Number.parseInt(quantityText, 10);
  const quantity = service.customComments ? commentCount : Number.isNaN(parsedQuantity) ? 0 : parsedQuantity;
  const validQuantity = quantity >= service.min && quantity <= service.max;

  useEffect(() => {
    if (!validQuantity) return;

    const timer = window.setTimeout(() => {
      startTransition(async () => {
        setQuote(await quoteAction(Number(service.id), quantity));
      });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [quantity, validQuantity, service.id]);

  const current = quote && quote.ok && quote.quantity === quantity ? quote : null;
  const insufficient = current !== null && current.total > balance;
  const quoteError = validQuantity && quote && !quote.ok ? quote.message : null;

  return (
    <li className="rounded-2xl border border-brume bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-semibold">{service.name}</h2>
          {service.description && (
            <p className="mt-1 text-sm leading-relaxed text-nuit/60">{service.description}</p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-lg font-bold tabular-nums">
            {formatFcfa(Math.round(service.price * 1000))}
          </p>
          <p className="text-xs text-nuit/60">les 1 000</p>
        </div>
      </div>

      <p className="mt-3 text-xs text-nuit/60">
        Min {formatInteger(service.min)} · Max {formatInteger(service.max)}
        {service.customComments && " · Commentaires personnalisés"}
      </p>

      <details className="group mt-3 border-t border-brume pt-2">
        <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-semibold text-cobalt [&::-webkit-details-marker]:hidden">
          Commander
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>

        <form action={action} className="flex flex-col gap-4 pb-1 pt-2">
          <input type="hidden" name="serviceId" value={service.id} />

          <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
            Lien du profil ou de la publication
            <input
              name="link"
              type="url"
              required
              inputMode="url"
              autoComplete="off"
              placeholder="https://…"
              className={INPUT}
            />
          </label>

          {service.customComments ? (
            <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
              Commentaires (un par ligne)
              <textarea
                name="comments"
                rows={5}
                required
                value={comments}
                onChange={(event) => setComments(event.target.value)}
                className={INPUT}
              />
              <span className="text-xs font-normal text-nuit/60">
                {formatInteger(commentCount)} commentaire{commentCount > 1 ? "s" : ""} (entre{" "}
                {formatInteger(service.min)} et {formatInteger(service.max)})
              </span>
            </label>
          ) : (
            <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
              Quantité
              <input
                name="quantity"
                required
                inputMode="numeric"
                autoComplete="off"
                value={quantityText}
                onChange={(event) => setQuantityText(event.target.value.replace(/\D/g, ""))}
                className={`${INPUT} tabular-nums`}
              />
              <span className="text-xs font-normal text-nuit/60">
                Entre {formatInteger(service.min)} et {formatInteger(service.max)}
              </span>
            </label>
          )}

          <div className="rounded-xl bg-fond px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-nuit/70">Total</span>
              <span className="font-display text-2xl font-bold tabular-nums text-braise">
                {current ? formatFcfa(current.total) : validQuantity && calculating ? "…" : "—"}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3 text-xs text-nuit/60">
              <span>Ton solde : {formatFcfa(balance)}</span>
              {current && current.discountPct > 0 && <span>Remise {current.discountPct} % incluse</span>}
            </div>
          </div>

          {quoteError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {quoteError}
            </p>
          )}

          {insufficient && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Solde insuffisant.{" "}
              <Link href="/dashboard/recharge" className="font-semibold underline">
                Recharger
              </Link>
            </p>
          )}

          <FormMessage state={state} />
          {state.success && (
            <Link href="/dashboard/commandes" className="text-sm font-semibold text-cobalt">
              Voir mes commandes
            </Link>
          )}

          <PlaceOrderButton
            disabled={!validQuantity || current === null || insufficient}
            label={current ? `Commander pour ${formatFcfa(current.total)}` : "Commander"}
          />
        </form>
      </details>
    </li>
  );
}
