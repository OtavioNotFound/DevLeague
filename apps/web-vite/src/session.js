import { createClient } from '@supabase/supabase-js';
import { authStorage } from './auth-storage.js';
let client;
let temporary = false;
export const sessionPersistenceNotice = () => temporary ? 'Seu navegador permite manter a sessão apenas nesta aba.' : '';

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
  if (client) return client;
  const storageKey = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
  const persistence = authStorage(window, storageKey);
  temporary = persistence.temporary;
  client = createClient(url, key, {
    auth: {
      storage: persistence.storage,
      storageKey,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  });
  return client;
}
