// components/attestation/TypeSelectionCard.jsx
import { useState } from "react";
import { 
  TYPES_ATTESTATION, 
  getCurrentAcademicYear,
  generateAcademicYearOptions,
  isValidAcademicYear 
} from '@/utils/attestationUtils';

export default function TypeSelectionCard({ 
  selectedType, 
  onTypeChange, 
  anneeDebut, 
  setAnneeDebut, 
  anneeFin, 
  setAnneeFin,
  anneeScolaireMode,
  setAnneeScolaireMode,
  fieldErrors 
}) {
  const [showYearSelect, setShowYearSelect] = useState(false);
  const currentAcademicYear = getCurrentAcademicYear();
  const academicYearOptions = generateAcademicYearOptions();

  const handleTypeSelect = (typeId) => {
    onTypeChange(typeId);
    
    const typeConfig = TYPES_ATTESTATION.find(t => t.id === typeId);
    if (typeConfig?.showAnneeScolaire) {
      if (!anneeDebut || !anneeFin) {
        setAnneeDebut(currentAcademicYear.debut);
        setAnneeFin(currentAcademicYear.fin);
      }
    } else {
      setAnneeDebut("");
      setAnneeFin("");
    }
  };

  const handleSelectYear = (value) => {
    const [debut, fin] = value.split('-');
    setAnneeDebut(debut);
    setAnneeFin(fin);
    setAnneeScolaireMode('select');
  };

  const validateYearInput = (debut, fin) => {
    if (debut.length === 4 && fin.length === 4) {
      return isValidAcademicYear(debut, fin);
    }
    return false;
  };

  const isYearValid = validateYearInput(anneeDebut, anneeFin);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Type d'attestation</h2>

      <div className="space-y-2">
        {TYPES_ATTESTATION.map((type) => {
          const isSelected = selectedType === type.id;
          
          return (
            <div
              key={type.id}
              className={`border rounded-lg p-3 transition-all cursor-pointer ${
                isSelected ? "border-gray-900 bg-gray-50" : "border-gray-300 hover:border-gray-400"
              }`}
              onClick={() => handleTypeSelect(type.id)}
            >
              <div className="flex items-start gap-3">
                {/* Radio button */}
                <div className="pt-0.5">
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected ? "border-gray-900 bg-gray-900" : "border-gray-400"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                    )}
                  </div>
                </div>

                {/* Contenu */}
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{type.label}</p>
                      {type.description && (
                        <p className="text-xs text-gray-500 mt-0.5">{type.description}</p>
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-600">
                      {type.prix.toLocaleString()} Ar
                    </span>
                  </div>
                  
                  {/* Champ année scolaire */}
                  {isSelected && type.showAnneeScolaire && (
                    <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-medium text-gray-700">
                          {type.anneeLabel || "Année scolaire"} <span className="text-red-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowYearSelect(!showYearSelect)}
                          className="text-xs text-gray-600 hover:text-gray-900"
                        >
                          {showYearSelect ? 'Saisir' : 'Sélectionner'}
                        </button>
                      </div>

                      {showYearSelect ? (
                        <select
                          value={`${anneeDebut}-${anneeFin}`}
                          onChange={(e) => handleSelectYear(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-transparent"
                        >
                          <option value="">Sélectionner une année</option>
                          {academicYearOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              placeholder={currentAcademicYear.debut}
                              value={anneeDebut}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                setAnneeDebut(value);
                                if (value.length === 4) {
                                  setAnneeFin((parseInt(value) + 1).toString());
                                }
                              }}
                              maxLength={4}
                              className={`w-full px-2.5 py-1.5 text-sm border rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-transparent ${
                                isYearValid ? 'border-green-300' : 'border-gray-300'
                              }`}
                            />
                            <span className="text-gray-500 font-medium text-sm">-</span>
                            <input
                              type="text"
                              placeholder={currentAcademicYear.fin}
                              value={anneeFin}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                setAnneeFin(value);
                              }}
                              maxLength={4}
                              className={`w-full px-2.5 py-1.5 text-sm border rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-transparent ${
                                isYearValid ? 'border-green-300' : 'border-gray-300'
                              }`}
                            />
                          </div>
                          
                          {isYearValid && (
                            <div className="flex items-center gap-1 text-xs text-green-600">
                              <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Année scolaire valide</span>
                            </div>
                          )}
                          
                          {fieldErrors?.annee_scolaire && (
                            <p className="text-xs text-red-600">{fieldErrors.annee_scolaire}</p>
                          )}
                          
                          <p className="text-xs text-gray-500">
                            Format : 2024-2025 (ex: {currentAcademicYear.debut}-{currentAcademicYear.fin})
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}