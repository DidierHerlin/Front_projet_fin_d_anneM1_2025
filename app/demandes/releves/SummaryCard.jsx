// components/releves/SummaryCard.jsx
export default function SummaryCard({ 
  totalPrix, 
  totalReleves, 
  prixParReleve, 
  loading, 
  user, 
  onReset, 
  onSubmit,
  submitLabel = "Ajouter" // <--- 1. On ajoute la prop ici avec une valeur par défaut
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm md:col-span-2">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        
        {/* Récapitulatif */}
        <div className="flex-1">
          <div className="text-2xl font-bold text-gray-900 mb-2">
            Total : {totalPrix.toLocaleString()} Ar
          </div>
          <div className="text-sm text-gray-600">
            {totalReleves} exemplaire{totalReleves > 1 ? 's' : ''} × {prixParReleve.toLocaleString()} Ar
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={onReset}
            disabled={loading}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Réinitialiser
          </button>

          <button
            onClick={onSubmit}
            className="w-full py-3 px-6 rounded-xl bg-[var(--eni-green)] text-white font-semibold hover:bg-[var(--eni-green-dark)] transition flex items-center justify-center gap-2"
          >
            {/* 2. On utilise submitLabel ici */}
            <span>{submitLabel === "Ajouter" ? "➕" : "📄"}</span>
            {submitLabel}
          </button>

        </div>
      </div>
    </div>
  );
}