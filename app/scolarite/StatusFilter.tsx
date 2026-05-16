import React from 'react';

type StatusFilterProps = {
  currentFilter: 'all' | 'en_attente' | 'en_cours' | 'pret';
  onChange: (filter: 'all' | 'en_attente' | 'en_cours' | 'pret') => void;
};

const statusOptions: Array<{ value: 'all' | 'en_attente' | 'en_cours' | 'pret'; label: string }> = [
  { value: 'all', label: 'Tous' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'pret', label: 'Prêt à retirer' },
];

export const StatusFilter: React.FC<StatusFilterProps> = ({ currentFilter, onChange }) => {
  const getButtonStyle = (value: string) => {
    if (currentFilter !== value) {
      return 'bg-gray-100 text-gray-600 hover:bg-gray-200';
    }
    
    const styles: Record<string, string> = {
      all: 'bg-gray-900 text-white',
      en_attente: 'bg-yellow-500 text-white',
      en_cours: 'bg-blue-500 text-white',
      pret: 'bg-green-500 text-white',
    };
    
    return styles[value] || 'bg-gray-900 text-white';
  };

  return (
    <div>
      <p className="text-sm font-medium text-gray-700 mb-2">Filtrer par statut</p>
      <div className="flex flex-wrap gap-2">
        {statusOptions.map((option) => (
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