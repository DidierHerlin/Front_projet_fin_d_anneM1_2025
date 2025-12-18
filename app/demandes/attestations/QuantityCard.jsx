import { PRIX_UNITAIRE, updateQuantite } from '@/utils/attestationUtils';

export default function QuantityCard({ 
  quantite, 
  setQuantite, 
  fieldErrors 
}) {
  const total = quantite * PRIX_UNITAIRE;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Quantité</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Nombre d'exemplaires (1-10) <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantite(updateQuantite(quantite, -1))}
              disabled={quantite <= 1}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
            >
              <span className="text-sm">-</span>
            </button>
            <input
              type="number"
              min="1"
              max="10"
              value={quantite}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                if (!isNaN(value) && value >= 1 && value <= 10) setQuantite(value);
              }}
              className="w-16 px-3 py-2 text-sm border border-gray-300 rounded-lg text-center"
            />
            <button
              type="button"
              onClick={() => setQuantite(updateQuantite(quantite, 1))}
              disabled={quantite >= 10}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
            >
              <span className="text-sm">+</span>
            </button>
          </div>
          {fieldErrors?.quantite && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.quantite}</p>
          )}
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <h3 className="font-medium text-gray-900 mb-2 text-sm">Récapitulatif</h3>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">Prix unitaire:</span>
              <span className="font-medium">{PRIX_UNITAIRE.toLocaleString()} Ar</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Exemplaires:</span>
              <span className="font-medium">{quantite}</span>
            </div>
            <div className="pt-1.5 border-t border-gray-200">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-gray-900">Total:</span>
                <span className="text-gray-900">{total.toLocaleString()} Ar</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}