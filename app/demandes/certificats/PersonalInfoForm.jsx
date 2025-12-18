import { updateQuantite } from '@/utils/certificatUtils';

export default function PersonalInfoForm({
  nomComplet,
  immatricule,
  nomPere,
  setNomPere,
  nomMere,
  setNomMere,
  dateNaissance,
  setDateNaissance,
  lieuNaissance,
  setLieuNaissance,
  quantite,
  setQuantite
}) {
  const PRIX_UNITAIRE = 2000; 
  
  const handleQuantiteChange = (delta) => {
    const newQuantite = updateQuantite(quantite, delta);
    setQuantite(newQuantite);
  };

  // Calcul du prix total
  const calculerPrixTotal = () => {
    return quantite * PRIX_UNITAIRE;
  };

  // Formatage du prix en Ariary
  const formaterPrix = (prix) => {
    return prix.toLocaleString('fr-FR') + ' Ar';
  };

  // Fonction pour formater la date pendant la saisie
  const handleDateChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    
    // Formatage automatique JJ/MM/AAAA
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    if (value.length >= 5) {
      value = value.substring(0, 5) + '/' + value.substring(5, 9);
    }
    
    setDateNaissance(value);
  };

  // Fonction pour valider le format de la date
  const validerFormatDate = (date) => {
    if (!date) return false;
    const regex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    return regex.test(date);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Informations personnelles</h2>

      <div className="space-y-4">
        {/* Informations non modifiables */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nom complet</label>
            <input
              type="text"
              value={nomComplet || ''}
              disabled
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">N° d'inscription</label>
            <input
              type="text"
              value={immatricule || ''}
              disabled
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
            />
          </div>
        </div>

        {/* Informations familiales (obligatoires) */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Nom du père <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ex: RAKOTO Michel"
              value={nomPere}
              onChange={(e) => setNomPere(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent transition"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Obligatoire pour la délivrance du certificat</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Nom de la mère <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ex: RAZAFY Marie"
              value={nomMere}
              onChange={(e) => setNomMere(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent transition"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Obligatoire pour la délivrance du certificat</p>
          </div>
        </div>

        {/* Informations de naissance (obligatoires) */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Date de naissance <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="JJ/MM/AAAA"
              value={dateNaissance}
              onChange={handleDateChange}
              maxLength={10}
              className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent transition ${
                dateNaissance && !validerFormatDate(dateNaissance) 
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-300'
              }`}
              required
            />
            {dateNaissance && !validerFormatDate(dateNaissance) && (
              <p className="text-xs text-red-500 mt-1">Format invalide. Utilisez JJ/MM/AAAA</p>
            )}
            <p className="text-xs text-gray-500 mt-1">Format: 01/01/2000 (obligatoire)</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Lieu de naissance <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ex: Antananarivo, Madagascar"
              value={lieuNaissance}
              onChange={(e) => setLieuNaissance(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent transition"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Obligatoire pour la délivrance du certificat</p>
          </div>
        </div>

        {/* Nombre d'exemplaires et Prix */}
        <div className="pt-2">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Nombre d'exemplaires (1-10) <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleQuantiteChange(-1)}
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
              onClick={() => handleQuantiteChange(1)}
              disabled={quantite >= 10}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
            >
              <span className="text-sm">+</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">Nombre de copies physiques souhaitées</p>
          
          {/* Affichage du prix */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-medium text-gray-700">Prix unitaire :</span>
              <span className="font-semibold">{formaterPrix(PRIX_UNITAIRE)}</span>
            </div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-medium text-gray-700">Quantité :</span>
              <span className="font-medium">{quantite}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-blue-300">
              <span className="text-sm font-bold text-gray-900">Total à payer :</span>
              <span className="text-base font-bold text-blue-700">{formaterPrix(calculerPrixTotal())}</span>
            </div>
          </div>
        </div>

        {/* Note d'information */}
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
          <h3 className="text-xs font-medium text-yellow-800 mb-1">Informations importantes</h3>
          <ul className="text-xs text-yellow-700 space-y-0.5">
            <li>• Les champs marqués d'un <span className="text-red-500">*</span> sont obligatoires</li>
            <li>• La date de naissance doit être au format JJ/MM/AAAA</li>
            <li>• Assurez-vous de la validité des informations avant soumission</li>
          </ul>
        </div>
      </div>
    </div>
  );
}