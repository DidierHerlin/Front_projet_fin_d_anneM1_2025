// components/releves/PersonalInfoCard.jsx
export default function PersonalInfoCard({ profile }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Informations personnelles</h2>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Nom complet</label>
          <input
            type="text"
            value={profile?.nom_complet || ''}
            disabled
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">N° d'inscription</label>
          <input
            type="text"
            value={profile?.immatricule || ''}
            disabled
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
          />
        </div>

        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <svg className="w-4 h-4 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Profil vérifié</span>
          </div>
        </div>
      </div>
    </div>
  );
}