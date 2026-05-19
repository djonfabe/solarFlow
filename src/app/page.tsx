import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sun, Zap, FileText, Clock, CheckCircle, ArrowRight, Star, Video } from "lucide-react";
import { getAllPlanConfigs } from "@/lib/plan-config";

export const metadata: Metadata = {
  title: "SolarFlow — Propositions solaires pro en 30 minutes | Afrique de l'Ouest",
  description:
    "Dimensionnement hybride PV adapté à l'Afrique de l'Ouest, propositions DOCX brandées en FCFA, versionning automatique. Gratuit pour commencer.",
  openGraph: {
    title: "SolarFlow — Propositions solaires pro en 30 minutes",
    description: "Sortez une proposition technique solaire pro et brandée en 30 minutes, pas en 2 jours. Pour installateurs UEMOA.",
  },
};

const features = [
  {
    icon: Zap,
    title: "Dimensionnement hybride en 5 min",
    description: "Off-grid, PV + groupe, PV + réseau intermittent. Adapté au réel africain, pas un calcul résidentiel européen.",
  },
  {
    icon: FileText,
    title: "Proposition DOCX brandée",
    description: "Votre logo, vos couleurs, en FCFA. Prête à envoyer au client. Pas de mise en page Word pendant 3 heures.",
  },
  {
    icon: Clock,
    title: "Versionning automatique",
    description: "Chaque révision client est conservée. Fini les fichiers Devis_v3_final_FINAL.docx sur le Drive.",
  },
];

const comparisons = [
  { label: "Excel maison", issue: "Pas de versionning, pas de DOCX auto" },
  { label: "PVsyst", issue: "756 €/an, juste un calcul, pas de proposition" },
  { label: "Aurora Solar", issue: "Pensé US/EU, pas de hybride diesel, pas de FCFA" },
  { label: "Word + ChatGPT", issue: "Pas de calcul, pas de cohérence technique" },
];

export const dynamic = "force-dynamic";

const PLAN_STATIC_HOME: Record<string, { features: string[]; cta: string; highlight: boolean; name?: string }> = {
  DECOUVERTE:  { features: ["3 projets actifs", "5 DOCX/mois", "Watermark SolarFlow", "1 utilisateur"], cta: "Commencer gratuitement", highlight: false },
  SOLO:        { features: ["20 projets actifs", "30 DOCX/mois", "Branding personnalisé", "1 utilisateur"], cta: "Choisir Solo", highlight: false },
  PRO:         { features: ["Projets illimités", "DOCX illimités", "Branding personnalisé", "3 utilisateurs", "Support WhatsApp"], cta: "Choisir Pro", highlight: true, name: "Pro ⭐" },
  EQUIPE:      { features: ["Projets illimités", "DOCX illimités", "Branding personnalisé", "10 utilisateurs", "Support dédié"], cta: "Choisir Équipe", highlight: false },
  ENTREPRISE:  { features: ["Projets illimités", "DOCX illimités", "Branding personnalisé", "Utilisateurs illimités", "Support prioritaire dédié"], cta: "Nous contacter", highlight: false },
};

function formatFcfa(n: number) { return n.toLocaleString("fr-FR") + " FCFA"; }

export default async function LandingPage() {
  const configs = await getAllPlanConfigs();
  const payants = configs.filter((c) => c.actif && c.plan !== "DECOUVERTE");

  const pricingPlans = [
    { key: "DECOUVERTE", name: "Découverte", price: "Gratuit", sub: "Pour tester", ...PLAN_STATIC_HOME["DECOUVERTE"] },
    ...payants.map((c) => ({
      key: c.plan,
      name: PLAN_STATIC_HOME[c.plan]?.name ?? c.label,
      price: formatFcfa(c.prixMensuelFcfa),
      sub: "/mois",
      ...(PLAN_STATIC_HOME[c.plan] ?? { features: [], cta: `Choisir ${c.label}`, highlight: false }),
    })),
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-7 w-7 fill-[#D4A017] text-[#D4A017]" />
            <span className="text-xl font-bold">SolarFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/webinar" className="text-sm text-gray-600 hover:text-gray-900 hidden sm:block">
              Webinar
            </Link>
            <Link href="/tarification" className="text-sm text-gray-600 hover:text-gray-900 hidden sm:block">
              Tarification
            </Link>
            <Link href="/connexion">
              <Button variant="ghost" className="text-gray-600">Se connecter</Button>
            </Link>
            <Link href="/inscription">
              <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white">
                Essayer gratuitement
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#145523] to-[#0f3d1a] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-28 text-center">
          <Badge className="mb-6 bg-[#D4A017]/20 text-[#D4A017] border-[#D4A017]/30 hover:bg-[#D4A017]/20">
            Pour installateurs solaires UEMOA
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold leading-tight mb-6">
            Sortez une proposition technique solaire pro en{" "}
            <span className="text-[#D4A017]">30 minutes</span>,{" "}
            pas en 2 jours.
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-green-100 max-w-2xl mx-auto mb-10">
            Dimensionnement hybride adapté à l&apos;Afrique de l&apos;Ouest, DOCX brandé aux couleurs de votre entreprise, versionning automatique. Tout en FCFA.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/inscription">
              <Button size="lg" className="bg-[#D4A017] hover:bg-[#b88a12] text-white font-semibold px-8">
                Commencer gratuitement
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/connexion">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent">
                Voir une démo
              </Button>
            </Link>
          </div>
          <p className="mt-6 text-green-200 text-sm">
            Plan Découverte gratuit · Pas de carte bancaire · 3 projets inclus
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              3 promesses concrètes
            </h2>
            <p className="text-gray-500">Conçu par et pour les installateurs d&apos;Afrique de l&apos;Ouest.</p>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="p-3 bg-[#145523]/10 rounded-lg w-fit mb-4">
                  <Icon className="h-6 w-6 text-[#145523]" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Comment ça marche ?</h2>
            <p className="text-gray-500">De la demande client au DOCX envoyé en 4 étapes.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Profil entreprise", desc: "Logo, couleurs, RCCM, IFU. Votre branding appliqué à toutes les propositions." },
              { step: "02", title: "Créez un projet", desc: "Nom du client, ville, besoins en énergie ou liste d'appareils. 3 minutes max." },
              { step: "03", title: "Dimensionnement auto", desc: "PV, batteries, onduleur, câblage — calculés selon les données d'irradiance locales." },
              { step: "04", title: "Générez le DOCX", desc: "Un clic. Votre proposition brandée, en FCFA, avec devis et conditions, prête à envoyer." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="relative">
                <div className="text-5xl font-black text-[#145523]/10 mb-3">{step}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Témoignages bêta */}
      <section className="py-20 bg-[#145523]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-2">Ce que disent nos bêta-testeurs</h2>
            <p className="text-green-200 text-sm">Installateurs UEMOA — retours après les premières semaines d&apos;utilisation</p>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
              {
                quote: "J'ai sorti ma première proposition en 25 minutes. Avant ça me prenait une demi-journée sous Excel + Word. Le DOCX est vraiment professionnel.",
                name: "Responsable technique",
                company: "Burkina Faso",
              },
              {
                quote: "Le dimensionnement hybride PV + groupe correspond exactement à ce qu'on fait sur le terrain. C'est adapté au contexte africain, pas une copie d'outil européen.",
                name: "Ingénieur solaire",
                company: "Côte d'Ivoire",
              },
              {
                quote: "Le versionning est ce qui m'a convaincu. Les clients négocient toujours — maintenant j'ai l'historique de chaque version, c'est net.",
                name: "Consultant indépendant",
                company: "Sénégal",
              },
            ].map(({ quote, name, company }) => (
              <div key={name} className="bg-white/10 rounded-xl p-6 border border-white/10">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-[#D4A017] text-[#D4A017]" />
                  ))}
                </div>
                <p className="text-green-50 text-sm mb-4 italic">&quot;{quote}&quot;</p>
                <div>
                  <p className="text-white font-medium text-sm">{name}</p>
                  <p className="text-green-300 text-xs">{company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bannière webinar */}
      <section className="py-10 bg-amber-50 border-y border-amber-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#D4A017]/20 rounded-xl">
              <Video className="h-6 w-6 text-[#D4A017]" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Webinar gratuit — Générer une proposition solaire pro en 30 min</p>
              <p className="text-sm text-gray-600">En direct avec Pascal · Places limitées · Démo SolarFlow + Q&R</p>
            </div>
          </div>
          <Link href="/webinar" className="shrink-0">
            <Button className="bg-[#D4A017] hover:bg-[#b88a12] text-white font-semibold">
              Réserver ma place <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Comparaison */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Pourquoi SolarFlow plutôt qu&apos;une alternative ?
            </h2>
          </div>
          <div className="space-y-3">
            {comparisons.map(({ label, issue }) => (
              <div key={label} className="flex items-center gap-4 p-4 bg-red-50 border border-red-100 rounded-lg">
                <span className="font-semibold text-gray-700 w-24 sm:w-36 shrink-0">{label}</span>
                <span className="text-red-600 text-sm">{issue}</span>
              </div>
            ))}
            <div className="flex items-center gap-4 p-4 bg-green-50 border border-[#145523]/20 rounded-lg">
              <span className="font-bold text-[#145523] w-24 sm:w-36 shrink-0">SolarFlow ✓</span>
              <span className="text-[#145523] text-sm font-medium">
                Dimensionnement + DOCX brandé + versionning · En FCFA · Fait pour l&apos;Afrique
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tarification */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Tarification simple et transparente</h2>
            <p className="text-gray-500">En FCFA. Annulation possible à tout moment.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pricingPlans.map((plan) => (
              <div
                key={plan.key}
                className={`rounded-xl p-6 border flex flex-col ${
                  plan.highlight
                    ? "bg-[#145523] text-white border-[#145523] shadow-lg scale-105"
                    : "bg-white border-gray-200"
                }`}
              >
                <div className="mb-4">
                  <p className={`text-sm font-semibold mb-1 ${plan.highlight ? "text-green-200" : "text-gray-500"}`}>{plan.name}</p>
                  <p className={`text-2xl font-bold ${plan.highlight ? "text-white" : "text-gray-900"}`}>{plan.price}</p>
                  <p className={`text-xs ${plan.highlight ? "text-green-200" : "text-gray-400"}`}>{plan.sub}</p>
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {(plan.features ?? []).map((f) => (
                    <li key={f} className={`flex items-start gap-2 text-sm ${plan.highlight ? "text-green-100" : "text-gray-600"}`}>
                      <CheckCircle className={`h-4 w-4 shrink-0 mt-0.5 ${plan.highlight ? "text-[#D4A017]" : "text-[#145523]"}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/inscription">
                  <button className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    plan.highlight
                      ? "bg-[#D4A017] hover:bg-[#b88a12] text-white"
                      : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}>
                    {plan.cta}
                  </button>
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 mt-6">Paiement par Mobile Money (Orange Money, Wave, Moov) · Carte bancaire · Virement</p>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-br from-[#145523] to-[#0f3d1a] text-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <Sun className="h-12 w-12 fill-[#D4A017] text-[#D4A017] mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">
            Prêt à gagner votre prochain deal ?
          </h2>
          <p className="text-green-100 mb-8">
            Rejoignez les installateurs qui génèrent des propositions pro en 30 minutes, pas en 2 jours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {[
              "Plan Découverte gratuit",
              "3 projets inclus",
              "5 DOCX/mois",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-green-200 text-sm">
                <CheckCircle className="h-4 w-4 text-[#D4A017] shrink-0" />
                {item}
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/inscription">
              <Button size="lg" className="bg-[#D4A017] hover:bg-[#b88a12] text-white font-semibold px-10">
                Créer mon compte gratuitement
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-5 w-5 fill-[#D4A017] text-[#D4A017]" />
            <span className="font-bold">SolarFlow</span>
            <span className="text-gray-400 text-sm ml-2">by Wiinon Energy</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 SolarFlow. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
