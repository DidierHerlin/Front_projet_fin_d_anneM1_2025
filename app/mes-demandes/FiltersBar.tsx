// app/mes-demandes/components/FiltersBar.tsx
import { getStatistiques } from '@/lib/mesDemandesController';
import type { DemandeUnifiee } from '@/lib/mesDemandesController';

interface FiltersBarProps {
  demandes: DemandeUnifiee[];
  selectedType: string;
  selectedStatut: string;
  onTypeChange: (type: string) => void;
  onStatutChange: (statut: string) => void;
}

export default function FiltersBar({ 
  demandes, 
  selectedType, 
  selectedStatut, 
  onTypeChange, 
  onStatutChange 
}: FiltersBarProps) {
  const stats = getStatistiques(demandes);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Filtrer les demandes</h3>
          
          <div className="flex flex-wrap gap-4">
            {/* Filtre par type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <div className="flex gap-2">
                <button
                  onClick={() => onTypeChange('')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    selectedType === '' 
                      ? 'bg-gray-900 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Tous ({stats.total})
                </button>
                <button
                  onClick={() => onTypeChange('releve')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    selectedType === 'releve' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Relevés ({stats.parType.releve})
                </button>
                <button
                  onClick={() => onTypeChange('attestation')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    selectedType === 'attestation' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Attestations ({stats.parType.attestation})
                </button>
                <button
                  onClick={() => onTypeChange('certificat')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    selectedType === 'certificat' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Certificats ({stats.parType.certificat})
                </button>
              </div>
            </div>

            {/* Filtre par statut */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
              <select
                value={selectedStatut}
                onChange={(e) => onStatutChange(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
              >
                <option value="">Tous les statuts</option>
                <option value="en_attente">En attente ({stats.parStatut.en_attente})</option>
                <option value="en_cours">En cours ({stats.parStatut.en_cours})</option>
                {/* <option value="terminee">Terminée ({stats.parStatut.termine})</option> */}
                <option value="pret">Prêt à retirer ({stats.parStatut.pret})</option>
                <option value="retire">Retiré ({stats.parStatut.retire})</option>
                <option value="rejete">Rejeté ({stats.parStatut.rejete})</option>
              </select>
            </div>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="flex gap-4 text-sm">
          <div className="text-center">
            <div className="font-medium text-gray-900">{stats.total}</div>
            <div className="text-gray-500">Total</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-green-600">{stats.parStatut.pret + stats.parStatut.retire}</div>
            <div className="text-gray-500">Prêts/Retirés</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-yellow-600">{stats.parStatut.en_attente}</div>
            <div className="text-gray-500">En attente</div>
          </div>
        </div>
      </div>
    </div>
  );
}