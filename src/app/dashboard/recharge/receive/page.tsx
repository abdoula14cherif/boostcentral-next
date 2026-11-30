import Link from "next/link";

export const metadata = { title: "Paiement reçu" };

export default function PaymentReceivedPage() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-brume bg-white p-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Paiement reçu</h1>
      <p className="leading-relaxed text-nuit/70">
        Merci ! Ton solde sera crédité dès que la recharge est validée.
      </p>
      <Link href="/dashboard/recharge#historique" className="font-semibold text-cobalt">
        Voir l’historique
      </Link>
    </div>
  );
}
