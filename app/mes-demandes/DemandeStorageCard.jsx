// components/mes-demandes/DemandeStorageCard.jsx
export default function DemandeStorageCard({ demande, getTypeDemande, getStatutBadge }) {
  const statutBadge = getStatutBadge(demande.statut);

  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {getTypeDemande(demande.type_demande, demande.sous_type)}
          </h3>

          <div className="space-y-1 text-sm text-gray-600">
            <p>
              <span className="font-medium">Date de demande:</span>{' '}
              {new Date(demande.created_at).toLocaleDateString('fr-FR')}
            </p>

            {demande.type_demande === 'releve' && demande.details.releves && (
              <p>
                <span className="font-medium">Niveaux:</span>{' '}
                {demande.details.releves.map((r) => r.niveau).join(', ')}
              </p>
            )}

            {demande.details.total && (
              <p>
                <span className="font-medium">Montant:</span> {demande.details.total} Ar
              </p>
            )}
          </div>
        </div>

        <div className="ml-4">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statutBadge.classe}`}>
            {statutBadge.label}
          </span>
        </div>
      </div>

      {demande.statut === 'terminee' && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-green-600 font-medium">
            Votre demande est prête. Vous pouvez la retirer au secrétariat.
          </p>
        </div>
      )}
    </div>
  );
}