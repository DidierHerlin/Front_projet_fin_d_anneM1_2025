const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetVerify {
  email: string;
  code: string;
}

export interface PasswordResetConfirm {
  email: string;
  code: string;
  new_password: string;
  confirm_password: string;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

/**
 * Demande d'envoi du code de réinitialisation
 */
export async function requestPasswordReset(email: string): Promise<ApiResponse> {
  try {
    const response = await fetch(`${API_URL}/api/request-reset/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error);
    return {
      success: false,
      error: 'Erreur de connexion au serveur. Veuillez réessayer.',
    };
  }
}

/**
 * Vérification du code
 */
export async function verifyResetCode(email: string, code: string): Promise<ApiResponse> {
  try {
    const response = await fetch(`http://127.0.0.1:8000/api/verify-code/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, code }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erreur lors de la vérification du code:', error);
    return {
      success: false,
      error: 'Erreur de connexion au serveur. Veuillez réessayer.',
    };
  }
}

/**
 * Réinitialisation du mot de passe
 */
export async function resetPasswordConfirm(
  email: string,
  code: string,
  newPassword: string,
  confirmPassword: string
): Promise<ApiResponse> {
  try {
    const response = await fetch(`http://127.0.0.1:8000/api/reset-password/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        code,
        new_password: newPassword,
        confirm_password: confirmPassword,
      }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erreur lors de la réinitialisation:', error);
    return {
      success: false,
      error: 'Erreur de connexion au serveur. Veuillez réessayer.',
    };
  }
}