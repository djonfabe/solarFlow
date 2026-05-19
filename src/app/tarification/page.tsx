import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Sun, ArrowRight, Zap } from "lucide-react";
import MoyensPaiement from "@/components/paiement/moyens-paiement";
import { getAllPlanConfigs } from "@/lib/plan-config";

export const dynamic = "force-dynamic";

const PLAN_STATIC: Record<string, {
  features: string[];
  cta: string;
  highlight: boolean;
  badge: string | null;
}> = {
  DECOUVERTE: {
    features: [
      "3 projets actifs",
      "5 DOCX/mois",
      "Watermark SolarFlow",
      "1 utilisateur",
      "Support communauté",
    ],
    cta: "Commencer gratuitement",
    highlight: false,
    badge: null,
  },
  SOLO: {
    features: [
      "20 projets actifs",
      "30 DOCX/mois",
      "Branding personnalisé (logo + couleurs)",
      "1 utilisateur",
      "Support email",
    ],
    cta: "Choisir Solo",
    highlight: false,
    badge: null,
  },
  PRO: {
    features: [
      "Projets illimités",
      "DOCX illimités",
      "Branding personnalisé",
      "3 utilisateurs",
      "Support WhatsApp prioritaire",
      "Versionning illimité",
    ],
    cta: "Choisir Pro",
    highlight: true,
    badge: "Le plus populaire ⭐",
  },
  EQUIPE: {
    features: [
      "Projets illimités",
      "DOCX illimités",
      "Branding personnalisé",
      "10 utilisateurs",
      "Support dédié",
      "Onboarding équipe inclus",
    ],
    cta: "Choisir Équipe",
    highlight: false,
    badge: null,
  },
};

const FAQ = [
  {
    q: "Puis-je annuler à tout moment ?",
    a: "Oui. Votre plan reste actif jusqu'à la fin de la période payée. Aucun renouvellement automatique sans votre confirmation.",
  },
  {
    q: "Quels modes de paiement acceptez-vous ?",
    a: "Orange Money, Wave, Moov Money, MTN MoMo via CinetPay. Carte bancaire Visa/Mastercard. Virement bancaire pour le plan Équipe.",
  },
  {
    q: "Le plan Découverte est-il vraiment gratuit ?",
    a: "Oui, sans limite de durée. Vous pouvez tester SolarFlow avec 3 projets et 5 DOCX par mois, sans carte bancaire.",
  },
  {
    q: "Puis-je changer de plan en cours de période ?",
    a: "Oui. La mise à niveau est immédiate. En cas de descente de plan, le changement prend effet à la prochaine date de renouvellement.",
  },
  {
    q: "Y a-t-il une offre pour les grandes structures (ONG, bailleurs) ?",
    a: "Oui. Le plan Entreprise est disponible sur devis à partir de 500 000 FCFA/mois. Contactez-nous sur WhatsApp.",
  },
];

function formatFcfa(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

export default async function TarificationPage() {
  const configs = await getAllPlanConfigs();

  // Build plan list: DECOUVERTE (static/free) + paid plans from DB (actif only)
  const payants = configs.filter((c) => c.actif && c.plan !== "DECOUVERTE");

  const plans = [
    // Plan découverte toujours présent, prix fixe
    {
      key: "DECOUVERTE",
      name: "Découverte",
      prix: "Gratuit",
      sousTexte: "Sans engagement",
      ...(PLAN_STATIC["DECOUVERTE"] ?? {}),
    },
    // Plans payants depuis la DB
    ...payants.map((c) => {
      const remise = c.prixMensuelFcfa > 0 && c.prixAnnuelFcfa > 0
        ? Math.round((1 - c.prixAnnuelFcfa / (c.prixMensuelFcfa * 12)) * 100)
        : 0;
      const sousTexte = `/mois${remise > 0 ? ` · ${formatFcfa(c.prixAnnuelFcfa)}/an (−${remise}%)` : ""}`;
      return {
        key: c.plan,
        name: c.label,
        prix: formatFcfa(c.prixMensuelFcfa),
        sousTexte,
        ...(PLAN_STATIC[c.plan] ?? {
          features: [],
          cta: `Choisir ${c.label}`,
          highlight: false,
          badge: null,
        }),
      };
    }),
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-7 w-7 fill-[#D4A017] text-[#D4A017]" />
            <span className="text-xl font-bold">SolarFlow</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/connexion">
              <Button variant="ghost" className="text-gray-600">Se connecter</Button>
            </Link>
            <Link href="/inscription">
              <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white">Essayer gratuitement</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 text-center px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Tarification simple et transparente
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto mb-2">
          En FCFA. Aucun frais caché. Annulation à tout moment.
        </p>
        <p className="text-sm text-[#145523] font-medium flex items-center justify-center gap-1">
          <Zap className="h-4 w-4" /> Économisez jusqu&apos;à 20% avec un abonnement annuel
        </p>
      </section>

      {/* Plans */}
      <section className="pb-20 px-4">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.key}
              className={`rounded-2xl border flex flex-col p-6 ${
                plan.highlight
                  ? "bg-[#145523] text-white border-[#145523] shadow-xl"
                  : "bg-white border-gray-200 shadow-sm"
              }`}
            >
              {plan.badge && (
                <div className="mb-3">
                  <span className="text-xs font-semibold bg-[#D4A017] text-white px-2.5 py-1 rounded-full">
                    {plan.badge}
                  </span>
                </div>
              )}
              <p className={`text-sm font-semibold mb-1 ${plan.highlight ? "text-green-200" : "text-gray-500"}`}>
                {plan.name}
              </p>
              <p className={`text-2xl font-bold mb-0.5 ${plan.highlight ? "text-white" : "text-gray-900"}`}>
                {plan.prix}
              </p>
              <p className={`text-xs mb-5 ${plan.highlight ? "text-green-200" : "text-gray-400"}`}>
                {plan.sousTexte}
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {(plan.features ?? []).map((f) => (
                  <li key={f} className={`flex items-start gap-2 text-sm ${plan.highlight ? "text-green-100" : "text-gray-600"}`}>
                    <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${plan.highlight ? "text-[#D4A017]" : "text-[#145523]"}`} />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/inscription">
                <button className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  plan.highlight
                    ? "bg-[#D4A017] hover:bg-[#b88a12] text-white"
                    : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}>
                  {plan.cta} <ArrowRight className="inline h-4 w-4 ml-1" />
                </button>
              </Link>
            </div>
          ))}
        </div>
        <div className="flex justify-center mt-6">
          <MoyensPaiement />
        </div>
      </section>

      {/* Entreprise */}
      <section className="py-16 bg-gray-50 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Besoin d&apos;une offre sur mesure ?</h2>
          <p className="text-gray-500 mb-6">
            Pour les grandes structures (ONG, bailleurs, distributeurs régionaux), nous proposons un plan Entreprise
            avec multi-organisations, support dédié et intégrations personnalisées.
          </p>
          <a
            href="https://wa.me/22670000000?text=Bonjour%2C%20je%20voudrais%20en%20savoir%20plus%20sur%20le%20plan%20Entreprise%20SolarFlow"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button size="lg" className="bg-[#145523] hover:bg-[#0f3d1a] text-white">
              Nous contacter sur WhatsApp
            </Button>
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Questions fréquentes</h2>
          <div className="space-y-6">
            {FAQ.map(({ q, a }) => (
              <div key={q}>
                <h3 className="font-semibold text-gray-900 mb-1">{q}</h3>
                <p className="text-gray-500 text-sm">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-16 bg-gradient-to-br from-[#145523] to-[#0f3d1a] text-white px-4">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">Prêt à commencer ?</h2>
          <p className="text-green-100 mb-8">Plan Découverte gratuit · Pas de carte bancaire · 3 projets inclus</p>
          <Link href="/inscription">
            <Button size="lg" className="bg-[#D4A017] hover:bg-[#b88a12] text-white font-semibold px-10">
              Créer mon compte gratuitement <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-6 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-5 w-5 fill-[#D4A017] text-[#D4A017]" />
            <span className="font-bold">SolarFlow</span>
            <span className="text-gray-400 ml-1">by Wiinon Energy</span>
          </div>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-gray-700">Accueil</Link>
            <Link href="/connexion" className="hover:text-gray-700">Connexion</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
