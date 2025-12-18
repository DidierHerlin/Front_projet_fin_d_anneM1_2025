// components/releves/SummaryCard.jsx
export default function SummaryCard({ 
  totalPrix, 
  totalReleves, 
  prixParReleve, 
  loading, 
  user, 
  onReset, 
  onSubmit 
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
            disabled={loading || !user || totalReleves === 0}
            className="bg-gray-900 hover:bg-black text-white px-8 py-3 rounded-xl text-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Envoi en cours...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                Envoyer la demande
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}