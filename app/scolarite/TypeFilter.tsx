import React from 'react';
import type { TypeDemande } from '@/app/types/admin.types';

type TypeFilterProps = {
  currentFilter: 'all' | TypeDemande;
  onChange: (filter: 'all' | TypeDemande) => void;
};

const typeOptions: Array<{ value: 'all' | TypeDemande; label: string }> = [
  { value: 'all', label: 'Tous les types' },
  { value: 'releve', label: 'Relevés' },
  { value: 'certificat', label: 'Certificats' },
  { value: 'attestation', label: 'Attestations' },
];

export const TypeFilter: React.FC<TypeFilterProps> = ({ currentFilter, onChange }) => {
  const getButtonStyle = (value: string) => {
    if (currentFilter !== value) {
      return 'bg-gray-100 text-gray-600 hover:bg-gray-200';
    }
    
    const styles: Record<string, string> = {
      all: 'bg-gray-900 text-white',
      releve: 'bg-indigo-500 text-white',
      certificat: 'bg-cyan-500 text-white',
      attestation: 'bg-pink-500 text-white',
    };
    
    return styles[value] || 'bg-gray-900 text-white';
  };

  return (
    <div>
      <p className="text-sm font-medium text-gray-700 mb-2">Filtrer par type</p>
      <div className="flex flex-wrap gap-2">
        {typeOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${getButtonStyle(option.value)}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};