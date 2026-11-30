import Link from "next/link";

export const metadata = { title: "Paiement annulé" };

export default function PaymentFailedPage() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-brume bg-white p-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Paiement annulé</h1>
      <p className="leading-relaxed text-nuit/70">
        Aucun montant n’a été crédité. Tu peux réessayer quand tu veux.
      </p>
      <Link href="/dashboard/recharge" className="font-semibold text-cobalt">
        Retour aux recharges
      </Link>
    </div>
  );
}
