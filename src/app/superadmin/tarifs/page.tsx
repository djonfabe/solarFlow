import { createClient } from "@/lib/supabase/server";
import { isSuperAdmin } from "@/lib/superadmin";
import { getAllPlanConfigs } from "@/lib/plan-config";
import { redirect } from "next/navigation";
import FormPlanConfig from "@/components/superadmin/form-plan-config";

export default async function SuperAdminTarifsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isSuperAdmin(user.email)) redirect("/dashboard");

  const configs = await getAllPlanConfigs();

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Tarifs & Durées</h1>
        <p className="text-gray-400 text-sm mt-1">
          Les prix et durées s&apos;appliquent immédiatement aux nouveaux paiements.
          Les abonnements en cours ne sont pas affectés.
        </p>
      </div>

      <div className="space-y-4">
        {configs.map((config) => (
          <FormPlanConfig key={config.plan} config={config} />
        ))}
      </div>

      <div className="mt-8 bg-gray-900 border border-green-800/40 rounded-xl p-4 text-sm text-green-300/80">
        <strong className="text-green-300">Mise à jour en temps réel :</strong> les prix modifiés ici s&apos;affichent
        immédiatement sur la page publique <code className="bg-black/30 px-1 rounded">/tarification</code>.
      </div>
    </div>
  );
}
