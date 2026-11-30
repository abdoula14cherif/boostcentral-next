import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6">
      <Logo />
      <div>
        <p className="font-display text-6xl font-bold tracking-tight text-cobalt">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">Page introuvable</h1>
        <p className="mt-2 text-sm leading-relaxed text-nuit/70">
          Cette page n’existe pas ou a été déplacée.
        </p>
      </div>
      <Link
        href="/"
        className="w-fit rounded-lg bg-nuit px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-nuit/85"
      >
        Retour à l’accueil
      </Link>
    </main>
  );
}
