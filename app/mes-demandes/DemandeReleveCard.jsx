// components/mes-demandes/DemandeReleveCard.jsx
export default function DemandeReleveCard({ demande, getStatutBadge, formatDate, formatAnneeUniversitaire }) {
  const statutBadge = getStatutBadge(demande.statut);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Relevé de notes #{demande.id_releve}
          </h3>

          <div className="space-y-1 text-sm text-gray-600">
            <p>
              <span className="font-medium">Date de demande:</span>{' '}
              {formatDate(demande.date_demande)}
            </p>

            <p>
              <span className="font-medium">Étudiant:</span> {demande.nom}
            </p>

            <p>
              <span className="font-medium">Immatricule:</span> {demande.immatricule}
            </p>

            {demande.detail_niveaux && (
              <p>
                <span className="font-medium">Niveaux:</span> {demande.detail_niveaux}
              </p>
            )}

            {demande.total_exemplaires && (
              <p>
                <span className="font-medium">Total exemplaires:</span> {demande.total_exemplaires}
              </p>
            )}

            {demande.annee_universitaire && (
              <p>
                <span className="font-medium">Années:</span>{' '}
                {formatAnneeUniversitaire(demande.annee_universitaire)}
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

      {demande.statut === 'pret' && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-green-600 font-medium">
            Votre relevé est prêt. Vous pouvez le retirer au secrétariat.
          </p>
        </div>
      )}

      {demande.statut === 'rejete' && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-red-600 font-medium">
            Demande rejetée. Veuillez contacter la scolarité.
          </p>
        </div>
      )}
    </div>
  );
}