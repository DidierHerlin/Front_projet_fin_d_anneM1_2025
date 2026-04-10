// app/mes-demandes/page.tsx
'use client';

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getMyDemandes } from "@/lib/demandes";
import { useRouter } from "next/navigation";

import LoadingSpinner from "./LoadingSpinner";
import EmptyState from "./EmptyState";
import FiltersBar from "./FiltersBar";
import StatsCards from "./StatsCards";
import DemandesTable from "./DemandesTable";

import {
  validateUser,
  loadAllDemandes,
  unifierDemandes,
  filtrerDemandes,
  type DemandeUnifiee,
} from "@/lib/mesDemandesController";

export default function MesDemandesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [demandesUnifiees, setDemandesUnifiees] = useState<DemandeUnifiee[]>([]);
  const [demandesFiltrees, setDemandesFiltrees] = useState<DemandeUnifiee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedStatut, setSelectedStatut] = useState<string>('');

  // Chargement des demandes
  useEffect(() => {
    if (!validateUser(user, authLoading, router)) return;
    if (user) loadDemandes();
  }, [user, authLoading, router]);

  async function loadDemandes() {
    try {
      setLoading(true);
      setError(null);

      const data = await loadAllDemandes(getMyDemandes);
      const unifiees = unifierDemandes(
        data.demandesReleves,
        data.demandesAttestations,
        data.demandesCertificats,
        data.demandesStorage
      );

      setDemandesUnifiees(unifiees);
      setDemandesFiltrees(unifiees);
    } catch (err: any) {
      setError(err.message || "Erreur lors du chargement des demandes");
      setDemandesUnifiees([]);
      setDemandesFiltrees([]);
    } finally {
      setLoading(false);
    }
  }

  // Application des filtres
  useEffect(() => {
    const filtrees = filtrerDemandes(demandesUnifiees, selectedType, selectedStatut);
    setDemandesFiltrees(filtrees);
  }, [selectedType, selectedStatut, demandesUnifiees]);

  const handleTypeChange = (type: string) => setSelectedType(type);
  const handleStatutChange = (statut: string) => setSelectedStatut(statut);

  const resetFilters = () => {
    setSelectedType('');
    setSelectedStatut('');
  };

  const handleRetry = () => loadDemandes();
  const handleNewDemande = () => router.push('/demandes/releves');

  if (authLoading || loading) return <LoadingSpinner />;

  const totalDemandes = demandesUnifiees.length;
  const totalFiltrees = demandesFiltrees.length;
  const hasFilters = selectedType || selectedStatut;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mes demandes</h1>
          <p className="text-gray-600 mt-2">Consultez l'état d'avancement de toutes vos demandes</p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-red-800">Erreur de chargement</h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
            <button onClick={handleRetry} className="text-red-600 hover:text-red-800 text-sm font-medium">
              Réessayer
            </button>
          </div>
        )}

        {/* Statistiques */}
        {totalDemandes > 0 && <StatsCards demandes={demandesUnifiees} />}

        {/* Filtres */}
        {totalDemandes > 0 && (
          <div className="mt-6">
            <FiltersBar
              demandes={demandesUnifiees}
              selectedType={selectedType}
              selectedStatut={selectedStatut}
              onTypeChange={handleTypeChange}
              onStatutChange={handleStatutChange}
            />
          </div>
        )}

        {/* Contenu principal */}
        {totalDemandes === 0 ? (
          <div className="mt-8">
            <EmptyState onNewDemande={handleNewDemande} />
          </div>
        ) : totalFiltrees === 0 ? (
          <div className="mt-8 bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune demande correspondante</h3>
            <p className="text-gray-500 mb-6">Aucune demande ne correspond aux filtres sélectionnés.</p>
            <button
              onClick={resetFilters}
              className="bg-gray-900 hover:bg-black text-white px-6 py-3 rounded-lg transition"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          // Vue Tableau uniquement
          <div className="mt-8">
            <DemandesTable
              demandes={demandesFiltrees}
              onResetFilters={hasFilters ? resetFilters : undefined}
              showFilterInfo={!!hasFilters}
            />
          </div>
        )}

        {/* Informations importantes */}
        {totalDemandes > 0 && (
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Informations importantes</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Les documents marqués "Prêt à retirer" peuvent être récupérés au secrétariat</li>
                  <li>• Le traitement d'une demande prend généralement 24 à 48 heures ouvrables</li>
                  <li>• Pour toute question, contactez la scolarité à scolarite@universite.mg</li>
                  <li>• Conservez le numéro de demande pour faciliter le suivi</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}