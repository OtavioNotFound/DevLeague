import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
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
  const paths = { home: 'M3 10 12 3l9 7M5 9v12h14V9M10 21v-7h4v7', standard: 'm8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18', arena: 'm4 3 15 15M3 4l3 6 4-4-6-3m16 0L5 18M3 21l4-4m14 4-4-4', community: 'M3 4h18v13H9l-6 4zM7 9h10M7 13h6', collections: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', drafts: 'M6 3h9l4 4v14H6zM14 3v5h5M10 12h5M10 16h5', catalog: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5', education: 'm2 8 10-5 10 5-10 5zM6 10v7c4 4 8 4 12 0v-7M22 8v9' };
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
  const lastStandard = useRef('/home');
  useEffect(() => { const close = () => setOpen(false); window.addEventListener('devleague-context-navigation',close); return () => window.removeEventListener('devleague-context-navigation',close); }, []);
  const preview = new URLSearchParams(location.search).get('mode') === 'preview';
  const education = path === '/education';
  const standardShell = !education;
  const draftView = ['/home', '/dashboard', '/practice'].includes(path) && new URLSearchParams(location.search).get('draft') === 'with';
  const practice = ['/practice', '/collections', '/dashboard'].includes(path) || path.startsWith('/practice/');
  const current = education ? 'Education' : path === '/home' ? 'Início' : path === '/arena' ? 'Arena' : path === '/community' ? 'Comunidade' : path === '/profile' ? 'Meu perfil' : path === '/collections' ? 'Coleções' : draftView ? 'Meus rascunhos' : path.startsWith('/practice/') ? 'Editor' : 'Biblioteca';
  const items = [['/home', 'Início', 'home'], ['/practice', 'Praticar', 'catalog'], ['/arena', 'Arena', 'arena'], ['/community', 'Comunidade', 'community']];
  const selected = href => href === '/practice' ? practice : path === href;
  function link(event) {
    if (path === '/education') lastEducation.current = location.pathname + location.search;
    else lastStandard.current = location.pathname + location.search;
    const accepted = navigate(event);
    if (accepted !== false) setOpen(false);
    return accepted;
  }
  async function signOut() {
    if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
    setSigningOut(true); setError('');
    try {
      const { error } = await auth.auth.signOut({ scope: 'local' });
      if (error) throw error;
      if (account.current) account.current.open = false;
    } catch { setError('Não foi possível sair. Confira a conexão e tente novamente.'); }
    finally { setSigningOut(false); }
  }
  return <NavigationSlot.Provider value={slot}>
    <div className={'application-shell ' + (education ? 'product-education' : 'product-standard') + (standardShell ? ' standard-shell' : '') + (open ? ' application-shell--open' : '')} onKeyDown={event => { if(event.key === 'Escape' && open && event.target.closest('#app-navigation')) { event.stopPropagation(); setOpen(false); menu.current?.focus(); } }}>
      <aside className="app-sidebar" id="app-navigation" aria-label="Navegação da plataforma" onClick={e => { if(e.target.closest('a')) setOpen(false); }}>
        <Brand navigate={link} homeHref="/" />
        <p className="app-product-name">{education ? 'Education' : 'Standard'}<span>{education ? 'Espaço da turma' : 'Prática, Arena e Comunidade'}</span></p>
        <nav aria-label="Navegação principal" hidden={education}>
          {items.map(([href, label, icon]) => <a key={href} href={productHref(href === '/education' ? (education ? location.pathname + location.search : lastEducation.current) : href, preview)} onClick={link} aria-current={selected(href) ? 'page' : undefined}><NavIcon name={icon} /><span>{label}</span></a>)}
        </nav>
        {!education && practice && <nav className="app-practice-nav" aria-label="Navegação de prática">{[['/practice', 'Biblioteca'], ['/collections', 'Coleções'], ['/practice?draft=with', 'Meus rascunhos']].map(([href, label]) => <a key={href} href={productHref(href, preview)} onClick={link} aria-current={(href === '/collections' ? path === href : href.includes('?') ? draftView : !draftView && path !== '/collections') ? 'page' : undefined}>{label}</a>)}</nav>}
        <div className="app-context-nav" hidden={!education}>

          <div ref={setSlot} />
        </div>
        <details className="app-future" hidden>
          <summary>Outras áreas <span>Em desenvolvimento</span></summary>
          <p>Fora desta apresentação. Explore os registros do piloto.</p>
          {[['/talent','Talent'],['/developers','Platform API'],['/arena','Arena']].map(([href,label]) => <a key={href} href={href} onClick={link}>{label}<span>Experimental</span></a>)}
        </details>
        {standardShell && <nav className="home-mobile-product-nav" aria-label="Trocar produto"><a href={productHref(lastEducation.current, preview)} onClick={link}><NavIcon name="education"/>Education</a></nav>}
        <div className="app-sidebar-footer">{!education && !standardShell && <a href={productHref(lastEducation.current, preview)} onClick={link}>Acessar Education <span aria-hidden="true">↗</span></a>}<a href="/" onClick={link}>Conhecer o site</a>{education && <p>Aprender construindo.</p>}</div>
      </aside>
      <div className="app-body">
        <header className="app-header">
          <button ref={menu} className="button quiet app-menu-toggle" aria-label={standardShell ? (open ? 'Fechar menu' : 'Menu') : undefined} aria-expanded={open} aria-controls="app-navigation" onClick={() => setOpen(!open)}>{standardShell ? 'Menu' : open ? 'Fechar menu' : 'Menu'} <span aria-hidden="true">{standardShell && open ? '×' : '☰'}</span></button>
          <nav className="app-breadcrumb" aria-label="Localização">{standardShell ? <><span className="home-location-label" aria-current="page">{current}</span><span className="home-mobile-brand"><Brand navigate={link} homeHref="/"/></span></> : <><a href="/" onClick={link}>DevLeague</a><span aria-hidden="true">/</span><span aria-current="page">{current}</span></>}</nav>
          {standardShell && preview && <span className="home-demo-badge" role="note"><span aria-hidden="true"/>Demonstração</span>}
          <nav className="app-product-switcher" aria-label="Trocar produto"><a href={productHref(education ? lastStandard.current : location.pathname + location.search, preview)} onClick={link} aria-current={!education ? 'page' : undefined}>Standard</a><a href={productHref(education ? location.pathname + location.search : lastEducation.current, preview)} onClick={link} aria-current={education ? 'page' : undefined}>Education</a></nav>
          <details className="app-account" ref={account} onKeyDown={e => { if(e.key === 'Escape') { account.current.open = false; account.current.querySelector('summary').focus(); } }}>
            <summary aria-label="Minha conta"><span className="app-avatar" aria-hidden="true">{session ? (session.user.email || 'D').slice(0,1).toUpperCase() : 'D'}</span><span>{standardShell ? 'Conta' : 'Minha conta'}</span><span aria-hidden="true">⌄</span></summary>
            <div className="app-account-panel">
              <strong>{preview ? 'Demonstração local' : session ? 'Conta DevLeague' : 'Boas-vindas ao DevLeague'}</strong>
              <p>{loading ? 'Restaurando sessão…' : session ? session.user.email : 'Entre para acessar seus dados em qualquer navegador.'}</p>
              <p className="muted">{preview ? 'Exemplos fictícios. Dados da demonstração separados da sua conta.' : 'Uma conta para prática individual e turmas autorizadas.'}</p>
              <a className="button secondary" href={productHref('/home',!preview)} onClick={link}>{preview ? 'Acessar minha conta' : 'Explorar demonstração'}</a>
              <a href={productHref('/profile', preview)} onClick={event => { if (link(event) !== false && account.current) account.current.open = false; }}>Meu perfil</a>
              <a href="/" onClick={link}>Voltar ao site</a>
              {session && <button className="button quiet" disabled={signingOut} onClick={signOut}>{signingOut ? 'Saindo…' : 'Sair da conta'}</button>}
              {error && <p role="alert">{error}</p>}
            </div>
          </details>
        </header>
        {preview && !standardShell && <div className="app-demo-indicator" role="note"><span className="app-status-dot"/><strong>Demonstração</strong><span>Dados fictícios</span><a href="/" onClick={link}>Voltar ao site</a></div>}
        <main id="conteudo" className="app-content" ref={mainRef} tabIndex={-1}>{children}</main>
      </div>
    </div>
  </NavigationSlot.Provider>;
}
