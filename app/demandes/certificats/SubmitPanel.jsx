// En .jsx, on ne définit pas d'interface
export default function SubmitPanel({
  loading,
  disabled,
  onSubmit,
  submitLabel = "Soumettre"
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-base font-medium text-gray-900 mb-1.5">Soumettre votre demande</h3>
          <p className="text-sm text-gray-600">
            Cliquez sur le bouton pour soumettre votre demande. 
            Vous recevrez un email de confirmation.
          </p>
        </div>
        
        <div className="flex-shrink-0">
          <button
            onClick={onSubmit}
            disabled={disabled || loading}
            className={`
              px-6 py-3 rounded-lg font-medium text-base
              transition-all duration-200
              ${disabled || loading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]'
              }
              flex items-center justify-center gap-2
              min-w-[160px]
            `}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">Envoi en cours...</span>
              </>
            ) : (
              <>
                <span className="text-sm">📄</span>
                <span className="text-sm">{submitLabel}</span>
              </>
            )}
          </button>
          
          {disabled && !loading && (
            <p className="text-xs text-red-600 mt-1.5 text-center">
              Remplissez tous les champs obligatoires
            </p>
          )}
        </div>
      </div>
    </div>
  );
}