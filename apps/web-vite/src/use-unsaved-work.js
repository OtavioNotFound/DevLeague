import { useEffect } from 'react';

export function useUnsavedWork(dirty, message = 'Há alterações ainda não salvas. Sair e descartar este texto?') {
  useEffect(() => {
    if (!dirty) return;
    const guard = event => { if (!window.confirm(message)) event.preventDefault(); };
    const unload = event => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('devleague-before-navigation', guard);
    window.addEventListener('beforeunload', unload);
    return () => { window.removeEventListener('devleague-before-navigation', guard); window.removeEventListener('beforeunload', unload); };
  }, [dirty, message]);
}
