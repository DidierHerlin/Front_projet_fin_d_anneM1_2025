export default function GuidePanel() {
  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8 shadow-sm">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">📋</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Guide de demande</h2>
          <p className="text-gray-600">Suivez ces étapes pour faire votre demande</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
            <span className="font-bold">1</span>
          </div>
          <h3 className="font-medium text-gray-900 mb-2">Remplissez le formulaire</h3>
          <p className="text-gray-600 text-sm">
            Saisissez les informations personnelles requises. 
            <span className="text-red-500 font-medium"> Les champs marqués d'un * sont obligatoires.</span>
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
            <span className="font-bold">2</span>
          </div>
          <h3 className="font-medium text-gray-900 mb-2">Vérifiez les informations</h3>
          <p className="text-gray-600 text-sm">
            Consultez le récapitulatif à droite pour vérifier l'exactitude 
            de toutes les informations avant soumission.
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
            <span className="font-bold">3</span>
          </div>
          <h3 className="font-medium text-gray-900 mb-2">Soumettez votre demande</h3>
          <p className="text-gray-600 text-sm">
            Cliquez sur "Soumettre la demande". 
            Vous recevrez un email de confirmation avec votre numéro de suivi.
          </p>
        </div>
      </div>

      <div className="mt-8 p-4 bg-blue-100 border border-blue-300 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-blue-600 mt-1">💡</span>
          <div>
            <p className="font-medium text-blue-900">Information importante</p>
            <p className="text-blue-800 text-sm mt-1">
              Le certificat de scolarité est un document officiel. 
              Assurez-vous de fournir des informations exactes et complètes. 
              Le délai de traitement est généralement de 2 à 3 jours ouvrés.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}