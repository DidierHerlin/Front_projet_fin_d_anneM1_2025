// components/releves/LevelSelectionCard.jsx
import React from "react";

export default function LevelSelectionCard({ niveaux, formData, currentYear, onLevelChange }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Sélection des relevés</h2>

      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
        {niveaux.map((level) => (
          <div
            key={level}
            className={`border rounded-lg p-3 transition-all cursor-pointer ${
              formData[level]?.selected ? "border-gray-900 bg-gray-50" : "border-gray-300 hover:border-gray-400"
            }`}
            onClick={() => onLevelChange(level, "selected", !formData[level]?.selected)}
          >
            <div className="flex items-start gap-3">
              {/* Checkbox */}
              <div className="pt-0.5">
                <div
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                    formData[level]?.selected ? "bg-gray-900 border-gray-900" : "border-gray-400"
                  }`}
                >
                  {formData[level]?.selected && (
                    <svg
                      className="w-2.5 h-2.5 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>

              {/* Contenu */}
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{level}</p>

                {formData[level]?.selected && (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {/* Année académique */}
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Année académique</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder={`${currentYear}`}
                          value={formData[level]?.anneeStart || ""}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, '');
                            if (value.length > 4) value = value.slice(0, 4);
                            onLevelChange(level, "anneeStart", value);
                          }}
                          className="w-16 px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--eni-green)]"
                        />
                        <span className="text-gray-600">-</span>
                        <input
                          type="text"
                          placeholder={`${currentYear + 1}`}
                          value={formData[level]?.anneeEnd || ""}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, '');
                            if (value.length > 4) value = value.slice(0, 4);
                            onLevelChange(level, "anneeEnd", value);
                          }}
                          className="w-16 px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--eni-green)]"
                        />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1">Format : 2021-2022</p>
                    </div>

                    {/* Nombre de relevés */}
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Nombre de relevés</label>
                      <input
                        type="number"
                        placeholder="Ex : 1"
                        value={formData[level]?.nombre || ""}
                        min="1"
                        max="10"
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => onLevelChange(level, "nombre", e.target.value)}
                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-900"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
