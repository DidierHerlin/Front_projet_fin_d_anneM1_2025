'use client';
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { certificatAPI } from "@/lib/certificatController";
import { useRouter } from "next/navigation";
import LoadingSpinner from "./LoadingSpinner";
import PersonalInfoForm from "./PersonalInfoForm";
import CertificatPanel from "./CertificatPanel";
import SubmitPanel from "./SubmitPanel";
import {
  validateCertificatForm,
  getFullName,
  checkAuthentication,
  checkSession,
  handleApiError,
  afficherErreurValidation,
  afficherSucces,
  afficherErreurAPI,
  afficherErreurAuthentification
} from "@/utils/certificatUtils";

export default function CertificatPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [isReady, setIsReady] = useState(false);
  const [quantite, setQuantite] = useState(1);
  const [nomPere, setNomPere] = useState("");
  const [nomMere, setNomMere] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [lieuNaissance, setLieuNaissance] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading) {

      const isAuthenticated = checkAuthentication(user);
      
      if (!isAuthenticated) {
        router.push('/login');
      } else {
        if (profile?.date_naissance) {
          try {
            const date = new Date(profile.date_naissance);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            setDateNaissance(`${day}/${month}/${year}`);
          } catch (e) {
            console.error("Erreur format date:", e);
          }
        }
        
        if (profile?.lieu_naissance) {
          setLieuNaissance(profile.lieu_naissance);
        }
        
        setIsReady(true);
      }
    }
  }, [authLoading, user, router, profile]);

  const handleSubmit = async () => {
   
    if (!checkSession()) {
      afficherErreurAuthentification(router);
      return;
    }


    const validation = validateCertificatForm(nomPere, nomMere, quantite);
    if (!validation.isValid) {
      afficherErreurValidation(validation.error || "Veuillez corriger les erreurs");
      return;
    }

    setLoading(true);

    try {
      const data: any = {
        nom_pere: nomPere.trim(),
        nom_mere: nomMere.trim(),
        quantite: quantite
      };

      if (dateNaissance.trim()) {
        const parts = dateNaissance.split('/');
        if (parts.length === 3) {
          data.date_naissance = `${parts[2]}-${parts[1]}-${parts[0]}`;
        } else {
          data.date_naissance = dateNaissance;
        }
      }

      if (lieuNaissance.trim()) {
        data.lieu_naissance = lieuNaissance;
      }

      console.log("Envoi de la demande de certificat:", data);
      
      // Appel API
      const result = await certificatAPI.create(data);
      
      if (result.success) {
        afficherSucces({
          numero: result.numero,
          quantite: quantite,
          message: result.message
        }, router);
      } else {
        afficherErreurAPI(result.erreur || "Erreur lors de la création de la demande");
      }
    } catch (error: any) {
      console.error("Erreur lors de la soumission:", error);
      
      const errorMessage = handleApiError(error);
      afficherErreurAPI(errorMessage);
      
      // Vérifier si c'est une erreur d'authentification
      if (error.status === 401 || errorMessage.includes('Token') || errorMessage.includes('Session')) {
        setTimeout(() => {
          afficherErreurAuthentification(router);
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isReady || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const nomComplet = getFullName(profile);
  const immatricule = profile?.immatricule || '';

  const isSubmitDisabled = loading || !user || !nomPere || !nomMere || !profile;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Demande de certificat de scolarité</h1>
          <p className="text-gray-600">Remplissez le formulaire ci-dessous pour faire votre demande</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Formulaire d'informations personnelles */}
          <PersonalInfoForm
            nomComplet={nomComplet}
            immatricule={immatricule}
            nomPere={nomPere}
            setNomPere={setNomPere}
            nomMere={nomMere}
            setNomMere={setNomMere}
            dateNaissance={dateNaissance}
            setDateNaissance={setDateNaissance}
            lieuNaissance={lieuNaissance}
            setLieuNaissance={setLieuNaissance}
            quantite={quantite}
            setQuantite={setQuantite}
          />

          {/* Panneau de certificat */}
          <CertificatPanel
            nomComplet={nomComplet}
            immatricule={immatricule}
            nomPere={nomPere}
            nomMere={nomMere}
            dateNaissance={dateNaissance}
            lieuNaissance={lieuNaissance}
            quantite={quantite}
          />
        </div>

        {/* Panneau de soumission */}
        <div className="mt-10">
          <SubmitPanel
            loading={loading}
            disabled={isSubmitDisabled}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}