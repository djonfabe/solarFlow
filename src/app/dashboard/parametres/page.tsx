import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import FormulaireProfilOrg from "@/components/parametres/formulaire-profil";

export default async function ParametresPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const org = await getOrCreateOrg(user.id, user.email!, user.user_metadata?.org_name, user.user_metadata?.full_name);

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-gray-500 mt-1">
          Configurez le branding de votre entreprise — logo, couleurs et coordonnées apparaîtront dans chaque DOCX généré.
        </p>
      </div>
      <FormulaireProfilOrg org={org} />
    </div>
  );
}
