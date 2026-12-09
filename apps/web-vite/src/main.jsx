import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { EducationDemo } from './education-demo.jsx';
import { ConnectedTalent } from './talent-connected.jsx';
import { TalentWorkspace } from './talent-workspace.jsx';
import { ConnectedEducation } from './education-connected.jsx';
import { PlatformApi } from './platform-api.jsx';
import { Brand } from './ui.jsx';
import { Landing } from './landing.jsx';
import { Standard } from './standard-area.jsx';
import { ApplicationShell } from './app-shell.jsx';
import { SessionProvider, useAppSession } from './app-session.jsx';
import { EducationDemoProvider } from './education-demo-state.jsx';
import { ProductHome } from './product-home.jsx';
import './styles.css';
import './education-teacher.css';
import './product-polish.css';

const navigation = [
  { path: '/home', title: 'Início' },
  { path: '/dashboard', title: 'Standard' },
  { path: '/education', title: 'Education' },
  { path: '/talent', title: 'Talent' },
  { path: '/developers', title: 'Desenvolvedores' },
  { path: '/arena', title: 'Arena' }
];
const defaultLegacyUrl = 'http://localhost:3000';

function readPath() {
  return location.pathname.replace(/\/+$/, '') || '/';
}

function legacyUrl() {
  try {
    const url = new URL(
      import.meta.env.VITE_LEGACY_WEB_URL || defaultLegacyUrl
    );
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
  } catch {
    // A configuração inválida usa o endereço local.
  }
  return defaultLegacyUrl;
}

function Destination({ path, navigate }) {
  if (path === '/talent') return <TalentArea />;
  if (path === '/developers') return <PlatformApi />;
  if (path === '/arena')
    return (
      <article className="destination arena">
        <p className="kicker">Frontend original</p>
        <h1>Arena</h1>
        <p className="lead">
          Acesse a interface original do DevLeague para explorar a prática e a
          demonstração do X1.
        </p>
        <section>
          <h2>Disponibilidade no piloto</h2>
          <p className="muted">
            O ranqueado e a avaliação competitiva permanecem bloqueados. O X1 de
            demonstração é casual, sem verificação oficial e sem alteração de
            rating.
          </p>
          <p className="muted">
            Para abrir a Arena, inicie o frontend original com{' '}
            <code>pnpm dev:web</code>.
          </p>
        </section>
        <a className="button primary" href={legacyUrl()}>
          Abrir frontend da Arena <span aria-hidden="true">↗</span>
        </a>
      </article>
    );
  return (
    <article className="destination">
      <h1>Página indisponível</h1>
      <p className="lead">
        Confira o endereço ou volte para a área de Education.
      </p>
      <a className="button secondary" href="/education" onClick={navigate}>
        Voltar para Education
      </a>
    </article>
  );
}

function EducationArea() {
  const { session } = useAppSession();
  const [mode, setMode] = useState(() =>
    new URLSearchParams(location.search).get('mode') === 'preview'
      ? 'preview'
      : 'connected'
  );
  useEffect(() => {
    const restore = () => setMode(new URLSearchParams(location.search).get('mode') === 'preview' ? 'preview' : 'connected');
    window.addEventListener('popstate', restore);
    window.addEventListener('devleague-location-change', restore);
    return () => { window.removeEventListener('popstate', restore); window.removeEventListener('devleague-location-change', restore); };
  }, []);
  return (
    <>
      <div
        className="workspace-bar"
        role="group"
        aria-label="Modo de Education"
      >
        <button
          className="button secondary"
          aria-pressed={mode === 'connected'}
          onClick={() => {
            const url = new URL(location.href);
            url.searchParams.delete('mode');
            if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
            history.replaceState(history.state, '', url);
            window.dispatchEvent(new Event('devleague-location-change'));
            setMode('connected');
          }}
        >
          Ambiente conectado
        </button>
        <button
          className="button quiet"
          aria-pressed={mode === 'preview'}
          onClick={() => {
            const url = new URL(location.href);
            url.searchParams.set('mode', 'preview');
            if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
            history.replaceState(history.state, '', url);
            window.dispatchEvent(new Event('devleague-location-change'));
            setMode('preview');
          }}
        >
          Prévia em memória
        </button>
      </div>
      {mode === 'preview' ? (
        <EducationDemo />
      ) : (
        <>
          {!session && <header className="page-intro education-intro">
            <div>
              <p className="kicker">Education · piloto local 18+</p>
              <h1>Aprender, entregar, evoluir.</h1>
              <p className="lead">
                Atividades de programação com revisão humana e acompanhamento do
                aluno.
              </p>
            </div>
            <p className="preview-note">
              Ambiente conectado à API · dados persistidos somente após
              confirmação do servidor.
            </p>
          </header>}
          <ConnectedEducation />
        </>
      )}
    </>
  );
}

function TalentArea() {
  const [mode, setMode] = useState('connected');
  return (
    <>
      <div className="workspace-bar" role="group" aria-label="Modo de Talent">
        <button
          className="button secondary"
          aria-pressed={mode === 'connected'}
          onClick={() => setMode('connected')}
        >
          Ambiente conectado
        </button>
        <button
          className="button quiet"
          aria-pressed={mode === 'preview'}
          onClick={() => setMode('preview')}
        >
          Prévia em memória
        </button>
      </div>
      {mode === 'preview' ? (
        <TalentWorkspace />
      ) : (
        <>
          <header className="page-intro">
            <div>
              <p className="kicker">Talent · piloto local 18+</p>
              <h1>Avaliações com contexto.</h1>
              <p className="lead">
                Critérios visíveis, consentimento específico e revisão humana.
              </p>
            </div>
            <p className="preview-note">
              Fluxo conectado à API. Sem contratação real ou decisão
              automatizada.
            </p>
          </header>
          <ConnectedTalent />
        </>
      )}
    </>
  );
}

function App() {
  const [path, setPath] = useState(readPath);
  const main = useRef(null);
  useEffect(() => {
    const update = () => refreshLocation(value => value + 1);
    window.addEventListener('devleague-location-change', update);
    return () => window.removeEventListener('devleague-location-change', update);
  }, []);
  const [, refreshLocation] = useState(0);
  const currentUrl = useRef(location.pathname + location.search);
  const historyIndex = useRef(history.state?.devleagueIndex ?? 0);
  const restoringHistory = useRef(false);
  useEffect(() => {
    history.replaceState(
      { ...history.state, devleagueIndex: historyIndex.current },
      '',
      location.href
    );
  }, []);
  const focusOnRouteChange = useRef(false);
  const title =
    navigation.find((item) => item.path === path)?.title ??
    (path.startsWith('/practice')
      ? 'Prática individual'
      : path === '/'
        ? 'Seu código. Seu próximo nível.'
        : 'Página indisponível');

  useEffect(() => {
    function onPopState() {
      if (restoringHistory.current) {
        restoringHistory.current = false;
        return;
      }
      const nextPath = readPath();
      const nextIndex = history.state?.devleagueIndex;
      if (
        !window.dispatchEvent(
          new CustomEvent('devleague-before-navigation', {
            cancelable: true,
            detail: { destination: location.pathname + location.search }
          })
        )
      ) {
        if (
          typeof nextIndex === 'number' &&
          nextIndex !== historyIndex.current
        ) {
          restoringHistory.current = true;
          history.go(historyIndex.current - nextIndex);
        } else {
          history.pushState(
            { devleagueIndex: historyIndex.current },
            '',
            currentUrl.current
          );
        }
        return;
      }
      historyIndex.current =
        typeof nextIndex === 'number' ? nextIndex : historyIndex.current;
      currentUrl.current = location.pathname + location.search;
      refreshLocation(value => value + 1);
      if (nextPath !== path) {
        focusOnRouteChange.current = true;
        setPath(nextPath);
      }
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [path]);

  useEffect(() => {
    document.title = `${title} | DevLeague`;
    if (focusOnRouteChange.current) {
      main.current?.focus();
      window.scrollTo(0, 0);
      focusOnRouteChange.current = false;
    }
  }, [title, path]);

  function navigate(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    const nextPath = event.currentTarget.pathname;
    const nextUrl = nextPath + event.currentTarget.search;
    if (location.pathname + location.search === nextUrl) return true;
    if (
      !window.dispatchEvent(
        new CustomEvent('devleague-before-navigation', {
          cancelable: true,
          detail: { destination: nextUrl }
        })
      )
    )
      return false;
    historyIndex.current += 1;
    history.pushState({ devleagueIndex: historyIndex.current }, '', nextUrl);
    currentUrl.current = nextUrl;
    refreshLocation(value => value + 1);
    window.dispatchEvent(new Event('devleague-location-change'));
    if (path !== nextPath) {
      focusOnRouteChange.current = true;
      setPath(nextPath);
    }
    return true;
  }

  const product = path === '/home' || path === '/dashboard' || path.startsWith('/practice') || path === '/education';
  const content = path === '/home' ? <ProductHome navigate={navigate} /> : path === '/dashboard' || path === '/practice' || path.startsWith('/practice/') ? <Standard path={path} navigate={navigate} /> : path === '/education' ? <EducationArea /> : <Destination path={path} navigate={navigate} />;
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      {product ? <ApplicationShell path={path} navigate={navigate} mainRef={main}>{content}</ApplicationShell> : <>
      <header className="site-header">
        <div className="frame header-inner">
          <Brand navigate={navigate} />
          <nav aria-label="Navegação principal">
            {navigation.map((item) => (
              <a
                key={item.path}
                href={
                  item.path === '/dashboard' &&
                  new URLSearchParams(location.search).get('mode') === 'preview'
                    ? '/dashboard?mode=preview'
                    : item.path
                }
                aria-current={
                  path === item.path ||
                  (item.path === '/dashboard' && path.startsWith('/practice'))
                    ? 'page'
                    : undefined
                }
                onClick={navigate}
              >
                {item.title}
              </a>
            ))}
          </nav>
          <span className="edition">Piloto acadêmico</span>
        </div>
      </header>
      <main
        id="conteudo"
        className={`frame main ${path === '/' ? 'public-main' : 'product-main'}`}
        ref={main}
        tabIndex={-1}
      >
        {path === '/' ? (
          <Landing navigate={navigate} />
        ) : path === '/dashboard' ||
          path === '/practice' ||
          path.startsWith('/practice/') ? (
          <Standard path={path} navigate={navigate} />
        ) : path === '/education' ? (
          <EducationArea />
        ) : (
          <Destination path={path} navigate={navigate} />
        )}
      </main>
      </>}
    </>
  );
}

createRoot(document.getElementById('root')).render(<SessionProvider><EducationDemoProvider><App /></EducationDemoProvider></SessionProvider>);
