// components/releves/ErrorMessage.jsx
export default function ErrorMessage({ error, onClose }) {
  if (!error) return null;

  return (
    <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="flex-1">
          <h3 className="text-sm font-medium text-red-800 mb-1">Erreur de validation</h3>
          <p className="text-sm text-red-700 whitespace-pre-line">{error}</p>
        </div>
        <button 
          onClick={onClose}
          className="text-red-400 hover:text-red-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}