"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { UserCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export function UserMenu() {
  const [open, setOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({
    nom: '',
    prenoms: '',
    displayName: '',
    email: '',
    role: '',
    nomComplet: ''
  });
  const [photoUrl, setPhotoUrl] = useState(null); 
  const [isMounted, setIsMounted] = useState(false);

  const { user, profile, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const loadUserInfo = () => {
      try {
        const savedProfile = localStorage.getItem('user_profile');
        if (savedProfile) {
          const parsedProfile = JSON.parse(savedProfile);
          const userData = parsedProfile.user || parsedProfile || {};

          const nom = userData.nom || parsedProfile.nom || '';
          const prenoms = userData.prenoms || parsedProfile.prenoms || '';
          const email = userData.email || parsedProfile.email || user?.email || '';
          const role = userData.role || parsedProfile.role || user?.role || '';
          const photo_url = userData.photo_url || parsedProfile.photo_url || null;

          let displayName = 'Utilisateur';
          let nomComplet = '';

          if (nom) {
            const nomMaj = nom.toUpperCase();
            if (prenoms) {
              displayName = `${nomMaj} ${prenoms}`;
              nomComplet = `${nomMaj} ${prenoms}`;
            } else {
              displayName = nomMaj;
              nomComplet = nomMaj;
            }
          } else if (prenoms) {
            displayName = prenoms;
            nomComplet = prenoms;
          } else if (email) {
            displayName = email;
            nomComplet = email;
          }

          setUserInfo({
            nom,
            prenoms,
            displayName,
            email,
            role,
            nomComplet
          });
          setPhotoUrl(photo_url);
          return;
        }
        if (profile) {
          const nom = profile.nom || '';
          const prenoms = profile.prenoms || '';
          const email = profile.email || user?.email || '';
          const role = profile.role || user?.role || '';
          // const photo_url = profile.photo_url || null;

          let displayName = 'Utilisateur';
          let nomComplet = '';

          if (nom) {
            const nomMaj = nom.toUpperCase();
            if (prenoms) {
              displayName = `${nomMaj} ${prenoms}`;
              nomComplet = `${nomMaj} ${prenoms}`;
            } else {
              displayName = nomMaj;
              nomComplet = nomMaj;
            }
          } else if (prenoms) {
            displayName = prenoms;
            nomComplet = prenoms;
          } else if (email) {
            displayName = email;
            nomComplet = email;
          }

          setUserInfo({
            nom,
            prenoms,
            displayName,
            email,
            role,
            nomComplet
          });
          // setPhotoUrl(photo_url);
          return;
        }

        const emailFallback = user?.email || '';
        setUserInfo({
          nom: '',
          prenoms: '',
          displayName: emailFallback || 'Utilisateur',
          email: emailFallback,
          role: user?.role || '',
          nomComplet: emailFallback || 'Utilisateur'
        });
        setPhotoUrl(null);

      } catch (e) {
        console.error('Erreur chargement info utilisateur:', e);
        setPhotoUrl(null);
      }
    };

    loadUserInfo();

    const handleStorageChange = (e: StorageEvent) => {
  if (e.key === 'user_profile') {
    loadUserInfo();
  }
};

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [isMounted, user, profile]);

  const handleLogout = () => {
    logout();
    router.push('/login');
    router.refresh();
  };

  if (!isMounted) {
    return (
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="text-right hidden md:block">
            <div className="text-sm font-medium text-gray-900 truncate max-w-[180px] h-5 bg-gray-200 rounded animate-pulse"></div>
            <div className="text-xs text-gray-500 truncate max-w-[180px] h-3 bg-gray-100 rounded animate-pulse mt-1"></div>
          </div>
          <UserCircle size={40} className="text-gray-300" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <div className="text-right hidden md:block">
          <div className="text-sm font-medium text-gray-900 truncate max-w-[180px]">
            {userInfo.nomComplet || 'Utilisateur'}
          </div>
          {userInfo.email && (
            <div className="text-xs text-gray-500 truncate max-w-[180px]">
              {userInfo.email}
            </div>
          )}
        </div>

        <button
          className="p-1 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          onClick={() => setOpen(!open)}
          aria-label="Menu utilisateur"
          aria-expanded={open}
        >
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Photo de profil"
              className="w-10 h-10 rounded-full object-cover border-2 border-green-700 hover:border-green-800 transition-colors"
              onError={() => setPhotoUrl(null)} // Si l'image casse → fallback icône
            />
          ) : (
            <UserCircle
              size={40}
              className="text-green-700 hover:text-green-800 transition-colors"
            />
          )}
        </button>
      </div>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 mt-2 bg-white shadow-xl rounded-lg p-4 w-72 z-50 border border-gray-200">
            <div className="px-3 py-3 mb-3 border-b border-gray-100 flex items-center gap-4">
              <div className="flex-shrink-0">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Photo de profil"
                    className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                    onError={() => setPhotoUrl(null)}
                  />
                ) : (
                  <UserCircle size={64} className="text-gray-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 text-base truncate">
                  {userInfo.nomComplet || 'Utilisateur'}
                </div>
                {userInfo.email && (
                  <div className="text-sm text-gray-600 truncate">
                    {userInfo.email}
                  </div>
                )}
                {userInfo.role && (
                  <div className="mt-2">
                    <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 capitalize">
                      {userInfo.role === 'etudiant' ? 'Étudiant' :
                       userInfo.role === 'scolarite' ? 'Scolarité' : userInfo.role}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1">
              {userInfo.role === 'scolarite' && (
                <Link
                  className="flex items-center px-3 py-2 hover:bg-gray-50 rounded transition-colors text-gray-700 hover:text-gray-900 text-sm"
                  href="/scolarite"
                  onClick={() => setOpen(false)}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Tableau de bord
                </Link>
              )}

              {userInfo.role === 'etudiant' && (
                <Link
                  className="flex items-center px-3 py-2 hover:bg-gray-50 rounded transition-colors text-gray-700 hover:text-gray-900 text-sm"
                  href="/mes-demandes"
                  onClick={() => setOpen(false)}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Mes demandes
                </Link>
              )}

              <Link
                className="flex items-center px-3 py-2 hover:bg-gray-50 rounded transition-colors text-gray-700 hover:text-gray-900 text-sm"
                href="/profil"
                onClick={() => setOpen(false)}
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Mon profil
              </Link>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100">
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-3 py-2 text-left hover:bg-red-50 rounded text-red-600 transition-colors font-medium text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Déconnexion
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}