// components/releves/LoadingSpinner.jsx
export default function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="text-center">
        <div className="inline-block w-8 h-8 border-4 border-gray-300 border-t-gray-900 rounded-full animate-spin mb-4"></div>
        <div className="text-gray-600">Chargement de vos informations...</div>
      </div>
    </div>
  );
}