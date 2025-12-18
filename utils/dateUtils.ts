// utils/dateUtils.ts ou à la fin de relevesController.ts

/**
 * Convertit une année de début stockée en base (ex: 2022)
 * en format d'affichage académique "2021-2022"
 *
 * Exemples :
 * 2022 → "2021-2022"
 * 2023 → "2022-2023"
 * 2025 → "2024-2025"
 */
export const formaterAnneeAcademique = (anneeDebut: number | string): string => {
  const annee = Number(anneeDebut);
  
  if (isNaN(annee) || annee < 2000 || annee > 2100) {
    return "Année invalide";
  }

  return `${annee - 1}-${annee}`;
};

/**
 * Version inverse : à partir de "2021-2022" → retourne 2022 (année de début)
 * Utile si tu veux pré-remplir un formulaire existant
 */
export const extraireAnneeDebutDepuisFormat = (anneeStr: string): number | null => {
  const match = anneeStr.match(/^(\d{4})-(\d{4})$/);
  if (!match) return null;

  const debut = Number(match[1]);
  const fin = Number(match[2]);

  if (fin === debut + 1 && debut >= 2000 && debut <= 2099) {
    return fin; // on retourne l'année de fin stockée en DB
  }

  return null;
};

/**
 * Formate une liste d'années stockées en DB [2022, 2023, 2025]
 * en liste affichable : "2021-2022, 2022-2023, 2024-2025"
 */
export const formaterListeAnneesAcademiques = (annees: number[] | string[]): string => {
  if (!annees || annees.length === 0) return "-";

  const anneesFormatees = annees
    .map(annee => Number(annee))
    .filter(a => !isNaN(a) && a >= 2000 && a <= 2100)
    .sort((a, b) => a - b)
    .map(annee => formaterAnneeAcademique(annee));

  // Supprimer les doublons si jamais
  const uniques = [...new Set(anneesFormatees)];

  if (uniques.length === 0) return "-";
  if (uniques.length <= 3) return uniques.join(", ");
  
  return `${uniques.slice(0, 3).join(", ")}... (+${uniques.length - 3})`;
};