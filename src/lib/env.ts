export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
export const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const ENABLE_OAUTH = import.meta.env.VITE_ENABLE_OAUTH === 'true';

/**
 * Strictly dev-only mock mode. Tree-shaken & unreachable in production builds
 * (`npm run build`) because `import.meta.env.DEV` is statically false.
 */
export const isDevMockEnabled =
  import.meta.env.DEV === true && import.meta.env.VITE_DEV_MOCK === 'true';

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('YOUR_PROJECT_REF') &&
  !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

export const isBackendConfigured = isDevMockEnabled || isSupabaseConfigured;
