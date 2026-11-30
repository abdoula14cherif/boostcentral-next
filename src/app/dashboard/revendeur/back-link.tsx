import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function BackLink() {
  return (
    <Link
      href="/dashboard/revendeur"
      className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-nuit/60 transition-colors hover:text-nuit"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Espace revendeur
    </Link>
  );
}
