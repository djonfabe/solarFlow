import FormulaireNouveauProjet from "@/components/projets/formulaire-nouveau-projet";

export default function NouveauProjetPage() {
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Nouveau projet</h1>
        <p className="text-gray-500 mt-1">Renseignez les informations client et le bilan de charges.</p>
      </div>
      <FormulaireNouveauProjet />
    </div>
  );
}
