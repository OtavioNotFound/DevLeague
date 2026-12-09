import React, { createContext, useContext, useEffect, useState } from 'react';
import { getAuthClient } from './session.js';

const SessionContext = createContext(null);
export function SessionProvider({ children }) {
  const [auth] = useState(() => {
    try { return getAuthClient(); } catch { return null; }
  });
  const [state, setState] = useState({ session: null, loading: Boolean(auth), error: '' });
  useEffect(() => {
    if (!auth) return;
    let active = true, eventReceived = false;
    const { data } = auth.auth.onAuthStateChange((_event, session) => {
      if (active) {
        eventReceived = true;
        setState({ session, loading: false, error: '' });
      }
    });
    auth.auth.getSession().then(({ data, error }) => {
      if (active && !eventReceived) setState({ session: error ? null : data.session, loading: false, error: error ? 'Não foi possível recuperar a sessão. Entre novamente.' : '' });
    }).catch(() => {
      if (active) setState({ session: null, loading: false, error: 'Não foi possível acessar a sessão. Recarregue a página.' });
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [auth]);
  return <SessionContext.Provider value={{ auth, ...state }}>{children}</SessionContext.Provider>;
}
export function useAppSession() { return useContext(SessionContext); }
