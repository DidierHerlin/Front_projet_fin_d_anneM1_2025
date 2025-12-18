export default function CertificatPanel({ 
  nomComplet, 
  immatricule, 
  nomPere, 
  nomMere,
  dateNaissance,
  lieuNaissance,
  quantite 
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Certificat demandé</h2>

      {/* Type de certificat */}
      <div className="border border-blue-600 bg-blue-50 rounded-lg p-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full border-2 border-blue-600 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-blue-600"></div>
          </div>
          <div>
            <p className="text-sm font-medium text-blue-900">Certificat de scolarité</p>
            <p className="text-xs text-blue-700 mt-0.5">Document officiel attestant de votre inscription</p>
          </div>
        </div>
      </div>

      {/* Récapitulatif */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-3 text-base">Récapitulatif de votre demande</h3>
        <div className="space-y-3">
          {/* Informations principales */}
          <div className="space-y-1.5">
            <h4 className="font-medium text-gray-700 text-xs uppercase tracking-wider">Informations principales</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="text-sm">
                <span className="text-gray-600">Nom complet:</span>
                <p className="font-medium truncate">{nomComplet || 'Non disponible'}</p>
              </div>
              <div className="text-sm">
                <span className="text-gray-600">N° inscription:</span>
                <p className="font-medium">{immatricule || 'Non disponible'}</p>
              </div>
            </div>
          </div>

          {/* Informations familiales */}
          <div className="space-y-1.5">
            <h4 className="font-medium text-gray-700 text-xs uppercase tracking-wider">Informations familiales</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className={`text-sm p-2 rounded ${!nomPere ? 'bg-red-50 border border-red-200' : ''}`}>
                <span className={`${!nomPere ? 'text-red-600' : 'text-gray-600'}`}>Père:</span>
                <p className={`font-medium ${!nomPere ? 'text-red-600' : ''}`}>
                  {nomPere || 'À remplir'}
                </p>
              </div>
              <div className={`text-sm p-2 rounded ${!nomMere ? 'bg-red-50 border border-red-200' : ''}`}>
                <span className={`${!nomMere ? 'text-red-600' : 'text-gray-600'}`}>Mère:</span>
                <p className={`font-medium ${!nomMere ? 'text-red-600' : ''}`}>
                  {nomMere || 'À remplir'}
                </p>
              </div>
            </div>
          </div>

          {/* Informations de naissance */}
          <div className="space-y-1.5">
            <h4 className="font-medium text-gray-700 text-xs uppercase tracking-wider">Informations de naissance</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {dateNaissance ? (
                <div className="text-sm p-2">
                  <span className="text-gray-600">Date de naissance:</span>
                  <p className="font-medium">{dateNaissance}</p>
                </div>
              ) : (
                <div className="text-sm p-2 bg-red-50 border border-red-200 rounded">
                  <span className="text-red-600">Date de naissance:</span>
                  <p className="font-medium text-red-600">À remplir</p>
                </div>
              )}
              {lieuNaissance ? (
                <div className="text-sm p-2">
                  <span className="text-gray-600">Lieu de naissance:</span>
                  <p className="font-medium">{lieuNaissance}</p>
                </div>
              ) : (
                <div className="text-sm p-2 bg-red-50 border border-red-200 rounded">
                  <span className="text-red-600">Lieu de naissance:</span>
                  <p className="font-medium text-red-600">À remplir</p>
                </div>
              )}
            </div>
          </div>

          {/* Détails de la demande */}
          <div className="space-y-1.5">
            <h4 className="font-medium text-gray-700 text-xs uppercase tracking-wider">Détails de la demande</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="bg-white text-sm p-2 rounded">
                <span className="text-gray-600">Exemplaires demandés:</span>
                <p className="font-medium text-base">{quantite}</p>
              </div>
              <div className="bg-white text-sm p-2 rounded">
                <span className="text-gray-600">Type:</span>
                <p className="font-medium">Original</p>
              </div>
            </div>
          </div>
        </div>

        {/* Note importante */}
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
          <div className="flex items-start gap-2">
            <span className="text-yellow-600 text-xs">ℹ️</span>
            <div>
              <p className="text-yellow-800 font-medium">Note importante</p>
              <p className="text-yellow-700 mt-0.5">
                Vérifiez toutes les informations avant de soumettre. Toute modification nécessitera une nouvelle demande.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}