'use client';

import { getStatutBadge, formatDate, formatMontant } from '@/lib/mesDemandesController';
import type { DemandeUnifiee } from '@/lib/mesDemandesController';

interface DemandeCardProps {
  demande: DemandeUnifiee;
}

export default function DemandeCard({ demande }: DemandeCardProps) {
  const statutBadge = getStatutBadge(demande.statut);

  const getTypeIcon = () => {
    switch(demande.type) {
      case 'releve':
        return (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center shadow-sm">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        );
      case 'attestation':
        return (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shadow-sm">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'certificat':
        return (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center shadow-sm">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        );
    }
  };

  const getTypeColor = () => {
    switch(demande.type) {
      case 'releve': return 'text-blue-700 bg-blue-100 border-blue-300';
      case 'attestation': return 'text-green-700 bg-green-100 border-green-300';
      case 'certificat': return 'text-purple-700 bg-purple-100 border-purple-300';
      default: return 'text-gray-700 bg-gray-100 border-gray-300';
    }
  };

  // Fonction pour formater la date de naissance
  const formatDateNaissance = (dateString: string | undefined | null) => {
    if (!dateString) return 'Non spécifiée';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-4 flex-1">
          {/* Icône */}
          {getTypeIcon()}

          {/* Contenu principal */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {demande.details.titre}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border-2 ${getTypeColor()}`}>
                    {demande.type.toUpperCase()}
                  </span>
                  <span className="text-sm text-gray-600 font-mono">
                    #{demande.numero}
                  </span>
                </div>
              </div>
              
              {/* Statut */}
              <span className={`px-4 py-2 rounded-full text-sm font-semibold shadow-sm ${statutBadge.classe}`}>
                {statutBadge.label}
              </span>
            </div>

            {/* Détails */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
              <div className="space-y-2">
                <DetailItem 
                  icon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  }
                  label="Date de demande"
                  value={formatDate(demande.date_demande)}
                />
                
                {demande.details.immatricule && (
                  <DetailItem 
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                    }
                    label="Immatricule"
                    value={demande.details.immatricule}
                  />
                )}

                {/* AFFICHAGE DE LA DATE ET LIEU DE NAISSANCE (spécifique aux certificats) */}
                {demande.type === 'certificat' && (
                  <>
                    {demande.details.date_naissance && (
                      <DetailItem 
                        icon={
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        }
                        label="Date de naissance"
                        value={formatDateNaissance(demande.details.date_naissance)}
                      />
                    )}
                    
                    {demande.details.lieu_naissance && (
                      <DetailItem 
                        icon={
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        }
                        label="Lieu de naissance"
                        value={demande.details.lieu_naissance}
                      />
                    )}
                  </>
                )}
              </div>

              <div className="space-y-2">
                {demande.details.annee_scolaire && (
                  <DetailItem 
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    }
                    label="Année scolaire"
                    value={demande.details.annee_scolaire}
                  />
                )}

                {demande.details.quantite && (
                  <DetailItem 
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                    }
                    label="Quantité"
                    value={`${demande.details.quantite} exemplaire(s)`}
                  />
                )}

                {demande.details.total_paye && (
                  <DetailItem 
                    icon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    }
                    label="Montant"
                    value={formatMontant(demande.details.total_paye)}
                    highlight
                  />
                )}

                {/* Informations familiales pour les certificats */}
                {demande.type === 'certificat' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Informations familiales</h4>
                    
                    {demande.details.nom_pere && (
                      <div className="flex items-start gap-2 mb-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-blue-700">Père</p>
                          <p className="text-sm text-gray-900">{demande.details.nom_pere}</p>
                        </div>
                      </div>
                    )}

                    {demande.details.nom_mere && (
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-pink-700">Mère</p>
                          <p className="text-sm text-gray-900">{demande.details.nom_mere}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Messages spécifiques selon le statut */}
            {demande.statut === 'pret' && (
              <div className="mt-4 pt-4 border-t-2 border-green-100">
                <div className="flex items-center gap-3 bg-green-50 p-3 rounded-lg">
                  <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm font-semibold text-green-800">
                    ✅ Document prêt ! Retrait au secrétariat avec pièce d'identité
                  </p>
                </div>
              </div>
            )}

            {demande.statut === 'rejete' && (
              <div className="mt-4 pt-4 border-t-2 border-red-100">
                <div className="flex items-center gap-3 bg-red-50 p-3 rounded-lg">
                  <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm font-semibold text-red-800">
                    ❌ Demande rejetée. Contactez la scolarité pour plus d'informations
                  </p>
                </div>
              </div>
            )}

            {demande.statut === 'en_attente' && (
              <div className="mt-4 pt-4 border-t-2 border-yellow-100">
                <div className="flex items-center gap-3 bg-yellow-50 p-3 rounded-lg">
                  <svg className="w-5 h-5 text-yellow-600 flex-shrink-0 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-gray-700">
                    ⏳ En cours de traitement. Temps estimé : 24-48h ouvrables
                  </p>
                </div>
              </div>
            )}

            {demande.statut === 'en_cours' && (
              <div className="mt-4 pt-4 border-t-2 border-blue-100">
                <div className="flex items-center gap-3 bg-blue-50 p-3 rounded-lg">
                  <svg className="w-5 h-5 text-blue-600 flex-shrink-0 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <p className="text-sm font-semibold text-blue-800">
                    🔄 Traitement en cours par le service de scolarité
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Composant helper pour les détails
function DetailItem({ 
  icon, 
  label, 
  value,
  highlight = false 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="text-gray-500 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-600 font-medium">{label}</p>
        <p className={`text-sm font-semibold truncate ${highlight ? 'text-green-700' : 'text-gray-900'}`}>
          {value}
        </p>
      </div>
    </div>
  );
}