// app/forgotpassword/verify-code/page.tsx

'use client';

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyResetCode } from "@/lib/passwordResetService";

function VerifyCodeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!email) {
      router.push('/forgotpassword');
    }
  }, [email, router]);

  const handleSubmit = async () => {
    if (code.length !== 6) {
      setError('Le code doit contenir 6 caractères');
      return;
    }

    setLoading(true);
    setError('');

    const result = await verifyResetCode(email, code);

    setLoading(false);

    if (result.success) {
      // Redirection vers la page de réinitialisation
      router.push(`/forgotpassword/reset-password?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`);
    } else {
      setError(result.error || 'Code invalide ou expiré');
    }
  };

  const handleCodeChange = (value: string) => {
    const cleanedValue = value.toLowerCase().trim().slice(0, 6);
    setCode(cleanedValue);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 shadow-md rounded-2xl border border-gray-200">
        <div className="text-center mb-6">
          <div className="inline-block p-3 bg-green-100 rounded-full mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2">Vérification du code</h2>
          <p className="text-gray-600 text-sm">
            Code envoyé à <span className="font-medium">{email}</span>
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Code de vérification
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-center text-xl font-mono uppercase tracking-widest"
              placeholder="••••••"
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              disabled={loading}
              maxLength={6}
              autoComplete="off"
              autoFocus
              required
            />
            <p className="text-xs text-gray-500 mt-1 text-center">
              {code.length}/6 caractères
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={code.length !== 6 || loading}
            className="bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Vérification...
              </span>
            ) : (
              'Vérifier le code'
            )}
          </button>
        </div>

        <div className="mt-6 text-center text-sm space-y-2">
          <p className="text-gray-600">
            Code non reçu ?{' '}
            <Link 
              href={`/forgotpassword?email=${encodeURIComponent(email)}`}
              className="text-green-600 hover:underline font-medium"
            >
              Renvoyer
            </Link>
          </p>
          <Link href="/login" className="block text-gray-600 hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyCodePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Chargement...</p>
      </div>
    }>
      <VerifyCodeContent />
    </Suspense>
  );
}