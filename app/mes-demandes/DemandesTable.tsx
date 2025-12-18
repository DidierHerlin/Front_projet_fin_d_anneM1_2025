'use client';

import React, { useState, useMemo } from 'react';
import type { DemandeUnifiee } from '@/lib/mesDemandesController';
import { getStatutBadge, formatDate, formatMontant, calculerPrixTotal } from '@/lib/mesDemandesController';

type SortField = 'numero' | 'type' | 'statut' | 'date' | 'prix';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

interface DemandesTableProps {
  demandes: DemandeUnifiee[];
  onResetFilters?: () => void;
  showFilterInfo?: boolean;
}

export default function DemandesTable({
  demandes,
  onResetFilters,
  showFilterInfo = true,
}: DemandesTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const getUniqueKey = (d: DemandeUnifiee) => `${d.type}-${d.id}`;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const toggleExpand = (key: string) => {
    const newSet = new Set(expandedRows);
    newSet.has(key) ? newSet.delete(key) : newSet.add(key);
    setExpandedRows(newSet);
  };

  // Tri des données
  const processedDemandes = useMemo(() => {
    return [...demandes].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'numero':
          cmp = a.numero.localeCompare(b.numero);
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
        case 'statut':
          cmp = a.statut.localeCompare(b.statut);
          break;
        case 'date':
          cmp = new Date(a.date_demande).getTime() - new Date(b.date_demande).getTime();
          break;
        case 'prix':
          const prixA = a.details.total_paye || calculerPrixTotal(a.type, a.details.quantite);
          const prixB = b.details.total_paye || calculerPrixTotal(b.type, b.details.quantite);
          cmp = prixA - prixB;
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [demandes, sortField, sortDirection]);

  const totalItems = processedDemandes.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  const paginated = processedDemandes.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const SortIcon = ({ field }: { field: SortField }) => (
    <span className="ml-1 text-gray-400">
      {sortField === field ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );

  const getTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'releve':
        return 'bg-blue-100 text-blue-800';
      case 'attestation':
        return 'bg-green-100 text-green-800';
      case 'certificat':
        return 'bg-purple-100 text-purple-800';
      case 'fin d\'étude':
      case 'apprentissage':
        return 'bg-emerald-100 text-emerald-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Fonction pour formater la date de naissance
  const formatDateNaissance = (dateString: string | undefined) => {
    if (!dateString) return 'Non spécifiée';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  // Fonction pour obtenir le prix unitaire formaté selon le type
  const getPrixUnitaireFormate = (type: string): string => {
    const is2000 = type === 'releve' || type === 'certificat';
    return is2000 ? '2 000' : '3 000';
  };

  // Fonction pour calculer le prix total
  const getPrixTotal = (demande: DemandeUnifiee) => {
    if (demande.details.total_paye) {
      return demande.details.total_paye;
    }
    return calculerPrixTotal(demande.type, demande.details.quantite);
  };

  // Génération des boutons de pagination avec ellipsis
  const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => setCurrentPage(1)}
          className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 hover:bg-gray-100"
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(<span key="start-ellipsis" className="px-2 text-gray-500">...</span>);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
            currentPage === i
              ? 'bg-gray-900 text-white'
              : 'border border-gray-300 hover:bg-gray-100'
          }`}
        >
          {i}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="end-ellipsis" className="px-2 text-gray-500">...</span>);
      }
      pages.push(
        <button
          key={totalPages}
          onClick={() => setCurrentPage(totalPages)}
          className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 hover:bg-gray-100"
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Barre d'information */}
      {showFilterInfo && (
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              {totalItems} demande{totalItems > 1 ? 's' : ''}
            </span>
            {onResetFilters && (
              <button
                onClick={onResetFilters}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tableau */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="w-10 px-4 py-3"></th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition"
                onClick={() => handleSort('numero')}
              >
                <div className="flex items-center gap-1">
                  N° Demande <SortIcon field="numero" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition"
                onClick={() => handleSort('type')}
              >
                <div className="flex items-center gap-1">
                  Type <SortIcon field="type" />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                Détails
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition"
                onClick={() => handleSort('statut')}
              >
                <div className="flex items-center gap-1">
                  Statut <SortIcon field="statut" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition"
                onClick={() => handleSort('prix')}
              >
                <div className="flex items-center gap-1">
                  Prix Total <SortIcon field="prix" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer hover:bg-gray-100 transition"
                onClick={() => handleSort('date')}
              >
                <div className="flex items-center gap-1">
                  Date <SortIcon field="date" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginated.map((demande) => {
              const key = getUniqueKey(demande);
              const isExpanded = expandedRows.has(key);
              const badge = getStatutBadge(demande.statut);
              const prixTotal = getPrixTotal(demande);
              const prixUnitaireFormate = getPrixUnitaireFormate(demande.type);

              return (
                <React.Fragment key={key}>
                  <tr className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleExpand(key)}
                        className="text-gray-600 hover:text-gray-900"
                        aria-label={isExpanded ? 'Réduire' : 'Développer'}
                      >
                        {isExpanded ? '▼' : '▶'}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">#{demande.numero}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getTypeBadgeClass(demande.type)}`}>
                        {demande.details.titre || demande.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <div className="font-medium">{demande.details.titre}</div>
                      {demande.details.immatricule && (
                        <div className="text-xs text-gray-500 mt-1">{demande.details.immatricule}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${badge.classe}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">
                          {formatMontant(prixTotal)}
                        </span>
                        {demande.details.quantite && (
                          <span className="text-xs text-gray-500 mt-1">
                            {demande.details.quantite} × {prixUnitaireFormate} Ar
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(demande.date_demande)}
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr>
                      <td colSpan={7} className="px-6 py-5 bg-gray-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                          <div className="space-y-3">
                            {demande.details.annee_scolaire && (
                              <div>
                                <span className="font-medium text-gray-600">Année scolaire :</span>{' '}
                                {demande.details.annee_scolaire}
                              </div>
                            )}
                            {demande.details.quantite && (
                              <div>
                                <span className="font-medium text-gray-600">Quantité :</span>{' '}
                                {demande.details.quantite} exemplaire{demande.details.quantite > 1 ? 's' : ''}
                              </div>
                            )}
                            
                            {/* Détails du prix - CORRIGÉ */}
                            <div className="p-3 bg-green-50 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div>
                                  <span className="font-medium text-gray-700">Détails du prix :</span>
                                  <div className="text-sm text-gray-600 mt-1">
                                    <div className="flex justify-between">
                                      <span>Prix unitaire :</span>
                                      <span className="font-medium">{prixUnitaireFormate} Ar</span>
                                    </div>
                                    <div className="flex justify-between mt-1">
                                      <span>Quantité :</span>
                                      <span className="font-medium">{demande.details.quantite || 1}</span>
                                    </div>
                                    <div className="flex justify-between mt-2 pt-2 border-t border-green-200">
                                      <span className="font-semibold">Total :</span>
                                      <span className="font-bold text-green-700 text-lg">
                                        {formatMontant(prixTotal)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Informations de naissance (certificat uniquement) */}
                            {demande.type === 'certificat' && (
                              <div className="mt-4 pt-4 border-t border-gray-200">
                                <h4 className="font-semibold text-gray-700 mb-2">Informations de naissance</h4>
                                {demande.details.date_naissance && (
                                  <div className="mb-2">
                                    <span className="font-medium text-gray-600">Date de naissance :</span>{' '}
                                    <span className="text-gray-900">
                                      {formatDateNaissance(demande.details.date_naissance)}
                                    </span>
                                  </div>
                                )}
                                {demande.details.lieu_naissance && (
                                  <div>
                                    <span className="font-medium text-gray-600">Lieu de naissance :</span>{' '}
                                    <span className="text-gray-900">{demande.details.lieu_naissance}</span>
                                  </div>
                                )}
                                {!demande.details.date_naissance && !demande.details.lieu_naissance && (
                                  <p className="text-gray-500 italic">Aucune information de naissance renseignée</p>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="space-y-3">
                            {demande.type === 'certificat' && demande.details.nom_pere && (
                              <div className="p-3 bg-blue-50 rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                  <span className="font-semibold text-blue-700">Père</span>
                                </div>
                                <p className="text-gray-900 pl-6">{demande.details.nom_pere}</p>
                              </div>
                            )}
                            
                            {demande.type === 'certificat' && demande.details.nom_mere && (
                              <div className="p-3 bg-pink-50 rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                  <svg className="w-4 h-4 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                  <span className="font-semibold text-pink-700">Mère</span>
                                </div>
                                <p className="text-gray-900 pl-6">{demande.details.nom_mere}</p>
                              </div>
                            )}

                            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                              <h4 className="font-semibold text-gray-700 mb-2">Détails techniques</h4>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <span className="text-gray-500">ID :</span>
                                  <span className="ml-1 font-mono">{demande.id}</span>
                                </div>
                                <div>
                                  <span className="text-gray-500">Type :</span>
                                  <span className="ml-1 font-medium">{demande.type}</span>
                                </div>
                                {demande.details.date_naissance_formatted && (
                                  <div className="col-span-2">
                                    <span className="text-gray-500">Date formatée :</span>
                                    <span className="ml-1">{demande.details.date_naissance_formatted}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Messages selon le statut */}
                        {demande.statut === 'pret' && (
                          <div className="mt-5 p-4 bg-green-50 rounded-lg flex items-center gap-3">
                            <svg className="w-6 h-6 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-green-800 font-semibold">
                              Document prêt ! Vous pouvez le retirer au secrétariat avec une pièce d'identité.
                            </p>
                          </div>
                        )}

                        {demande.statut === 'en_cours' && (
                          <div className="mt-5 p-4 bg-blue-50 rounded-lg flex items-center gap-3">
                            <svg className="w-6 h-6 text-blue-600 flex-shrink-0 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            <p className="text-blue-800 font-semibold">
                              Votre demande est en cours de traitement par la scolarité.
                            </p>
                          </div>
                        )}

                        {demande.statut === 'rejete' && (
                          <div className="mt-5 p-4 bg-red-50 rounded-lg flex items-center gap-3">
                            <svg className="w-6 h-6 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-800 font-semibold">
                              Votre demande a été rejetée. Contactez la scolarité pour plus d'informations.
                            </p>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50 gap-4">
          <div className="text-sm text-gray-600">
            Affichage de <strong>{startItem}</strong> à <strong>{endItem}</strong> sur{' '}
            <strong>{totalItems}</strong> demande{totalItems > 1 ? 's' : ''}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition"
            >
              Première
            </button>

            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition"
            >
              ← Précédent
            </button>

            <div className="flex items-center gap-1">
              {renderPageNumbers()}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition"
            >
              Suivant →
            </button>

            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition"
            >
              Dernière
            </button>
          </div>
        </div>
      )}
    </div>
  );
}