import FormulaireFeedback from "@/components/feedback/formulaire-feedback";
import { MessageCircle } from "lucide-react";

export default function FeedbackPage() {
  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-[#145523]/10 rounded-lg">
            <MessageCircle className="h-5 w-5 text-[#145523]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Votre avis</h1>
        </div>
        <p className="text-gray-500 text-sm">
          SolarFlow est en bêta. Votre feedback nous aide directement à améliorer l&apos;outil.
          Merci de prendre 2 minutes.
        </p>
      </div>
      <FormulaireFeedback />
    </div>
  );
}
