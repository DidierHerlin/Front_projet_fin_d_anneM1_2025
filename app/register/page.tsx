'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nom: '',
    prenoms: '',
    immatricule: '',
    email: '',
    password: '',
    contact: ''
  });
  const [error, setError] = useState<string>(''); // plus précis
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value.trim() // trim pour éviter espaces inutiles
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Payload corrigé : champs à plat, comme attendu par EtudiantSerializer
      const payload = {
        email: formData.email,
        nom: formData.nom,
        prenoms: formData.prenoms,
        password: formData.password,
        immatricule: formData.immatricule,
        contact: formData.contact,
        // photo_profil sera ajouté plus tard si besoin (avec FormData)
      };

      console.log('Données envoyées au backend:', payload);

      const response = await axios.post(
        'http://127.0.0.1:8000/api/register/etudiant/',
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
      router.push('/login');
    } catch (err: any) {
      console.error('Erreur lors de l\'inscription:', err.response?.data || err);

      if (err.response?.data) {
        const data = err.response.data;

        // Cas des erreurs de validation détaillées
        if (data.details && typeof data.details === 'object') {
          const errors = Object.values(data.details).flat() as string[];
          setError(errors.join(' '));
        }
        // Cas des erreurs serializer classiques
        else if (typeof data === 'object') {
          const allErrors = Object.values(data).flat() as string[];
          setError(allErrors.join(' '));
        }
        // Message générique du backend
        else if (data.error) {
          setError(data.error);
        } else {
          setError('Erreur lors de l\'inscription. Veuillez réessayer.');
        }
      } else {
        setError('Impossible de contacter le serveur. Vérifiez votre connexion.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 shadow-md rounded-2xl border border-gray-200">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Inscription Étudiant
        </h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom
            </label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              placeholder="Ex: RAKOTO"
              required
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prénoms
            </label>
            <input
              type="text"
              name="prenoms"
              value={formData.prenoms}
              onChange={handleChange}
              placeholder="Ex: Jean Marie"
              required
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Numéro d'immatriculation
            </label>
            <input
              type="text"
              name="immatricule"
              value={formData.immatricule}
              onChange={handleChange}
              placeholder="Ex: 2024-001"
              required
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="etudiant@university.mg"
              required
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contact
            </label>
            <input
              type="tel"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              placeholder="Ex: +261 34 12 345 67"
              required
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              minLength={8}
              disabled={loading}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
            <p className="text-xs text-gray-500 mt-1">Minimum 8 caractères</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed font-medium transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Inscription en cours...
              </>
            ) : (
              "S'inscrire"
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-8">
          Déjà inscrit ?{' '}
          <Link href="/login" className="text-green-600 hover:underline font-medium">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}