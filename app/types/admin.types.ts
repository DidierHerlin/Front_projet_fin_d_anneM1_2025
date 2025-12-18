export type EtudiantInfo = {
  immatricule: string;
  nom_complet: string;
  email: string;
  contact: string;
};

export type DetailsReleve = {
  annee_universitaire?: string;
  niveaux?: string;
  total_exemplaires?: number;
};

export type DetailsCertificat = {
  nom_pere?: string;
  nom_mere?: string;
  date_naissance?: string;
  lieu_naissance?: string;
  quantite?: number;
};

export type DetailsAttestation = {
  type_attestation?: string;
  type_display?: string;
  annee_scolaire?: string;
  quantite?: number;
  prix?: number;
  total_paye?: number;
};

export type StatutDemande = 'en_attente' | 'en_cours' | 'pret' | 'retire' | 'rejete';
export type TypeDemande = 'releve' | 'certificat' | 'attestation';

export type DemandeUnifiee = {
  id: number;
  type_demande: TypeDemande;
  numero: string;
  etudiant: EtudiantInfo;
  details: DetailsReleve | DetailsCertificat | DetailsAttestation;
  statut: StatutDemande;
  statut_display: string;
  date_demande: string;
  date_traitement: string | null;
};

export type StatistiquesAdmin = {
  total: number;
  en_attente: number;
  en_cours: number;
  pret: number;
  retire: number;
  rejete: number;
  par_type: {
    releves: number;
    certificats: number;
    attestations: number;
  };
};