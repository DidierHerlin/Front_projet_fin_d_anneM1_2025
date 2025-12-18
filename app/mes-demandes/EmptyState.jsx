// EmptyState.jsx
import PropTypes from 'prop-types';

export default function EmptyState({ onNewDemande }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
      <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center bg-gray-100 rounded-full">
        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune demande</h3>
      <p className="text-gray-500 mb-6">Vous n'avez fait aucune demande pour le moment.</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={() => onNewDemande()}
          className="bg-gray-900 hover:bg-black text-white px-6 py-2 rounded-lg transition"
        >
          Faire une demande de relevé
        </button>
        <button
          onClick={() => window.location.href = '/demandes/attestation'}
          className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg border border-gray-300 transition"
        >
          Demander une attestation
        </button>
        <button
          onClick={() => window.location.href = '/demandes/certificat'}
          className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg border border-gray-300 transition"
        >
          Demander un certificat
        </button>
      </div>
    </div>
  );
}

EmptyState.propTypes = {
  onNewDemande: PropTypes.func.isRequired
};