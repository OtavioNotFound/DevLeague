import React, { createContext, useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Brand } from './ui.jsx';
import { useAppSession } from './app-session.jsx';
import './app-shell.css';

const NavigationSlot = createContext(null);
export function ContextNavigation({ children }) {
  const slot = useContext(NavigationSlot);
  return slot ? createPortal(children, slot) : children;
}
export function productHref(path, preview) {
  const url = new URL(path, location.origin);
  if (preview) url.searchParams.set('mode', 'preview');
  else url.searchParams.delete('mode');
  return url.pathname + url.search;
}
function NavIcon({ name }) {
  const paths = { home: 'M3 10 12 3l9 7M5 9v12h14V9M10 21v-7h4v7', standard: 'm8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18', catalog: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5', education: 'm2 8 10-5 10 5-10 5zM6 10v7c4 4 8 4 12 0v-7M22 8v9' };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
export function ApplicationShell({ path, navigate, mainRef, children }) {
  const { auth, session, loading } = useAppSession();
  const [slot, setSlot] = useState(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const menu = useRef(null), account = useRef(null);
  const lastEducation = useRef('/education');
  const preview = new URLSearchParams(location.search).get('mode') === 'preview';
  const education = path === '/education';
  const current = path === '/home' ? 'Início' : education ? 'Education' : path === '/dashboard' ? 'Standard' : path === '/practice' ? 'Desafios' : 'Workspace';
  const items = [['/home', 'Início', 'home'], ['/dashboard', 'Standard', 'standard'], ['/practice', 'Desafios', 'catalog'], ['/education', 'Education', 'education']];
  function link(event) {
    if (path === '/education') lastEducation.current = location.pathname + location.search;
    if (navigate(event) !== false) setOpen(false);
  }
  async function signOut() {
    if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
    setSigningOut(true); setError('');
    try {
      const { error } = await auth.auth.signOut({ scope: 'local' });
      if (error) throw error;
      account.current.open = false;
    } catch { setError('Não foi possível sair. Confira a conexão e tente novamente.'); }
    finally { setSigningOut(false); }
  }
  return <NavigationSlot.Provider value={slot}>
    <div className={'application-shell' + (open ? ' application-shell--open' : '')}>
      <aside className="app-sidebar" id="app-navigation" aria-label="Navegação da plataforma" onKeyDown={e => { if(e.key === 'Escape') { setOpen(false); menu.current?.focus(); } }} onClick={e => { if(e.target.closest('a')) setOpen(false); }}>
        <Brand navigate={link} homeHref={productHref('/home', preview)} />
        <p className="app-nav-caption">Seu espaço</p>
        <nav aria-label="Navegação principal">
          {items.map(([href, label, icon]) => <a key={href} href={productHref(href === '/education' ? (education ? location.pathname + location.search : lastEducation.current) : href, preview)} onClick={link} aria-current={(path === href || (href === '/practice' && path.startsWith('/practice/'))) ? 'page' : undefined}><NavIcon name={icon} /><span>{label}</span></a>)}
        </nav>
        <div className="app-context-nav" hidden={!education}>
          <p className="app-nav-caption">Na sua instituição</p>
          <div ref={setSlot} />
        </div>
        <details className="app-future">
          <summary>Outras áreas <span>Em desenvolvimento</span></summary>
          <p>Fora desta apresentação. Explore os registros do piloto.</p>
          {[['/talent','Talent'],['/developers','Platform API'],['/arena','Arena']].map(([href,label]) => <a key={href} href={href} onClick={link}>{label}<span>Experimental</span></a>)}
        </details>
        <div className="app-sidebar-footer"><span className="app-status-dot" /> Piloto acadêmico · 18+<p>Aprender construindo.</p></div>
      </aside>
      <div className="app-body">
        <header className="app-header">
          <button ref={menu} className="button quiet app-menu-toggle" aria-expanded={open} aria-controls="app-navigation" onClick={() => setOpen(!open)}>{open ? 'Fechar menu' : 'Menu'} <span aria-hidden="true">☰</span></button>
          <nav className="app-breadcrumb" aria-label="Localização"><a href={productHref('/home',preview)} onClick={link}>DevLeague</a><span aria-hidden="true">/</span><span aria-current="page">{current}</span></nav>
          <details className="app-account" ref={account} onKeyDown={e => { if(e.key === 'Escape') { account.current.open = false; account.current.querySelector('summary').focus(); } }}>
            <summary aria-label="Minha conta"><span className="app-avatar" aria-hidden="true">{session ? (session.user.email || 'D').slice(0,1).toUpperCase() : 'D'}</span><span>Minha conta</span><span aria-hidden="true">⌄</span></summary>
            <div className="app-account-panel">
              <strong>{preview ? 'Demonstração local' : session ? 'Conta DevLeague' : 'Boas-vindas ao DevLeague'}</strong>
              <p>{loading ? 'Restaurando sessão…' : session ? session.user.email : 'Entre para acessar seus dados em qualquer navegador.'}</p>
              <p className="muted">{preview ? 'Exemplos fictícios. Dados da demonstração separados da sua conta.' : 'Uma conta para prática individual e turmas autorizadas.'}</p>
              <a className="button secondary" href={productHref('/home',!preview)} onClick={link}>{preview ? 'Acessar minha conta' : 'Explorar demonstração'}</a>
              {session && <button className="button quiet" disabled={signingOut} onClick={signOut}>{signingOut ? 'Saindo…' : 'Sair da conta'}</button>}
              {error && <p role="alert">{error}</p>}
            </div>
          </details>
        </header>
        <div className={'app-environment ' + (preview ? 'app-environment--preview' : '')}><span className="app-status-dot" /><strong>{preview ? 'Demonstração' : 'Ambiente conectado'}</strong><span>{preview ? 'Dados fictícios · prática salva neste navegador; Education em memória.' : 'Dados confirmados pelo servidor. Revisão de atividades feita por pessoas.'}</span></div>
        <main id="conteudo" className="app-content" ref={mainRef} tabIndex={-1}>{children}</main>
      </div>
    </div>
  </NavigationSlot.Provider>;
}
