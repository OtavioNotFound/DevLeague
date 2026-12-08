import { createClient } from '@supabase/supabase-js';
let client;
export function getAuthClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  if (key.startsWith('sb_secret_'))
    throw new Error('Configure somente a chave pública do Supabase.');
  if (key.startsWith('eyJ')) {
    try {
      if (JSON.parse(atob(key.split('.')[1])).role === 'service_role')
        throw new Error('Chave privada recusada.');
    } catch {
      throw new Error('Use uma chave pública publishable válida.');
    }
  }
  client ??= createClient(url, key, {
    auth: {
      storage: window.sessionStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  });
  return client;
}
