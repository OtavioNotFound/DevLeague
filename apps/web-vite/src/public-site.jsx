import React, { useEffect, useRef, useState } from 'react';
import { Brand } from './ui.jsx';
import { useAppSession } from './app-session.jsx';
import { SignIn } from './education-connected.jsx';
import { safeDestination, loginHref } from './routes.js';
import { sessionPersistenceNotice } from './session.js';

export function PublicSite({ path, navigate, mainRef, children }) {
  const { session, loading } = useAppSession();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  function link(event) { if (navigate(event) !== false) setOpen(false); }
  return <div className="public-site">
    <header className="public-header" onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); } }}>
      <div className="public-header-inner">
        <Brand navigate={link} />
        <button ref={toggle} className="button quiet public-menu" aria-expanded={open} aria-controls="public-navigation" onClick={() => setOpen(!open)}>{open ? 'Fechar menu' : 'Menu'}</button>
        <nav id="public-navigation" className={open ? 'is-open' : ''} aria-label="Navegação pública">
          <a href="/pratica" onClick={link} aria-current={path === '/pratica' ? 'page' : undefined}>Prática</a>
          <a href="/ensino" onClick={link} aria-current={path === '/ensino' ? 'page' : undefined}>Education</a>
          {loading ? <span role="status">Verificando sessão…</span> : <a className="button secondary" href={session ? '/home' : loginHref('/home')} onClick={link}>{session ? 'Acessar meu espaço' : 'Entrar'}</a>}
        </nav>
      </div>
    </header>
    <main id="conteudo" className="public-content" ref={mainRef} tabIndex={-1}>{children}</main>
    <footer className="public-footer">
      <Brand navigate={link} />
      <p>Um lugar para pensar em código.<br /><span>Projeto acadêmico · acesso a contas restrito a maiores de 18 anos.</span></p>
      <nav aria-label="Links do site"><a href="/pratica" onClick={link}>Prática individual</a><a href="/ensino" onClick={link}>Aprendizado em turma</a><a href="/home?mode=preview" onClick={link}>Demonstração</a></nav>
    </footer>
  </div>;
}

export function LoginPage({ navigate, inline = false }) {
  const { auth, session, loading, error } = useAppSession();
  const destination = safeDestination(new URLSearchParams(location.search).get('next'));
  useEffect(() => {
    if (!inline && !loading && session) navigate({button:0,preventDefault(){},currentTarget:new URL(destination,location.origin),replace:true});
  }, [session, loading, inline, destination, navigate]);
  if (loading || (!inline && session)) return <p role="status" className="login-loading">Restaurando sua sessão…</p>;
  return <section className="login-page">
    <div className="login-intro"><h1>Seu espaço começa aqui.</h1><p>Pratique no seu ritmo e acompanhe suas turmas com a mesma conta.</p><a href="/home?mode=preview" onClick={navigate}>Conhecer sem criar conta</a></div>
    <div>
      {error && <p role="alert">{error}</p>}
      {auth ? <SignIn auth={auth} /> : <section className="auth-panel"><h2>Acesso temporariamente indisponível</h2><p>Não foi possível iniciar o acesso à conta neste ambiente. Você pode conhecer o site e explorar a demonstração.</p></section>}
      {sessionPersistenceNotice() && <p className="muted">{sessionPersistenceNotice()}</p>}
      <p className="login-note">Em um computador compartilhado, saia da conta ao terminar.</p>
    </div>
  </section>;
}
