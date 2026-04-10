'use client';
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import type { DemandeUnifiee, StatutDemande, TypeDemande, StatistiquesAdmin } from '@/app/types/admin.types';
import { getToken } from '@/utils/adminHelpers';
import { StatisticsCard } from './StatisticsCard';
import { StatusFilter } from './StatusFilter';
import { TypeFilter } from './TypeFilter';
import { DemandeCard } from './DemandeCard';
import { DemandeTable } from './DemandeTable';
import { StatusChangeModal } from './StatusChangeModal';
import { ViewToggle } from './ViewToggle';

type ViewMode = 'card' | 'table';
type SimpleStatusFilter = 'all' | 'en_attente' | 'en_cours' | 'pret';

export default function AdminPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [demandes, setDemandes] = useState<DemandeUnifiee[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<SimpleStatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | TypeDemande>('all');
  const [selectedDemande, setSelectedDemande] = useState<DemandeUnifiee | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push('/login');
      return;
    }

    if (!profile) return;

    if (profile.role !== 'scolarite') {
      router.push('/');
      return;
    }

    loadDemandes();
  }, [user, profile, authLoading, router]);

  async function loadDemandes() {
    try {
      const authHeader = getToken();
      
      if (!authHeader) {
        console.error('Aucun token trouvé');
        router.push('/login');
        return;
      }

      const response = await fetch('http://localhost:8000/api/scolarite/toutes-demandes/', {
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.status === 401) {
        console.error('Token invalide ou expiré');
        localStorage.removeItem('access_token');
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setDemandes(data.demandes || []);
      } else if (Array.isArray(data)) {
        setDemandes(data);
      } else {
        setDemandes(data.data || data.results || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des demandes:', error);
      if (error instanceof Error && error.message.includes('401')) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (demandeId: number, newStatus: string, motif?: string) => {
    try {
      const authHeader = getToken();
      
      if (!authHeader) {
        alert('Session expirée. Veuillez vous reconnecter.');
        router.push('/login');
        return;
      }

      const response = await fetch('http://localhost:8000/api/scolarite/changer-statut/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
        },
        body: JSON.stringify({
          type_demande: selectedDemande?.type_demande,
          id: demandeId,
          nouveau_statut: newStatus,
          motif: motif || ''
        }),
      });

      if (response.status === 401) {
        alert('Session expirée. Veuillez vous reconnecter.');
        router.push('/login');
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Erreur lors de la mise à jour du statut');
      }

      const result = await response.json();
      if (result.success) {
        alert('Statut mis à jour avec succès !');
        setShowModal(false);
        setSelectedDemande(null);
        await loadDemandes();
      } else {
        alert(result.message || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert(error instanceof Error ? error.message : "Erreur lors de la mise à jour du statut");
    }
  };

  const openStatusModal = (demande: DemandeUnifiee) => {
    setSelectedDemande(demande);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDemande(null);
  };
  const filteredDemandes = demandes.filter(demande => {
    let statutMatch = true;
    if (statusFilter !== 'all') {
      statutMatch = demande.statut === statusFilter;
    }


    const typeMatch = typeFilter === 'all' || demande.type_demande === typeFilter;
    
    return statutMatch && typeMatch;
  });


  const stats: StatistiquesAdmin = {
    total: demandes.length,
    en_attente: demandes.filter(d => d.statut === 'en_attente').length,
    en_cours: demandes.filter(d => d.statut === 'en_cours').length,
    pret: demandes.filter(d => d.statut === 'pret').length,
    retire: demandes.filter(d => d.statut === 'retire').length,
    rejete: demandes.filter(d => d.statut === 'rejete').length,
    par_type: {
      releves: demandes.filter(d => d.type_demande === 'releve').length,
      certificats: demandes.filter(d => d.type_demande === 'certificat').length,
      attestations: demandes.filter(d => d.type_demande === 'attestation').length
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête avec effet de verre */}
        <div className="mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Tableau de bord - Scolarité
                </h1>
                <p className="text-gray-600">Gestion des demandes de documents académiques</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ViewToggle currentView={viewMode} onChange={setViewMode} />
                {/* <button
                  onClick={loadDemandes}
                  className="group bg-gradient-to-r from-gray-900 to-gray-700 text-white px-4 py-2.5 rounded-xl hover:from-gray-800 hover:to-gray-600 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
                >
                  
                </button> */}
              </div>
            </div>
          </div>
        </div>

        {/* Statistiques principales avec effet de profondeur */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4 pl-2">Statistiques générales</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatisticsCard 
              label="Total" 
              value={stats.total} 
              variant="default"
              icon="📊"
            />
            <StatisticsCard 
              label="En attente" 
              value={stats.en_attente} 
              variant="yellow"
              icon="⏳"
            />
            <StatisticsCard 
              label="En cours" 
              value={stats.en_cours} 
              variant="blue"
              icon="🔄"
            />
            <StatisticsCard 
              label="Prêt à retirer" 
              value={stats.pret} 
              variant="green"
              icon="✅"
            />
          </div>
        </div>

        {/* Statistiques par type */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4 pl-2">Répartition par type</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatisticsCard 
              label="Relevés de notes" 
              value={stats.par_type.releves} 
              variant="indigo"
              icon="📄"
            />
            <StatisticsCard 
              label="Certificats" 
              value={stats.par_type.certificats} 
              variant="cyan"
              icon="📋"
            />
            <StatisticsCard 
              label="Attestations" 
              value={stats.par_type.attestations} 
              variant="pink"
              icon="📜"
            />
          </div>
        </div>

        {/* Filtres et liste */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg overflow-hidden mb-8">
          {/* En-tête des filtres */}
          <div className="p-6 border-b border-gray-200/50 bg-gradient-to-r from-white to-gray-50/50">
            <div className="flex flex-col lg:flex-row lg:items-end gap-6">
              <div className="flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <StatusFilter 
                    currentFilter={statusFilter}
                    onChange={setStatusFilter} 
                  />
                  <TypeFilter 
                    currentFilter={typeFilter}
                    onChange={setTypeFilter} 
                  />
                </div>
              </div>
              
              {/* Compteur des résultats */}
              <div className="lg:text-right">
                <div className="inline-flex items-center gap-2 bg-gray-900/5 px-4 py-2 rounded-lg border border-gray-200">
                  <span className="text-sm font-medium text-gray-700">
                    {filteredDemandes.length} demande{filteredDemandes.length !== 1 ? 's' : ''}
                  </span>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                    {((filteredDemandes.length / demandes.length) * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Vue conditionnelle : Tableau ou Cartes */}
          {filteredDemandes.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-5xl mb-4 text-gray-300">📭</div>
              <p className="text-gray-500 font-medium">Aucune demande trouvée</p>
              <p className="text-gray-400 text-sm mt-2">
                Essayez de modifier vos filtres ou attendez de nouvelles demandes
              </p>
            </div>
          ) : viewMode === 'table' ? (
            <DemandeTable 
              demandes={filteredDemandes} 
              onChangeStatus={openStatusModal}
              currentStatusFilter={statusFilter === 'all' ? 'all' : statusFilter}
            />
          ) : (
            <div className="divide-y divide-gray-200/50">
              {filteredDemandes.map((demande) => (
                <DemandeCard
                  key={`${demande.type_demande}-${demande.id}`}
                  demande={demande}
                  onChangeStatus={openStatusModal}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de changement de statut */}
      {showModal && selectedDemande && (
        <StatusChangeModal
          demande={selectedDemande}
          onClose={closeModal}
          onConfirm={handleStatusChange}
        />
      )}
    </div>
  );
}