'use client';
import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import PersonalInfoCard from "./PersonalInfoCard";
import LevelSelectionCard from "./LevelSelectionCard";
import SummaryCard from "./SummaryCard";
import {
  NIVEAUX,
  PRIX_PAR_RELEVE,
  initialiserFormulaire,
  calculerTotalReleves,
  calculerPrixTotal,
  validerFormulaire,
  afficherErreurValidation,
  getCurrentYear,
  type FormData
} from "@/lib/relevesController";

export default function RelevesPage({
  onAdd,
}: {
  onAdd: (item: {
    type: 'releve';
    niveaux: {
      niveau: string;
      anneeStart: string;
      anneeEnd: string;
      nombre: number;
    }[];
    total: number;
  }) => void;
}) {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) router.push('/login');
      else setIsReady(true);
    }
  }, [authLoading, user, router]);

  const [formData, setFormData] = useState<FormData>(initialiserFormulaire());
  const [error, setError] = useState<string | null>(null);

  const handleChange = (level: string, field: keyof FormData[string], value: string | boolean) => {
    setFormData({
      ...formData,
      [level]: { ...formData[level], [field]: value }
    });
    setError(null);
  };

  const totalReleves = useMemo(() => calculerTotalReleves(formData), [formData]);
  const totalPrix = calculerPrixTotal(totalReleves);
  const currentYear = getCurrentYear();

  const handleSubmit = () => {
    const validation = validerFormulaire(formData);
    if (!validation.valide) {
      afficherErreurValidation(validation.erreur!);
      return;
    }

    const item = {
      type: 'releve' as const,
      niveaux: Object.entries(formData)
        .filter(([_, d]) => d.selected)
        .map(([niveau, d]) => ({
          niveau,
          anneeStart: d.anneeStart,
          anneeEnd: d.anneeEnd,
          nombre: parseInt(d.nombre),
        })),
      total: totalPrix,
    };

    onAdd(item); // 🔥 envoie vers HomePage
  };

  const reinitialiserFormulaire = () => {
    setFormData(initialiserFormulaire());
    setError(null);
  };

  if (!isReady) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-6xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Demande de relevé des notes
          </h1>
          <p className="text-gray-600">
            Remplissez le formulaire ci-dessous pour faire votre demande
          </p>
        </div>

        <ErrorMessage
          error={error}
          onClose={() => setError(null)}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          <PersonalInfoCard profile={profile} />

          <LevelSelectionCard
            niveaux={NIVEAUX}
            formData={formData}
            currentYear={currentYear}
            onLevelChange={handleChange}
          />

          <SummaryCard
            totalPrix={totalPrix}
            totalReleves={totalReleves}
            prixParReleve={PRIX_PAR_RELEVE}
            loading={false}
            user={user}
            onReset={reinitialiserFormulaire}
            onSubmit={handleSubmit}
            submitLabel="Ajouter"
          />

        </div>
      </div>
    </div>
  );
}
