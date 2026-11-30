import { DEFAULT_RATE_LIMIT, IP_GUARD_PER_MINUTE, MAX_RATE_LIMIT_PER_MINUTE } from "@/lib/api-limits";
import { env } from "@/lib/env";
import { ApiTabs } from "../api-tabs";
import { CodeTabs, type CodeSample } from "../code-tabs";

export const metadata = { title: "Documentation API" };

type Field = [name: string, value: string];
type Param = { name: string; type: string; required: boolean; description: string };

const KEY_PLACEHOLDER = "bc_votre_cle_api";

function buildSamples(endpoint: string, fields: Field[]): CodeSample[] {
  const curl = [
    `curl -X POST ${endpoint} \\`,
    `  -H "Authorization: Bearer ${KEY_PLACEHOLDER}" \\`,
    ...fields.map(([name, value], index) => `  -d "${name}=${value}"${index < fields.length - 1 ? " \\" : ""}`),
  ].join("\n");

  const php = [
    "<?php",
    `$ch = curl_init('${endpoint}');`,
    "curl_setopt_array($ch, [",
    "  CURLOPT_POST => true,",
    "  CURLOPT_RETURNTRANSFER => true,",
    `  CURLOPT_HTTPHEADER => ['Authorization: Bearer ${KEY_PLACEHOLDER}'],`,
    "  CURLOPT_POSTFIELDS => http_build_query([",
    ...fields.map(([name, value]) => `    '${name}' => '${value}',`),
    "  ]),",
    "]);",
    "$response = json_decode(curl_exec($ch), true);",
    "curl_close($ch);",
  ].join("\n");

  const python = [
    "import requests",
    "",
    "response = requests.post(",
    `    "${endpoint}",`,
    `    headers={"Authorization": "Bearer ${KEY_PLACEHOLDER}"},`,
    "    data={",
    ...fields.map(([name, value]) => `        "${name}": "${value}",`),
    "    },",
    "    timeout=30,",
    ")",
    "print(response.json())",
  ].join("\n");

  const node = [
    `const response = await fetch("${endpoint}", {`,
    '  method: "POST",',
    "  headers: {",
    `    Authorization: "Bearer ${KEY_PLACEHOLDER}",`,
    '    "Content-Type": "application/x-www-form-urlencoded",',
    "  },",
    "  body: new URLSearchParams({",
    ...fields.map(([name, value]) => `    ${name}: "${value}",`),
    "  }),",
    "});",
    "console.log(await response.json());",
  ].join("\n");

  return [
    { label: "cURL", code: curl },
    { label: "PHP", code: php },
    { label: "Python", code: python },
    { label: "Node.js", code: node },
  ];
}

function json(label: string, code: string): CodeSample[] {
  return [{ label, code }];
}

function ParamList({ params }: { params: Param[] }) {
  return (
    <dl className="divide-y divide-brume rounded-xl border border-brume">
      {params.map((param) => (
        <div key={param.name} className="px-4 py-3">
          <dt className="flex flex-wrap items-center gap-2">
            <code className="font-mono text-sm font-semibold">{param.name}</code>
            <span className="text-xs text-nuit/60">{param.type}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                param.required ? "bg-cobalt/10 text-cobalt" : "bg-brume text-nuit/70"
              }`}
            >
              {param.required ? "Requis" : "Facultatif"}
            </span>
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-nuit/70">{param.description}</dd>
        </div>
      ))}
    </dl>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 flex flex-col gap-4">
      <h2 id={`${id}-title`} className="font-display text-xl font-bold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Endpoint({
  id,
  action,
  description,
  soon,
  params,
  samples,
  response,
}: {
  id: string;
  action: string;
  description: string;
  soon?: boolean;
  params: Param[];
  samples: CodeSample[];
  response: CodeSample[];
}) {
  return (
    <div id={id} className="scroll-mt-20 flex flex-col gap-3 rounded-2xl border border-brume bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-cobalt px-2 py-0.5 font-mono text-xs font-bold text-white">POST</span>
        <code className="font-mono text-sm font-semibold">action={action}</code>
        {soon && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">Bientôt</span>
        )}
      </div>
      <p className="text-sm leading-relaxed text-nuit/70">{description}</p>
      <ParamList params={params} />
      <CodeTabs samples={samples} />
      <p className="text-sm font-medium text-nuit/70">Réponse</p>
      <CodeTabs samples={response} />
    </div>
  );
}

const ERRORS: [code: string, meaning: string][] = [
  ["400", "Paramètre manquant ou invalide."],
  ["401", "Clé API manquante ou invalide."],
  ["402", "Solde insuffisant ou limite de dépense atteinte."],
  ["403", "Clé en pause, révoquée, ou adresse IP non autorisée."],
  ["404", "Commande introuvable."],
  ["429", "Trop de requêtes. L’en-tête Retry-After indique combien de secondes attendre."],
  ["500", "Erreur interne. Réessaie dans un instant."],
  ["503", "Action temporairement indisponible."],
];

const PRACTICES = [
  "Utilise une clé par application : en cas de problème, tu mets en pause celle-là seulement.",
  "Garde la clé côté serveur. Ne la place jamais dans une application mobile, un site public ou un dépôt Git.",
  "Renseigne les adresses IP autorisées dès que ton serveur a une IP fixe.",
  "Envoie la clé dans l’en-tête Authorization plutôt que dans le corps de la requête.",
  "En cas de réponse 429 ou 5xx, réessaie en augmentant le délai entre chaque tentative.",
  "Si tu penses qu’une clé a fuité, mets-la en pause puis révoque-la : elle cesse de fonctionner immédiatement.",
];

export default function ApiDocsPage() {
  const endpoint = `${env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/api/v1`;

  const toc = [
    ["demarrage", "Démarrage"],
    ["authentification", "Authentification"],
    ["actions", "Actions"],
    ["limites", "Limites"],
    ["erreurs", "Erreurs"],
    ["bonnes-pratiques", "Bonnes pratiques"],
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Documentation API</h1>
          <p className="mt-1 text-sm text-nuit/60">Tout ce qu’il faut pour intégrer BoostCentral en quelques minutes.</p>
        </div>
        <ApiTabs />
        <nav aria-label="Sommaire" className="flex flex-wrap gap-2">
          {toc.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-full border border-brume bg-white px-3.5 py-1.5 text-sm text-nuit/70 transition-colors hover:border-nuit/40 hover:text-nuit"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>

      <Section id="demarrage" title="Démarrage">
        <p className="leading-relaxed text-nuit/70">
          L’API est une seule URL, appelée en <strong className="text-nuit">POST</strong>. Le paramètre{" "}
          <code className="font-mono text-sm">action</code> choisit l’opération. Les réponses sont en JSON et les
          montants en FCFA.
        </p>
        <ol className="flex flex-col gap-2 text-sm text-nuit/80">
          <li>1. Crée une clé dans l’onglet « Clés et usage ».</li>
          <li>2. Envoie ta première requête avec l’action balance :</li>
        </ol>
        <CodeTabs samples={buildSamples(endpoint, [["action", "balance"]])} />
      </Section>

      <Section id="authentification" title="Authentification">
        <p className="leading-relaxed text-nuit/70">
          Envoie ta clé dans l’en-tête <code className="font-mono text-sm">Authorization: Bearer</code> (recommandé).
          L’en-tête <code className="font-mono text-sm">X-API-Key</code> ou le paramètre{" "}
          <code className="font-mono text-sm">key</code> dans le corps de la requête sont aussi acceptés.
        </p>
        <p className="leading-relaxed text-nuit/70">
          Une clé ressemble à <code className="font-mono text-sm">bc_</code> suivi de 40 caractères. Nous ne
          conservons que son empreinte : elle n’est affichée qu’une seule fois, à la création.
        </p>
        <p className="leading-relaxed text-nuit/70">
          Le corps de la requête peut être en <code className="font-mono text-sm">application/x-www-form-urlencoded</code>,{" "}
          <code className="font-mono text-sm">multipart/form-data</code> ou{" "}
          <code className="font-mono text-sm">application/json</code>.
        </p>
      </Section>

      <Section id="actions" title="Actions">
        <Endpoint
          id="balance"
          action="balance"
          description="Retourne le solde du compte propriétaire de la clé."
          params={[]}
          samples={buildSamples(endpoint, [["action", "balance"]])}
          response={json("Réponse 200", '{\n  "balance": "12500",\n  "currency": "FCFA"\n}')}
        />

        <Endpoint
          id="services"
          action="services"
          description="Liste les services actifs. Le champ rate est le prix d’une unité en FCFA : multiplie-le par la quantité."
          params={[]}
          samples={buildSamples(endpoint, [["action", "services"]])}
          response={json(
            "Réponse 200",
            '[\n  {\n    "service": 12,\n    "name": "Abonnés",\n    "category": "instagram",\n    "rate": 1.2,\n    "min": 100,\n    "max": 10000,\n    "type": "Default"\n  }\n]'
          )}
        />

        <Endpoint
          id="add"
          action="add"
          description="Passe une commande. Le montant est débité de ton solde au prix de ton niveau VIP."
          params={[
            { name: "service", type: "entier", required: true, description: "Identifiant du service (champ service de l’action services)." },
            { name: "link", type: "URL", required: true, description: "Lien du profil ou de la publication, commençant par http(s)." },
            { name: "quantity", type: "entier", required: true, description: "Quantité, entre min et max du service. Ignoré pour les services Custom Comments." },
            { name: "comments", type: "texte", required: false, description: "Pour les services Custom Comments : un commentaire par ligne. La quantité correspond alors au nombre de lignes." },
          ]}
          samples={buildSamples(endpoint, [
            ["action", "add"],
            ["service", "12"],
            ["link", "https://instagram.com/mon_compte"],
            ["quantity", "1000"],
          ])}
          response={json("Réponse 200", '{\n  "order": "83c8b922-7f1e-4c52-9a3d-5e2b1f0c4d6a"\n}')}
        />

        <Endpoint
          id="status"
          action="status"
          description="Retourne l’état d’une de tes commandes."
          params={[{ name: "order", type: "texte", required: true, description: "Identifiant de la commande, renvoyé par l’action add." }]}
          samples={buildSamples(endpoint, [
            ["action", "status"],
            ["order", "83c8b922-7f1e-4c52-9a3d-5e2b1f0c4d6a"],
          ])}
          response={json(
            "Réponse 200",
            '{\n  "charge": "1200",\n  "start_count": "0",\n  "status": "en_cours",\n  "remains": "450",\n  "currency": "FCFA"\n}'
          )}
        />
        <p className="text-sm leading-relaxed text-nuit/70">
          Valeurs de <code className="font-mono text-sm">status</code> :{" "}
          <code className="font-mono text-sm">en_attente</code>, <code className="font-mono text-sm">en_cours</code>,{" "}
          <code className="font-mono text-sm">envoye</code>, <code className="font-mono text-sm">termine</code>,{" "}
          <code className="font-mono text-sm">refuse</code>, <code className="font-mono text-sm">echec</code>.
        </p>
      </Section>

      <Section id="limites" title="Limites">
        <ul className="flex flex-col gap-3 text-sm leading-relaxed text-nuit/70">
          <li>
            <strong className="text-nuit">Débit par clé.</strong> {DEFAULT_RATE_LIMIT} requêtes par minute par défaut,
            réglable de 1 à {MAX_RATE_LIMIT_PER_MINUTE}. Au-delà, l’API répond 429 avec l’en-tête Retry-After.
          </li>
          <li>
            <strong className="text-nuit">Protection globale.</strong> Chaque adresse IP est aussi limitée à{" "}
            {IP_GUARD_PER_MINUTE} requêtes par minute, toutes clés confondues.
          </li>
          <li>
            <strong className="text-nuit">Dépense par jour.</strong> Plafond en FCFA qui s’applique aux commandes
            passées avec l’action add.
          </li>
          <li>
            <strong className="text-nuit">Adresses IP autorisées.</strong> Si une liste est définie, toute autre adresse
            reçoit une réponse 403.
          </li>
          <li>
            <strong className="text-nuit">Pause.</strong> Une clé en pause répond 403 immédiatement. Tu la reprends en un
            clic.
          </li>
        </ul>
      </Section>

      <Section id="erreurs" title="Erreurs">
        <p className="leading-relaxed text-nuit/70">
          En cas d’erreur, le code HTTP indique la catégorie et le corps contient un message :
        </p>
        <CodeTabs samples={json("Exemple", '{\n  "error": "Clé API invalide."\n}')} />
        <dl className="divide-y divide-brume rounded-xl border border-brume bg-white">
          {ERRORS.map(([code, meaning]) => (
            <div key={code} className="flex gap-4 px-4 py-3">
              <dt className="w-10 shrink-0 font-mono text-sm font-semibold text-cobalt">{code}</dt>
              <dd className="text-sm leading-relaxed text-nuit/70">{meaning}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="bonnes-pratiques" title="Bonnes pratiques">
        <ul className="flex flex-col gap-3">
          {PRACTICES.map((practice) => (
            <li key={practice} className="flex gap-3 text-sm leading-relaxed text-nuit/80">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-braise" />
              {practice}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
