// lib/formatters.ts

/**
 * Formate une année en année universitaire
 * @param annee - Année à formater (exemple: "2022", "2023", 2022, 2023, [2020, 2022, 2023])
 * @returns Année universitaire formatée (exemple: "2021-2022", "2019-2020, 2021-2022, 2022-2023")
 * 
 * @example
 * formatAnneeUniversitaire(2022) // "2021-2022"
 * formatAnneeUniversitaire("2023") // "2022-2023"
 * formatAnneeUniversitaire([2020, 2022, 2023]) // "2019-2020, 2021-2022, 2022-2023"
 */
export function formatAnneeUniversitaire(annee: string | number | any[] | undefined | null): string {
  // Vérifier si la valeur est vide, null, undefined, ou juste des espaces
  if (!annee || (typeof annee === 'string' && annee.trim() === '') || 
      (typeof annee === 'string' && annee.trim().toLowerCase() === 'null')) {
    return 'Non spécifiée';
  }
  
  try {
    // Si c'est un tableau, formater chaque année
    if (Array.isArray(annee)) {
      if (annee.length === 0) {
        return 'Non spécifiée';
      }
      
      // Formater chaque année du tableau
      const anneesFormatees = annee
        .filter(a => a && !isNaN(Number(a))) // Filtrer les valeurs valides
        .map(a => {
          const anneeNum = Number(a);
          if (anneeNum < 1980 || anneeNum > 2100) {
            return null;
          }
          const anneeDebut = anneeNum - 1;
          return `${anneeDebut}-${anneeNum}`;
        })
        .filter(a => a !== null); // Retirer les nulls
      
      // Si aucune année valide
      if (anneesFormatees.length === 0) {
        return 'Non spécifiée';
      }
      
      // Retourner toutes les années séparées par des virgules
      return anneesFormatees.join(', ');
    }
    
    const anneeStr = String(annee).trim();
    
    // Vérifier si c'est déjà "N/A" ou similaire
    if (anneeStr.toLowerCase() === 'n/a' || anneeStr === 'N/A') {
      return 'Non spécifiée';
    }
    
    // Format simple "2022" ou 2022 (4 chiffres)
    // Dans ce cas, on applique la règle : année donnée = année de FIN
    const anneeNum = typeof annee === 'string' ? parseInt(annee, 10) : Number(annee);
    
    // Vérifier que c'est un nombre valide
    if (isNaN(anneeNum) || anneeNum < 1980 || anneeNum > 2100) {
      return 'Non spécifiée';
    }
    
    // Calculer l'année de début (année précédente)
    const anneeDebut = anneeNum - 1;
    
    // Retourner au format "YYYY-YYYY"
    return `${anneeDebut}-${anneeNum}`;
  } catch (error) {
    console.error('Erreur lors du formatage de l\'année universitaire:', error);
    return 'Non spécifiée';
  }
}

/**
 * Extrait l'année d'une chaîne déjà formatée ou d'une date
 * @param anneeString - Chaîne contenant l'année (exemple: "2021-2022", "2022", "01/09/2022", [2020, 2022])
 * @returns Année universitaire formatée
 * 
 * @example
 * extraireEtFormaterAnnee("2022") // "2021-2022"
 * extraireEtFormaterAnnee("2021-2022") // "2021-2022" (déjà formatée)
 * extraireEtFormaterAnnee("01/09/2022") // "2021-2022" (depuis date)
 * extraireEtFormaterAnnee([2020]) // "2019-2020"
 * extraireEtFormaterAnnee([2020, 2022, 2023]) // "2019-2020, 2021-2022, 2022-2023"
 */
export function extraireEtFormaterAnnee(anneeString: string | any[] | undefined | null): string {
  if (!anneeString) return 'N/A';
  
  // Si c'est un tableau, formater toutes les années
  if (Array.isArray(anneeString)) {
    return formatAnneeUniversitaire(anneeString);
  }
  
  const anneeStr = String(anneeString).trim();
  
  // CAS 1 : Déjà formatée avec tiret (contient un tiret entre deux années)
  if (anneeStr.match(/^\d{4}-\d{4}$/)) {
    return anneeStr;
  }
  
  // CAS 2 : Date complète (format ISO ou slash)
  if (anneeStr.includes('/') || anneeStr.match(/^\d{4}-\d{2}-\d{2}/)) {
    try {
      const date = new Date(anneeStr);
      const annee = date.getFullYear();
      return formatAnneeUniversitaire(annee);
    } catch {
      return 'N/A';
    }
  }
  
  // CAS 3 : Juste un nombre (année seule comme "2022")
  // Vérifier que c'est bien une année de 4 chiffres
  if (anneeStr.match(/^\d{4}$/)) {
    return formatAnneeUniversitaire(anneeStr);
  }
  
  return 'N/A';
}

/**
 * Formate une date de naissance
 * @param dateString - Date à formater
 * @returns Date formatée en français (exemple: "15/03/2000")
 */
export function formatDateNaissance(dateString: string | undefined | null): string {
  if (!dateString) return 'Non spécifiée';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString; // Retourner la chaîne originale si invalide
    }
    return date.toLocaleDateString('fr-FR');
  } catch {
    return dateString;
  }
}

/**
 * Formate une date avec heure
 * @param dateString - Date à formater
 * @returns Date et heure formatées (exemple: "15/03/2024 14:30")
 */
export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }
    
    const dateFormatted = date.toLocaleDateString('fr-FR');
    const timeFormatted = date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    return `${dateFormatted} ${timeFormatted}`;
  } catch {
    return 'N/A';
  }
}

/**
 * Formate un montant en Ariary
 * @param montant - Montant à formater
 * @returns Montant formaté avec séparateurs (exemple: "2 000 Ar")
 */
export function formatMontant(montant: number | undefined | null): string {
  if (montant === undefined || montant === null) return '0 Ar';
  
  return `${montant.toLocaleString('fr-FR')} Ar`;
}

/**
 * Calcule le prix total selon le type de document
 * @param type - Type de document
 * @param quantite - Quantité commandée
 * @returns Prix total
 */
export function calculerPrixTotal(type: string, quantite: number = 1): number {
  const prixUnitaire = (type === 'releve' || type === 'certificat') ? 2000 : 3000;
  return prixUnitaire * quantite;
}

/**
 * Obtient le prix unitaire formaté selon le type
 * @param type - Type de document
 * @returns Prix unitaire formaté (exemple: "2 000")
 */
export function getPrixUnitaireFormate(type: string): string {
  const is2000 = type === 'releve' || type === 'certificat';
  return is2000 ? '2 000' : '3 000';
}

/**
 * Obtient le badge de statut avec classes CSS
 * @param statut - Statut de la demande
 * @returns Objet avec label et classes CSS
 */
export function getStatutBadge(statut: string): { label: string; classe: string } {
  const badges: Record<string, { label: string; classe: string }> = {
    'en_attente': {
      label: 'En attente',
      classe: 'bg-yellow-100 text-yellow-800 border border-yellow-200'
    },
    'en_cours': {
      label: 'En cours',
      classe: 'bg-blue-100 text-blue-800 border border-blue-200'
    },
    'pret': {
      label: 'Prêt',
      classe: 'bg-green-100 text-green-800 border border-green-200'
    },
    'retire': {
      label: 'Retiré',
      classe: 'bg-purple-100 text-purple-800 border border-purple-200'
    },
    'rejete': {
      label: 'Rejeté',
      classe: 'bg-red-100 text-red-800 border border-red-200'
    }
  };
  
  return badges[statut] || {
    label: statut,
    classe: 'bg-gray-100 text-gray-800 border border-gray-200'
  };
}