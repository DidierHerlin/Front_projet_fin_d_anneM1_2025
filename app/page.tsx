'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    // Si pas d'utilisateur connecté, rediriger vers login
    if (!user) {
      router.push('/login');
      return;
    }

    // Si le profil n'est pas encore chargé, attendre
    if (!profile) return;

    // Si c'est la scolarité, rediriger vers /admin
    if (profile.role === 'scolarite') {
      router.push('/admin');
      return;
    }

    // Sinon, rester sur la page d'accueil étudiant
  }, [user, profile, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return null;
  }

  // Si c'est la scolarité, ne rien afficher (redirection en cours)
  if (profile.role === 'scolarite') {
    return null;
  }

  // Page d'accueil pour les étudiants
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* En-tête de bienvenue */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenue, {profile.nom_complet}
          </h1>
          <p className="text-gray-600">
            N° d'inscription : {profile.numero_inscription}
          </p>
        </div>

        {/* Cartes de navigation rapide */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Relevé de notes */}
          <a
            href="/demandes/releves"
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow group"
          >
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Relevé de notes
            </h3>
            <p className="text-gray-600 text-sm">
              Demandez vos relevés de notes pour vos différents niveaux
            </p>
          </a>

          {/* Attestation */}
          <a
            href="/demandes/attestations"
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow group"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Attestation
            </h3>
            <p className="text-gray-600 text-sm">
              Obtenez des attestations de réussite, fin d'étude, etc.
            </p>
          </a>

          {/* Certificat */}
          <a
            href="/demandes/certificats"
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow group"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-200 transition">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Certificat de scolarité
            </h3>
            <p className="text-gray-600 text-sm">
              Demandez votre certificat de scolarité
            </p>
          </a>
        </div>

        {/* Section informations */}
        <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6 mt-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            ℹ️ Informations importantes
          </h3>
          <ul className="text-blue-800 text-sm space-y-2">
            <li>• Les demandes sont traitées sous 3 à 5 jours ouvrables</li>
            <li>• Vous pouvez suivre l'état de vos demandes dans les notifications</li>
            <li>• Les documents seront disponibles au secrétariat une fois prêts</li>
          </ul>
        </div>
      </div>
    </div>
  );
}