export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email address.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password: string, { isSignup = false } = {}): string | null {
  if (!password) return 'Please enter your password.';
  if (isSignup && password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return null;
}

export function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  barClass: string;
} {
  if (!password) return { score: 0, label: '', barClass: 'bg-slate-200 dark:bg-slate-700' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++;
  const clamped = Math.min(4, Math.max(1, score)) as 1 | 2 | 3 | 4;
  const map: Record<1 | 2 | 3 | 4, { label: string; barClass: string }> = {
    1: { label: 'Weak', barClass: 'bg-rose-500' },
    2: { label: 'Fair', barClass: 'bg-amber-500' },
    3: { label: 'Good', barClass: 'bg-sky-500' },
    4: { label: 'Strong', barClass: 'bg-emerald-500' },
  };
  return { score: clamped, ...map[clamped] };
}

/**
 * Normalizes Supabase Auth & network errors into crisp, user-friendly messages.
 */
export function normalizeAuthError(
  error: unknown,
  context: 'login' | 'signup' | 'reset' | 'profile' = 'login',
): string {
  const raw =
    typeof error === 'string'
      ? error
      : error && typeof error === 'object' && 'message' in error
        ? String((error as { message: unknown }).message)
        : '';

  const lower = raw.toLowerCase();

  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid credentials') ||
    lower.includes('wrong password')
  ) {
    return 'Invalid email or password. Please check your details and try again.';
  }

  if (
    lower.includes('user already registered') ||
    lower.includes('already exists') ||
    lower.includes('user_already_exists') ||
    lower.includes('duplicate')
  ) {
    return 'An account with this email already exists. Try signing in instead.';
  }

  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in, or disable "Confirm email" in Supabase Auth settings.';
  }

  if (lower.includes('password should be at least') || lower.includes('weak password')) {
    return 'Password must be at least 6 characters long.';
  }

  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Please enter a valid email address.';
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }

  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Unable to reach the server. Check your internet connection and try again.';
  }

  if (raw.trim()) return raw;

  if (context === 'signup') return 'Could not create your account. Please try again.';
  if (context === 'reset') return 'Could not send reset link. Please try again.';
  if (context === 'profile') return 'Could not save your profile. Please try again.';
  return 'Could not sign in. Please check your email and password.';
}
