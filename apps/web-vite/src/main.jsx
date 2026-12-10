import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { EducationDemo } from './education-demo.jsx';
import { ConnectedTalent } from './talent-connected.jsx';
import { TalentWorkspace } from './talent-workspace.jsx';
import { ConnectedEducation } from './education-connected.jsx';
import { PlatformApi } from './platform-api.jsx';
import { Landing, PublicProduct } from './landing.jsx';
import { PublicSite, LoginPage } from './public-site.jsx';
import { isWorkspace } from './routes.js';
import { Standard } from './standard-area.jsx';
import { ApplicationShell } from './app-shell.jsx';
import { SessionProvider, useAppSession } from './app-session.jsx';
import { EducationDemoProvider } from './education-demo-state.jsx';
import './styles.css';
import './education-teacher.css';
import './product-polish.css';
import './website.css';
import './product-experiences.css';
import './practice-library.css';

const navigation = [
  { path: '/home', title: 'Biblioteca' },
  { path: '/collections', title: 'Coleções' },
  { path: '/dashboard', title: 'Biblioteca' },
  { path: '/pratica', title: 'Prática individual' },
  { path: '/ensino', title: 'Aprendizado em turma' },
  { path: '/login', title: 'Entrar' },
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
  return new URLSearchParams(location.search).get('mode') === 'preview' ? <EducationDemo /> : <ConnectedEducation />;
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
  const { session, loading } = useAppSession();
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
      ? 'Biblioteca'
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
    if (event.replace) history.replaceState({ devleagueIndex: historyIndex.current }, '', nextUrl);
    else { historyIndex.current += 1; history.pushState({ devleagueIndex: historyIndex.current }, '', nextUrl); }
    currentUrl.current = nextUrl;
    refreshLocation(value => value + 1);
    window.dispatchEvent(new Event('devleague-location-change'));
    if (path !== nextPath) {
      focusOnRouteChange.current = true;
      setPath(nextPath);
    }
    return true;
  }

  const product = isWorkspace(path);
  const preview = new URLSearchParams(location.search).get('mode') === 'preview';
  const access = product && !preview && (loading || !session);
  const content = path === '/home' || path === '/dashboard' || path === '/practice' || path === '/collections' || path.startsWith('/practice/') ? <Standard path={path} navigate={navigate} /> : path === '/education' ? <EducationArea /> : <Destination path={path} navigate={navigate} />;
  const publicContent = access ? <LoginPage navigate={navigate} inline /> : path === '/' ? <Landing navigate={navigate} /> : path === '/pratica' || path === '/ensino' ? <PublicProduct type={path === '/pratica' ? 'practice' : 'education'} navigate={navigate} /> : path === '/login' ? <LoginPage navigate={navigate} /> : content;
  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    {product && !access ? <ApplicationShell path={path} navigate={navigate} mainRef={main}>{content}</ApplicationShell> : <PublicSite path={path} navigate={navigate} mainRef={main}>{publicContent}</PublicSite>}
  </>;

}

createRoot(document.getElementById('root')).render(<SessionProvider><EducationDemoProvider><App /></EducationDemoProvider></SessionProvider>);
