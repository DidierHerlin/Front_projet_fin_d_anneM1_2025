'use client';
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import LoadingSpinner from "./LoadingSpinner";
import PersonalInfoCard from "./PersonalInfoCard";
import TypeSelectionCard from "./TypeSelectionCard";
import QuantityCard from "./QuantityCard";
import SubmitPanel from "./SubmitPanel";
import {
  validateAttestationForm,
  afficherErreurValidation,
  getCurrentAcademicYear,
  TYPES_ATTESTATION,
  calculerTotal,
} from "@/utils/attestationUtils";

export default function AttestationPage({
  onAdd,
}: {
  onAdd: (item: {
    typeAttestation: string;
    anneeScolaire?: string;
    quantite: number;
    total: number;
  }) => void;
}) {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();

  const [isReady, setIsReady] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [anneeDebut, setAnneeDebut] = useState("");
  const [anneeFin, setAnneeFin] = useState("");
  const [anneeScolaireMode, setAnneeScolaireMode] = useState<'manual' | 'select'>('manual');
  const [quantite, setQuantite] = useState(1);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else {
        setIsReady(true);
        const currentYear = getCurrentAcademicYear();
        setAnneeDebut(currentYear.debut);
        setAnneeFin(currentYear.fin);
      }
    }
  }, [authLoading, user, router]);

  const handleSubmit = () => {
    setFieldErrors({});

    if (!selectedType) {
      afficherErreurValidation("Veuillez sélectionner un type d'attestation");
      setFieldErrors({ type_attestation: "Ce champ est requis" });
      return;
    }

    const typeConfig = TYPES_ATTESTATION.find(t => t.id === selectedType);

    let annee_scolaire = "";
    if (typeConfig?.showAnneeScolaire) {
      annee_scolaire = `${anneeDebut}-${anneeFin}`;
    }

    const validation = validateAttestationForm(selectedType, annee_scolaire, quantite);
    if (!validation.isValid) {
      afficherErreurValidation(validation.error || "Veuillez corriger les erreurs ci-dessous");
      setFieldErrors(validation.fieldErrors || {});
      return;
    }

    const total = calculerTotal(quantite); // utilise PRIX_UNITAIRE = 3000 de attestationUtils

    onAdd({
      typeAttestation: selectedType,
      anneeScolaire: annee_scolaire || undefined,
      quantite,
      total,
    });
  };

  const typeConfig = TYPES_ATTESTATION.find(t => t.id === selectedType);
  const isSubmitDisabled =
    !user ||
    !profile ||
    !selectedType ||
    (typeConfig?.requireAnneeScolaire && (!anneeDebut || !anneeFin));

  if (!isReady || authLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-6xl">

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Demande d'Attestation
          </h1>
          <p className="text-gray-600">
            Remplissez le formulaire ci-dessous pour faire votre demande
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          <PersonalInfoCard profile={profile} />

          <TypeSelectionCard
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            anneeDebut={anneeDebut}
            setAnneeDebut={setAnneeDebut}
            anneeFin={anneeFin}
            setAnneeFin={setAnneeFin}
            anneeScolaireMode={anneeScolaireMode}
            setAnneeScolaireMode={setAnneeScolaireMode}
            fieldErrors={fieldErrors}
          />

          <QuantityCard
            quantite={quantite}
            setQuantite={setQuantite}
            fieldErrors={fieldErrors}
          />

          <SubmitPanel
            loading={false}
            disabled={isSubmitDisabled}
            onSubmit={handleSubmit}
            submitLabel="Ajouter au panier"
          />

        </div>
      </div>
    </div>
  );
}