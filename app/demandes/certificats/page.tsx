'use client';
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import LoadingSpinner from "./LoadingSpinner";
import PersonalInfoForm from "./PersonalInfoForm";
import CertificatPanel from "./CertificatPanel";
import SubmitPanel from "./SubmitPanel";
import {
  validateCertificatForm,
  getFullName,
  checkAuthentication,
  afficherErreurValidation,
} from "@/utils/certificatUtils";

interface Profile {
  nom?: string;
  prenoms?: string;
  nom_complet?: string;
  immatricule?: string;
  date_naissance?: string;
  lieu_naissance?: string;
}

// ─── Type item panier ───────────────────────────────────────────
export interface CertificatPanierItem {
  typeAttestation: string;
  nomPere: string;
  nomMere: string;
  dateNaissance?: string;
  lieuNaissance?: string;
  quantite: number;
  total: number;
}

const PRIX_CERTIFICAT = 3000;

export default function CertificatPage({
  onAdd,
}: {
  onAdd: (item: CertificatPanierItem) => void;
}) {
  const { user, profile, loading: authLoading } = useAuth() as {
    user: any;
    profile: Profile | null;
    loading: boolean;
  };

  const router = useRouter();

  const [isReady, setIsReady] = useState(false);
  const [quantite, setQuantite] = useState(1);
  const [nomPere, setNomPere] = useState("");
  const [nomMere, setNomMere] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [lieuNaissance, setLieuNaissance] = useState("");

  useEffect(() => {
    if (!authLoading) {
      if (!checkAuthentication(user)) {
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
        if (profile?.lieu_naissance) setLieuNaissance(profile.lieu_naissance);
        setIsReady(true);
      }
    }
  }, [authLoading, user, router, profile]);

  const handleSubmit = () => {
    const validation = validateCertificatForm(nomPere, nomMere, quantite);
    if (!validation.isValid) {
      afficherErreurValidation(validation.error || "Veuillez corriger les erreurs");
      return;
    }

    // Formater la date pour l'API (DD/MM/YYYY → YYYY-MM-DD)
    let dateFormatee: string | undefined;
    if (dateNaissance.trim()) {
      const parts = dateNaissance.split('/');
      dateFormatee = parts.length === 3
        ? `${parts[2]}-${parts[1]}-${parts[0]}`
        : dateNaissance;
    }

    // ✅ Ajouter au panier — plus d'appel API ici
    onAdd({
      typeAttestation: 'certificat_scolarite',
      nomPere: nomPere.trim(),
      nomMere: nomMere.trim(),
      dateNaissance: dateFormatee,
      lieuNaissance: lieuNaissance.trim() || undefined,
      quantite,
      total: quantite * PRIX_CERTIFICAT,
    });

    // Reset formulaire
    setNomPere("");
    setNomMere("");
    setQuantite(1);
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
  const isSubmitDisabled = !user || !nomPere || !nomMere || !profile;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Demande de certificat de scolarité
          </h1>
          <p className="text-gray-600">
            Remplissez le formulaire puis cliquez sur Ajouter au panier
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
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

        <div className="mt-10">
          <SubmitPanel
            loading={false}
            disabled={isSubmitDisabled}
            onSubmit={handleSubmit}
            submitLabel="🛒 Ajouter au panier"
          />
        </div>
      </div>
    </div>
  );
}