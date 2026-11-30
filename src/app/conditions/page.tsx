import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata = { title: "Conditions d’utilisation" };

const UPDATED = "30 novembre 2026";

type Section = {
  title: string;
  paragraphs?: string[];
  items?: string[];
  notes?: { label: string; text: string }[];
};

const SECTIONS: Section[] = [
  {
    title: "Conditions générales",
    paragraphs: [
      "Nous nous réservons le droit de modifier ces conditions sans préavis. Il est de votre responsabilité de les consulter avant chaque commande pour rester informé des changements éventuels.",
      "L’utilisation de Boost Central doit se faire en conformité avec les règles d’Instagram, Facebook, Twitter, YouTube et tout autre réseau social, telles qu’énoncées dans leurs propres conditions.",
    ],
    notes: [
      {
        label: "Attention",
        text: "Les prix pratiqués par Boost Central peuvent être modifiés à tout moment sans avertissement préalable. En cas de modification tarifaire, la politique de paiement et de remboursement reste inchangée.",
      },
    ],
  },
  {
    title: "Clause de non-responsabilité",
    paragraphs: [
      "Boost Central décline toute responsabilité concernant les dommages subis par vous ou votre entreprise.",
      "Boost Central n’est en aucun cas responsable des suspensions de comptes ou des suppressions de contenus décidées par Instagram, Twitter, Facebook, YouTube ou tout autre réseau social.",
    ],
  },
  {
    title: "Prestations",
    paragraphs: [
      "Boost Central ne sert qu’à promouvoir vos profils sur les réseaux sociaux (Instagram, Twitter, Facebook, etc.) et à améliorer votre visibilité.",
    ],
    items: [
      "Aucune garantie n’est donnée concernant les délais de livraison. Les estimations fournies sont indicatives et ne donnent pas droit à remboursement si la commande prend plus de temps que prévu.",
      "Nous pouvons, si nécessaire, adapter le type de service pour finaliser une commande.",
      "Les descriptions et délais fournis ne sont pas garantis. Nous vous recommandons de tester d’abord avec une petite commande. Aucune réclamation ne sera acceptée et aucun remboursement ne sera accordé si vous n’êtes pas satisfait.",
      "Nous ne garantissons pas que les abonnés obtenus resteront définitivement ou interagiront avec votre contenu. Nous vous assurons uniquement la livraison du nombre d’abonnés commandé.",
      "Il est interdit de télécharger du contenu inapproprié (nudité, contenus non conformes aux règles des réseaux sociaux).",
    ],
    notes: [
      {
        label: "Important",
        text: "Les comptes privés ne donnent pas droit à un remboursement. Assurez-vous que votre compte soit public avant de commander.",
      },
    ],
  },
  {
    title: "Politique de remboursement",
    paragraphs: [
      "Aucun remboursement ne sera effectué vers votre mode de paiement initial. Tout dépôt est définitif et utilisable uniquement pour passer des commandes sur Boost Central.",
    ],
    items: [
      "Après paiement, vous vous engagez à ne pas déposer de litige ou de demande de rétrofacturation.",
      "En cas de litige ou de rétrofacturation, nous nous réservons le droit de suspendre vos commandes et de bloquer votre compte.",
      "Les commandes passées ne peuvent être annulées ni remboursées, sauf si elles sont impossibles à livrer : dans ce cas, un crédit sera ajouté sur votre compte Boost Central.",
      "Les commandes perdues ou effectuées sur un compte privé ne sont pas remboursables. Vérifiez toujours vos informations avant de commander.",
      "Toute tentative de fraude (paiement avec une carte bancaire volée ou non autorisée) entraînera la clôture immédiate de votre compte.",
    ],
    notes: [
      {
        label: "Interdiction",
        text: "N’utilisez pas plusieurs serveurs simultanément pour une même page : cela fausse les résultats, et aucun remboursement ne sera effectué dans ce cas.",
      },
    ],
  },
  {
    title: "Politique de confidentialité",
    paragraphs: ["Nous respectons la confidentialité de vos données et faisons tout pour protéger vos informations personnelles."],
    items: [
      "Les données recueillies ne sont utilisées que pour traiter vos commandes et gérer votre compte. Elles ne seront ni revendues ni partagées.",
      "Vos informations personnelles sont stockées de manière sécurisée.",
      "Vous pouvez vous désabonner de nos e-mails promotionnels à tout moment grâce au lien présent dans chaque message. Les e-mails liés à votre compte (commandes, recharges) continuent d’être envoyés.",
    ],
  },
];

export default function ConditionsPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

  return (
    <>
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
        <Link href="/" aria-label="BoostCentral, accueil">
          <Logo />
        </Link>
        <Link href="/auth/register" className="rounded-lg bg-nuit px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-nuit/85">
          Créer un compte
        </Link>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-5 pb-20 pt-6">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight">Conditions d’utilisation</h1>
          <p className="mt-2 text-sm text-nuit/60">Dernière mise à jour : {UPDATED}</p>
        </div>

        <p className="rounded-2xl border-l-4 border-braise bg-braise/10 px-5 py-4 text-sm font-semibold leading-relaxed text-braise-fonce">
          En passant une commande sur Boost Central, vous acceptez automatiquement l’ensemble des conditions
          ci-dessous, que vous les ayez lues ou non.
        </p>

        {SECTIONS.map((section) => (
          <section key={section.title} className="flex flex-col gap-4">
            <h2 className="border-b border-brume pb-2 font-display text-xl font-bold tracking-tight text-cobalt">
              {section.title}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-nuit/80">
                {paragraph}
              </p>
            ))}
            {section.items && (
              <ul className="flex flex-col gap-3">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed text-nuit/80">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cobalt" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
            {section.notes?.map((note) => (
              <p key={note.label} className="rounded-xl bg-cobalt/10 px-4 py-3 text-sm leading-relaxed text-nuit/80">
                <strong className="text-cobalt">{note.label} : </strong>
                {note.text}
              </p>
            ))}
          </section>
        ))}

        <section className="rounded-2xl border border-brume bg-white p-6 text-center">
          <h2 className="font-display text-lg font-bold">Besoin d’aide ?</h2>
          <p className="mt-1 text-sm text-nuit/70">Pour toute question concernant nos conditions d’utilisation.</p>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-xl bg-[#25d366] px-5 py-3 text-sm font-semibold text-nuit transition-opacity hover:opacity-90"
            >
              Nous contacter sur WhatsApp
            </a>
          )}
        </section>
      </main>
    </>
  );
}
