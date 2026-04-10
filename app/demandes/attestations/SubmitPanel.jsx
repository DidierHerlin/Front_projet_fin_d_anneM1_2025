export default function SubmitPanel({ loading, disabled, onSubmit, submitLabel = "Envoyer la demande" }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm md:col-span-2">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <p className="text-sm text-gray-600 mb-2">
            En cliquant sur "{submitLabel}", vous confirmez l'exactitude des informations.
          </p>
          <p className="text-xs text-gray-500">
            Le traitement peut prendre 24 à 48h. Vous serez notifié par email.
          </p>
        </div>
        
        <button
          onClick={onSubmit}
          disabled={disabled}
          className="bg-gray-900 hover:bg-black text-white px-8 py-3 rounded-xl text-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Envoi en cours...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </div>
  );
}