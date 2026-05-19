import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { redirect } from "next/navigation";
import { Sun, Clock, Mail } from "lucide-react";

export default async function EnAttentePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const org = await getOrCreateOrg(user.id, user.email!);
  if (org.status === "ACTIVE") redirect("/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d3d1a] to-[#145523] p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">

        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="bg-[#D4A017] rounded-2xl p-4 shadow-lg">
              <Sun className="h-10 w-10 text-white fill-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-amber-100 rounded-full p-1">
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-3">Compte en cours de validation</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">
          Votre inscription pour <strong className="text-gray-800">{org.name}</strong> a bien été reçue.
          Notre équipe examine votre dossier et activera votre accès dans les plus brefs délais.
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3 text-left">
          <Mail className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-amber-800">
            Vous recevrez un email de confirmation dès que votre compte sera activé.
          </p>
        </div>

        <p className="text-xs text-gray-400">
          Une question ? Contactez-nous à{" "}
          <a href="mailto:support@solarflow.app" className="text-[#145523] hover:underline">
            support@solarflow.app
          </a>
        </p>

        <form action="/auth/signout" method="POST" className="mt-6">
          <button
            type="submit"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            formAction="/api/auth/signout"
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}
