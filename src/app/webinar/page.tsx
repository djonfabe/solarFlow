import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sun, Calendar, Clock, Users, CheckCircle, ArrowRight, Video } from "lucide-react";
import FormulaireInscriptionWebinar from "@/components/webinar/formulaire-inscription";

export const metadata: Metadata = {
  title: "Webinar gratuit — Générer une proposition solaire pro en 30 min",
  description:
    "Rejoignez notre webinar gratuit et apprenez à utiliser SolarFlow pour dimensionner et générer des propositions solaires professionnelles en moins de 30 minutes.",
};

const PROGRAMME = [
  "Présentation rapide de SolarFlow (5 min)",
  "Dimensionnement hybride en direct : cas réel Off-grid Ouagadougou (10 min)",
  "Génération du DOCX brandé avec logo et couleurs de votre entreprise (8 min)",
  "Gestion des versions et suivi client (5 min)",
  "Questions / Réponses (10 min)",
];

const POUR_QUI = [
  "Responsables techniques et ingénieurs solaires",
  "Chefs d'entreprise d'installation PV",
  "Consultants et freelances solaires",
  "Techniciens commerciaux qui établissent des devis",
];

export default function WebinarPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-7 w-7 fill-[#D4A017] text-[#D4A017]" />
            <span className="text-xl font-bold">SolarFlow</span>
          </Link>
          <Link href="/inscription">
            <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white" size="sm">
              Essayer gratuitement
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero webinar */}
      <section className="bg-gradient-to-br from-[#145523] to-[#0f3d1a] text-white py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#D4A017]/20 border border-[#D4A017]/30 text-[#D4A017] px-3 py-1.5 rounded-full text-sm font-medium mb-6">
            <Video className="h-4 w-4" /> Webinar gratuit · En ligne
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-4">
            Comment générer une proposition solaire professionnelle en 30 minutes
          </h1>
          <p className="text-green-100 text-lg mb-8 max-w-2xl">
            Une démonstration en direct de SolarFlow : du besoin client au DOCX brandé prêt à envoyer. Gratuit, sans engagement.
          </p>
          <div className="flex flex-wrap gap-6 mb-8">
            <div className="flex items-center gap-2 text-green-200">
              <Calendar className="h-5 w-5 text-[#D4A017]" />
              <span className="text-sm font-medium">Date communiquée par WhatsApp après inscription</span>
            </div>
            <div className="flex items-center gap-2 text-green-200">
              <Clock className="h-5 w-5 text-[#D4A017]" />
              <span className="text-sm">Durée : ~40 minutes + Q&R</span>
            </div>
            <div className="flex items-center gap-2 text-green-200">
              <Users className="h-5 w-5 text-[#D4A017]" />
              <span className="text-sm">Places limitées à 30 participants</span>
            </div>
          </div>
        </div>
      </section>

      {/* Corps */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto grid lg:grid-cols-2 gap-12">
          {/* Info webinar */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Programme</h2>
            <ul className="space-y-3 mb-10">
              {PROGRAMME.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-[#145523] text-white text-xs font-bold rounded-full flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-gray-600 text-sm">{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-xl font-bold text-gray-900 mb-4">Pour qui ?</h2>
            <ul className="space-y-2">
              {POUR_QUI.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-[#145523] shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-10 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-sm font-medium text-amber-800 mb-1">💬 Animateur</p>
              <p className="text-sm text-amber-700">
                <strong>Pascal</strong> — Fondateur de SolarFlow & Wiinon Energy, 8 ans d&apos;expérience en installations solaires UEMOA.
              </p>
            </div>
          </div>

          {/* Formulaire inscription */}
          <div>
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Réserver ma place</h2>
              <p className="text-sm text-gray-500 mb-6">
                Gratuit. La date et le lien de connexion vous seront envoyés par WhatsApp.
              </p>
              <FormulaireInscriptionWebinar />
            </div>
          </div>
        </div>
      </section>

      {/* CTA bas */}
      <section className="py-12 bg-gray-50 px-4 text-center">
        <p className="text-gray-600 mb-4">Envie de tester SolarFlow avant le webinar ?</p>
        <Link href="/inscription">
          <Button className="bg-[#145523] hover:bg-[#0f3d1a] text-white" size="lg">
            Créer un compte gratuit <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </section>

      <footer className="border-t py-6 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-gray-400">
          <div className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-5 w-5 fill-[#D4A017] text-[#D4A017]" />
            <span className="font-bold">SolarFlow</span>
          </div>
          <Link href="/" className="hover:text-gray-700">Retour à l&apos;accueil</Link>
        </div>
      </footer>
    </div>
  );
}
