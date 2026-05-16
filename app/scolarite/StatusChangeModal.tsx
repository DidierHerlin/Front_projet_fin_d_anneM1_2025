import React, { useState } from 'react';
import type { DemandeUnifiee } from '@/app/types/admin.types';

type StatusChangeModalProps = {
  demande: DemandeUnifiee;
  onClose: () => void;
  onConfirm: (demandeId: number, newStatus: string, motif?: string) => Promise<void>;
};

export const StatusChangeModal: React.FC<StatusChangeModalProps> = ({ 
  demande, 
  onClose, 
  onConfirm 
}) => {
  const [nouveauStatut, setNouveauStatut] = useState('');
  const [motif, setMotif] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!nouveauStatut) {
      alert('Veuillez sélectionner un statut');
      return;
    }
    
    if (nouveauStatut === 'rejete' && !motif.trim()) {
      alert('Veuillez saisir le motif du rejet');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(demande.id, nouveauStatut, motif);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Changer le statut
        </h3>
        <p className="text-gray-600 mb-4">
          Demande <span className="font-medium">{demande.numero}</span> - {demande.etudiant.nom_complet}
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nouveau statut
            </label>
            <select
              value={nouveauStatut}
              onChange={(e) => setNouveauStatut(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isSubmitting}
            >
              <option value="">Sélectionner un statut</option>
              <option value="en_cours">En cours</option>
              <option value="pret">Prêt à retirer</option>

            </select>
          </div>

          {nouveauStatut === 'rejete' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Motif du rejet (obligatoire)
              </label>
              <textarea
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                rows={3}
                placeholder="Expliquez pourquoi la demande est rejetée..."
                required
                disabled={isSubmitting}
              />
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              {isSubmitting ? 'En cours...' : 'Confirmer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};