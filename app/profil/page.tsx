// app/profil/page.jsx

'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function ProfilPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  // États
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Données du formulaire
  const [formData, setFormData] = useState({
    nom: '',
    prenoms: '',
    email: '',
    contact: '',
    immatricule: ''
  });

  // Photo de profil
  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // États pour la modal de changement de mot de passe
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // ============================================
  // FONCTION POUR OBTENIR LE TOKEN (JWT OU TOKEN)
  // ============================================
  const getAuthToken = () => {
    // Essayer d'abord le JWT (Bearer)
    const accessToken = localStorage.getItem('access_token');
    if (accessToken) {
      return `Bearer ${accessToken}`;
    }
    
    // Sinon, essayer le Token classique
    const token = localStorage.getItem('token');
    if (token) {
      return `Token ${token}`;
    }
    
    return null;
  };

  // Charger les données du profil
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const authToken = getAuthToken();
      
      if (!authToken) {
        console.log('❌ Aucun token trouvé, redirection vers login');
        router.push('/login');
        return;
      }

      console.log('🔍 Chargement du profil avec token:', authToken.substring(0, 20) + '...');

      // Récupérer le profil complet
      const profileResponse = await fetch(`${API_URL}/api/profile/`, {
        headers: {
          'Authorization': authToken
        }
      });

      if (!profileResponse.ok) {
        if (profileResponse.status === 401) {
          console.log('❌ Token invalide, redirection vers login');
          localStorage.clear();
          router.push('/login');
          return;
        }
        throw new Error('Erreur lors du chargement du profil');
      }

      const profileData = await profileResponse.json();
      const userData = profileData.user;

      console.log('✅ Profil chargé:', userData);

      setUser(userData);
      setPhotoUrl(userData.photo_url);

      // Si c'est un étudiant, récupérer les infos supplémentaires
      if (userData.role === 'etudiant') {
        const etudiantResponse = await fetch(`${API_URL}/api/etudiant/me/`, {
          headers: {
            'Authorization': authToken
          }
        });

        if (etudiantResponse.ok) {
          const etudiantData = await etudiantResponse.json();
          
          setFormData({
            nom: userData.nom || '',
            prenoms: userData.prenoms || '',
            email: userData.email || '',
            contact: etudiantData.data?.contact || etudiantData.contact || '',
            immatricule: etudiantData.data?.immatricule || etudiantData.immatricule || ''
          });

          console.log('✅ Données étudiant chargées');
        }
      } else {
        // Pour la scolarité
        setFormData({
          nom: userData.nom || '',
          prenoms: userData.prenoms || '',
          email: userData.email || '',
          contact: '',
          immatricule: ''
        });
      }

    } catch (error) {
      console.error('❌ Erreur:', error);
      setError('Impossible de charger le profil');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    setSuccess('');
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
    setPasswordError('');
    setPasswordSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const authToken = getAuthToken();
      
      if (!authToken) {
        router.push('/login');
        return;
      }

      // Mettre à jour le profil utilisateur
      const userUpdateData = new FormData();
      userUpdateData.append('nom', formData.nom);
      userUpdateData.append('prenoms', formData.prenoms);
      userUpdateData.append('email', formData.email);
      userUpdateData.append('immatricule', formData.immatricule);
      userUpdateData.append('contact', formData.contact);
      const userResponse = await fetch(`${API_URL}/api/profile/update/`, {
        method: 'PUT',
        headers: {
          'Authorization': authToken
        },
        body: userUpdateData
      });

      if (!userResponse.ok) {
        const errorData = await userResponse.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour');
      }

      // Si c'est un étudiant, mettre à jour les infos supplémentaires
      if ((user as any)?.role === 'etudiant') {
        const etudiantUpdateData = new FormData();
        etudiantUpdateData.append('contact', formData.contact);
        etudiantUpdateData.append('immatricule', formData.immatricule);

        const etudiantResponse = await fetch(`${API_URL}/api/etudiant/me/`, {
          method: 'PUT',
          headers: {
            'Authorization': authToken
          },
          body: etudiantUpdateData
        });

        if (!etudiantResponse.ok) {
          const errorData = await etudiantResponse.json();
          throw new Error(errorData.error || 'Erreur lors de la mise à jour du profil étudiant');
        }
      }

      setSuccess('✅ Profil mis à jour avec succès !');
      
      // Recharger le profil
      setTimeout(() => {
        loadProfile();
        setSuccess('');
      }, 2000);

    } catch (error:any) {
      console.error('Erreur:', error);
      setError(error.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPassword(true);
    setPasswordError('');
    setPasswordSuccess('');

    try {
      // Validation des mots de passe
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        throw new Error('Les nouveaux mots de passe ne correspondent pas');
      }

      if (passwordData.newPassword.length < 6) {
        throw new Error('Le nouveau mot de passe doit contenir au moins 6 caractères');
      }

      const authToken = getAuthToken();
      
      if (!authToken) {
        router.push('/login');
        return;
      }

      // Appel API pour changer le mot de passe
      const passwordUpdateData = {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
        confirm_password: passwordData.confirmPassword
      };

      console.log('🔐 Changement de mot de passe:', passwordUpdateData);
    const response = await fetch(`${API_URL}/api/profile/password/change/`, {
        method: 'POST',
        headers: {
          'Authorization': authToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(passwordUpdateData)
  });

      const data = await response.json();

      if (response.ok) {
        setPasswordSuccess('✅ Mot de passe changé avec succès !');
        
        // Réinitialiser le formulaire
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });

        // Fermer la modal après 2 secondes
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccess('');
        }, 2000);
      } else {
        throw new Error(data.error || data.message || 'Erreur lors du changement de mot de passe');
      }

    } catch (error) {
     console.error('❌ Erreur changement mot de passe:', error);
  const message = error instanceof Error ? error.message : 'Erreur lors du changement de mot de passe';
  setPasswordError(message);
    }
  };

  const handlePhotoSelect = async (e:any) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    if (!file.type.startsWith('image/')) {
      setError('Veuillez sélectionner une image');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("La taille de l'image ne doit pas dépasser 5 MB");
      return;
    }

    // Prévisualisation
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as any );
    };
    reader.readAsDataURL(file);

    // Upload
    setUploadingPhoto(true);
    setError('');

    try {
      const authToken = getAuthToken();
      
      if (!authToken) {
        router.push('/login');
        return;
      }

      const formData = new FormData();
      formData.append('photo_profil', file);

      const response = await fetch(`${API_URL}/api/profile/photo/`, {
        method: 'POST',
        headers: {
          'Authorization': authToken
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setPhotoUrl(data.user.photo_url);
        setPhotoPreview(null);
        setSuccess('✅ Photo mise à jour avec succès !');

        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || "Erreur lors de l'upload");
      }
    } catch (error) {
      console.error('Erreur upload:', error);
      setError("Erreur lors de l'upload de la photo");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!confirm('Voulez-vous vraiment supprimer votre photo de profil ?')) {
      return;
    }

    setUploadingPhoto(true);
    setError('');

    try {
      const authToken = getAuthToken();
      
      if (!authToken) {
        router.push('/login');
        return;
      }

      const response = await fetch(`${API_URL}/api/profile/photo/delete/`, {
        method: 'DELETE',
        headers: {
          'Authorization': authToken
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setPhotoUrl(null);
        setPhotoPreview(null);
        setSuccess('✅ Photo supprimée avec succès !');

        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur lors de la suppression de la photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-green-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-gray-600 font-medium">Chargement du profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* En-tête */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
            <p className="text-gray-600 mt-2">Gérez vos informations personnelles</p>
          </div>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
          >
            ← Retour
          </button>
        </div>

        {/* Messages généraux */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg animate-shake">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-600 font-medium">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-green-600 font-medium">{success}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Photo et rôle */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
              {/* Photo de profil */}
              <div className="flex flex-col items-center">
                <div className="relative mb-4">
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center border-4 border-white shadow-lg">
                    {photoPreview ? (
                      <img 
                        src={photoPreview} 
                        alt="Prévisualisation" 
                        className="w-full h-full object-cover"
                      />
                    ) : photoUrl ? (
                      <img 
                        src={photoUrl} 
                        alt="Photo de profil" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <svg className="w-16 h-16 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>

                  {/* Bouton modifier photo */}
                  <button
                    onClick={() => (fileInputRef.current as any )?.click()}
                    disabled={uploadingPhoto}
                    className="absolute bottom-0 right-0 bg-green-600 text-white p-2 rounded-full shadow-lg hover:bg-green-700 transition disabled:opacity-50"
                    title="Changer la photo"
                  >
                    {uploadingPhoto ? (
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </div>

                <p className="text-xs text-gray-500 text-center mb-3">
                  JPG, PNG, GIF - Max 5 MB
                </p>

                {photoUrl && !uploadingPhoto && (
                  <button
                    onClick={handleDeletePhoto}
                    className="text-sm text-red-600 hover:text-red-800 hover:underline"
                  >
                    Supprimer la photo
                  </button>
                )}
              </div>

              {/* Informations de rôle */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Rôle</p>
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${
                   (user as any) ?.role  === 'etudiant' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-purple-100 text-purple-800'
                  }`}>
                    {(user as any)?.role === 'etudiant' ? '🎓 Étudiant' : '👔 Scolarité'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Formulaire principal */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Informations personnelles</h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Nom */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom *
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleInputChange}
                    className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                    required
                  />
                </div>

                {/* Prénoms */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prénoms *
                  </label>
                  <input
                    type="text"
                    name="prenoms"
                    value={formData.prenoms}
                    onChange={handleInputChange}
                    className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                    required
                  />
                </div>

                {/* Champs spécifiques aux étudiants */}
                {(user as any )?.role === 'etudiant' && (
                  <>
                    {/* Contact */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact *
                      </label>
                      <input
                        type="tel"
                        name="contact"
                        value={formData.contact}
                        onChange={handleInputChange}
                        className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                        required
                      />
                    </div>

                    {/* Immatricule */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Immatricule *
                      </label>
                      <input
                        type="text"
                        name="immatricule"
                        value={formData.immatricule}
                        onChange={handleInputChange}
                        className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                        required
                      />
                    </div>
                  </>
                )}

                {/* Boutons d'action */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
                  >
                    {saving ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Enregistrement...
                      </span>
                    ) : (
                      '💾 Enregistrer'
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition font-medium"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>

            {/* Section changement de mot de passe */}
            <div className="mt-6 bg-white p-6 rounded-2xl shadow-md border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Sécurité</h3>
              <button
                onClick={() => setShowPasswordModal(true)}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                🔒 Changer le mot de passe
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de changement de mot de passe */}
      {showPasswordModal && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
            onClick={() => setShowPasswordModal(false)}
          />
          
          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md relative">
              {/* En-tête de la modal */}
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">Changer le mot de passe</h3>
                  <button
                    onClick={() => setShowPasswordModal(false)}
                    className="text-gray-400 hover:text-gray-500 transition"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Pour votre sécurité, saisissez votre mot de passe actuel puis votre nouveau mot de passe.
                </p>
              </div>

              {/* Messages d'erreur/succès */}
              {passwordError && (
                <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-red-600 font-medium">{passwordError}</p>
                  </div>
                </div>
              )}

              {passwordSuccess && (
                <div className="mx-6 mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-green-600 font-medium">{passwordSuccess}</p>
                  </div>
                </div>
              )}

              {/* Formulaire de changement de mot de passe */}
              <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                {/* Mot de passe actuel */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mot de passe actuel *
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    required
                    autoComplete="current-password"
                  />
                </div>

                {/* Nouveau mot de passe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nouveau mot de passe *
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    required
                    autoComplete="new-password"
                    minLength={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum 6 caractères
                  </p>
                </div>

                {/* Confirmer le nouveau mot de passe */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirmer le nouveau mot de passe *
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full border-2 border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    required
                    autoComplete="new-password"
                    minLength={6}
                  />
                </div>

                {/* Boutons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
                  >
                    {changingPassword ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Changement en cours...
                      </span>
                    ) : (
                      'Modifer'
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    disabled={changingPassword}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition font-medium disabled:opacity-50"
                  >
                    Annuler
                  </button>
                </div>

                <p className="text-xs text-gray-500 text-center mt-4">
                  Après le changement, vous serez déconnecté et devrez vous reconnecter avec votre nouveau mot de passe.
                </p>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}