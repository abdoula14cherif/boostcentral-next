import Link from "next/link";
import { Logo } from "@/components/logo";
import { verifyUnsubscribeToken } from "@/lib/mail/unsubscribe";
import { unsubscribeAction } from "./actions";

export const metadata = { title: "Désabonnement", robots: { index: false } };

type Props = { searchParams: Promise<{ t?: string; ok?: string; erreur?: string }> };

export default async function UnsubscribePage({ searchParams }: Props) {
  const { t, ok, erreur } = await searchParams;
  const valid = t ? verifyUnsubscribeToken(t) !== null : false;

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6">
      <Logo />
      {ok ? (
        <>
          <h1 className="font-display text-2xl font-bold tracking-tight">Tu es désabonné</h1>
          <p className="text-sm leading-relaxed text-nuit/70">
            Tu ne recevras plus nos e-mails promotionnels. Tu continueras à recevoir les e-mails liés à ton compte
            (commandes, recharges).
          </p>
        </>
      ) : valid && t ? (
        <>
          <h1 className="font-display text-2xl font-bold tracking-tight">Se désabonner ?</h1>
          <p className="text-sm leading-relaxed text-nuit/70">
            Tu ne recevras plus nos e-mails promotionnels (nouveautés, offres).
          </p>
          {erreur && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Une erreur est survenue. Réessaie.
            </p>
          )}
          <form action={unsubscribeAction}>
            <input type="hidden" name="t" value={t} />
            <button
              type="submit"
              className="w-full rounded-lg bg-nuit px-4 py-3 font-semibold text-white transition-colors hover:bg-nuit/85"
            >
              Me désabonner
            </button>
          </form>
        </>
      ) : (
        <>
          <h1 className="font-display text-2xl font-bold tracking-tight">Lien invalide</h1>
          <p className="text-sm leading-relaxed text-nuit/70">Ce lien de désabonnement n’est pas valide.</p>
        </>
      )}
      <Link href="/" className="text-sm font-medium text-nuit/60 underline">
        Retour à l’accueil
      </Link>
    </main>
  );
}
