'use client';

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import RelevesContent from "@/app/demandes/releves/page";
import AttestationsContent from "@/app/demandes/attestations/page";
import CertificatsContent from "@/app/demandes/certificats/page";
import {
  envoyerDemandeAPI,
  traiterReponseAPI,
  gererErreurAPI,
  getToken,
} from "@/lib/relevesController";
import { attestationAPI } from "@/lib/attestationController";
import { certificatAPI } from "@/lib/certificatController";
import { TYPES_ATTESTATION } from "@/utils/attestationUtils";

type View = 'releve' | 'attestation' | 'certificat' | null;
type LieuRecuperation = 'fianarantsoa' | 'toliara' | null;

// ─── Types panier ────────────────────────────────────────────────
interface ReleveItem {
  type: 'releve';
  niveaux: {
    niveau: string;
    anneeStart: string;
    anneeEnd: string;
    nombre: number;
  }[];
  total: number;
}

interface AttestationItem {
  type: 'attestation';
  typeAttestation: string;
  anneeScolaire?: string;
  quantite: number;
  total: number;
}

interface CertificatItem {
  type: 'certificat';
  typeAttestation: string;
  nomPere: string;
  nomMere: string;
  dateNaissance?: string;
  lieuNaissance?: string;
  quantite: number;
  total: number;
}

type PanierItem = ReleveItem | AttestationItem | CertificatItem;

// ─── Helper label ────────────────────────────────────────────────
function labelTypeAttestation(typeId: string): string {
  return TYPES_ATTESTATION.find(t => t.id === typeId)?.label || typeId;
}

// ════════════════════════════════════════════════════════════════
export default function HomePage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [activeView, setActiveView] = useState<View>(null);
  const [panier, setPanier] = useState<PanierItem[]>([]);
  const [sending, setSending] = useState(false);
  const [lieuRecuperation, setLieuRecuperation] = useState<LieuRecuperation>(null);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user, router]);

  if (loading || !user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--eni-bg)] text-gray-600">
        Chargement...
      </div>
    );
  }

  if (profile.role === 'scolarite') {
    router.push('/scolarite');
    return null;
  }

  // ─── Handlers ajout ─────────────────────────────────────────
  const handleAddReleve = (item: ReleveItem) => {
    setPanier(prev => [...prev, item]);
    setActiveView(null);
  };

  const handleAddAttestation = (item: Omit<AttestationItem, 'type'>) => {
    setPanier(prev => [...prev, { ...item, type: 'attestation' }]);
    setActiveView(null);
  };

  const handleAddCertificat = (item: Omit<CertificatItem, 'type'>) => {
    setPanier(prev => [...prev, { ...item, type: 'certificat' }]);
    setActiveView(null);
  };

  const handleRemove = (index: number) => {
    setPanier(prev => prev.filter((_, i) => i !== index));
  };

  const handleViderPanier = () => {
    setPanier([]);
    setLieuRecuperation(null);
  };

  // ─── Envoi groupé ───────────────────────────────────────────
  const handleSendAll = async () => {
    if (panier.length === 0) return;

    if (!lieuRecuperation) {
      gererErreurAPI(new Error("Veuillez choisir un lieu de récupération"));
      return;
    }

    setSending(true);
    try {
      for (const item of panier) {

        if (item.type === 'releve') {
          const token = getToken();
          if (!token) throw new Error("Session expirée");

          const demandes = item.niveaux.map(n => ({
            niveau: n.niveau,
            quantite: n.nombre,
          }));
          const annees = [...new Set(
            item.niveaux.flatMap(n => [parseInt(n.anneeStart), parseInt(n.anneeEnd)])
          )];

          const data = await envoyerDemandeAPI(
            { demandes, annee_universitaire: annees, lieu_recuperation: lieuRecuperation },
            token
          );
          traiterReponseAPI(data, router);

        } else if (item.type === 'attestation') {
          await attestationAPI.create({
            type_attestation: item.typeAttestation,
            annee_scolaire: item.anneeScolaire,
            quantite: item.quantite,
            lieu_recuperation: lieuRecuperation,
          });

        } else if (item.type === 'certificat') {
          await certificatAPI.create({
            nom_pere: item.nomPere,
            nom_mere: item.nomMere,
            date_naissance: item.dateNaissance,
            lieu_naissance: item.lieuNaissance,
            quantite: item.quantite,
            lieu_recuperation: lieuRecuperation,
          });
        }
      }

      setPanier([]);
      setLieuRecuperation(null);
      router.push('/mes-demandes');

    } catch (err: any) {
      gererErreurAPI(err);
    } finally {
      setSending(false);
    }
  };

  const grandTotal = panier.reduce((sum, item) => sum + item.total, 0);

  // ════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-[var(--eni-bg)] p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── HEADER ── */}
        <div className="bg-white rounded-2xl border border-[var(--eni-border)] shadow-sm p-8 flex items-center gap-6">
          <div className="w-14 h-14 bg-[var(--eni-green-light)] rounded-xl flex items-center justify-center text-2xl">
            🎓
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--eni-green-dark)]">
              Bienvenue, {profile.nom_complet}
            </h1>
            <p className="text-gray-600">
              N° d'inscription : {profile.numero_inscription}
            </p>
          </div>

          {/* Badge panier */}
          {panier.length > 0 && (
            <div className="ml-auto flex items-center gap-2 bg-[var(--eni-green-light)] text-[var(--eni-green-dark)] px-4 py-2 rounded-xl font-semibold text-sm">
              🛒 {panier.length} demande{panier.length > 1 ? 's' : ''} — {grandTotal.toLocaleString()} Ar
            </div>
          )}
        </div>

        {/* ── VUE PRINCIPALE ── */}
        {activeView === null && (
          <>
            {/* Cartes services */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ServiceCard
                title="Relevé de notes"
                description="Demande par niveau"
                icon="📄"
                onClick={() => setActiveView('releve')}
              />
              <ServiceCard
                title="Attestation"
                description="Attestation de réussite, inscription..."
                icon="📑"
                onClick={() => setActiveView('attestation')}
              />
              <ServiceCard
                title="Certificat"
                description="Certificat de scolarité"
                icon="🎓"
                onClick={() => setActiveView('certificat')}
              />
            </div>

            {/* ── PANIER ── */}
            {panier.length > 0 && (
              <div className="bg-white rounded-2xl border border-[var(--eni-border)] shadow-sm p-6">
                <h2 className="text-lg font-semibold text-[var(--eni-green-dark)] mb-4">
                  📋 Demandes ajoutées
                </h2>

                <div className="space-y-3">
                  {panier.map((item, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 rounded-xl p-4 bg-gray-50 flex justify-between items-start gap-4"
                    >
                      <div className="flex-1">

                        {item.type === 'releve' && (
                          <>
                            <p className="font-semibold mb-1">📄 Relevé de notes</p>
                            {item.niveaux.map((n, i) => (
                              <p key={i} className="text-sm text-gray-600">
                                • {n.niveau} ({n.anneeStart}-{n.anneeEnd}) — {n.nombre} ex.
                              </p>
                            ))}
                          </>
                        )}

                        {item.type === 'attestation' && (
                          <>
                            <p className="font-semibold mb-1">
                              📑 {labelTypeAttestation(item.typeAttestation)}
                            </p>
                            {item.anneeScolaire && (
                              <p className="text-sm text-gray-600">
                                • Année : {item.anneeScolaire}
                              </p>
                            )}
                            <p className="text-sm text-gray-600">
                              • Quantité : {item.quantite} ex.
                            </p>
                          </>
                        )}

                        {item.type === 'certificat' && (
                          <>
                            <p className="font-semibold mb-1">🎓 Certificat de scolarité</p>
                            <p className="text-sm text-gray-600">• Père : {item.nomPere}</p>
                            <p className="text-sm text-gray-600">• Mère : {item.nomMere}</p>
                            <p className="text-sm text-gray-600">• Quantité : {item.quantite} ex.</p>
                          </>
                        )}

                        <p className="mt-2 font-semibold text-[var(--eni-green-dark)]">
                          {item.total.toLocaleString()} Ar
                        </p>
                      </div>

                      <button
                        onClick={() => handleRemove(index)}
                        className="text-sm text-red-500 hover:text-red-700 hover:underline whitespace-nowrap"
                      >
                        🗑️ Supprimer
                      </button>
                    </div>
                  ))}
                </div>

                {/* ── LIEU DE RÉCUPÉRATION ── */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    📍 Lieu de récupération
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setLieuRecuperation('fianarantsoa')}
                      className={`flex-1 py-3 rounded-xl border-2 font-medium transition text-sm ${
                        lieuRecuperation === 'fianarantsoa'
                          ? 'border-[var(--eni-green)] bg-[var(--eni-green-light)] text-[var(--eni-green-dark)]'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-[var(--eni-green)]'
                      }`}
                    >
                      🏫 Fianarantsoa
                    </button>
                    <button
                      onClick={() => setLieuRecuperation('toliara')}
                      className={`flex-1 py-3 rounded-xl border-2 font-medium transition text-sm ${
                        lieuRecuperation === 'toliara'
                          ? 'border-[var(--eni-green)] bg-[var(--eni-green-light)] text-[var(--eni-green-dark)]'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-[var(--eni-green)]'
                      }`}
                    >
                      🏫 Toliara
                    </button>
                  </div>
                  {!lieuRecuperation && (
                    <p className="text-xs text-red-400 mt-2">
                      * Veuillez choisir un lieu de récupération avant d'envoyer
                    </p>
                  )}
                </div>

                {/* ── TOTAL + ACTIONS ── */}
                <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-lg font-bold text-[var(--eni-green-dark)]">
                    Total : {grandTotal.toLocaleString()} Ar
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={handleViderPanier}
                      className="px-4 py-2 rounded-xl border border-red-300 text-red-500 hover:bg-red-50 transition text-sm"
                    >
                      🗑️ Vider le panier
                    </button>
                    <button
                      onClick={handleSendAll}
                      disabled={sending || !lieuRecuperation}
                      className="px-6 py-2 rounded-xl bg-[var(--eni-green)] text-white hover:bg-[var(--eni-green-dark)] transition disabled:opacity-50 font-medium"
                    >
                      {sending ? "⏳ Envoi en cours..." : "📤 Envoyer tout"}
                    </button>
                  </div>
                </div>

              </div>
            )}
          </>
        )}

        {/* ── MODALS ── */}
        {activeView !== null && (
          <ModalENI onClose={() => setActiveView(null)}>
            {activeView === 'releve' && (
              <RelevesContent onAdd={handleAddReleve} />
            )}
            {activeView === 'attestation' && (
              <AttestationsContent onAdd={handleAddAttestation} />
            )}
            {activeView === 'certificat' && (
              <CertificatsContent onAdd={handleAddCertificat} />
            )}
          </ModalENI>
        )}

      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// COMPOSANTS LOCAUX
// ════════════════════════════════════════════════════════════════

function ServiceCard({
  title,
  description,
  icon,
  onClick,
}: {
  title: string;
  description: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-2xl border border-[var(--eni-border)] shadow-sm p-6 text-left hover:shadow-md hover:border-[var(--eni-green)] transition group"
    >
      <div className="w-12 h-12 bg-[var(--eni-green-light)] rounded-lg flex items-center justify-center mb-4 text-xl group-hover:bg-[var(--eni-green)] group-hover:text-white transition">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-[var(--eni-green-dark)] mb-1">
        {title}
      </h3>
      <p className="text-gray-600 text-sm">
        {description}
      </p>
    </button>
  );
}

function ModalENI({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-[95%] max-w-6xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl border border-[var(--eni-border)] p-8 relative animate-scaleIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}