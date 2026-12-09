import React, {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore
} from 'react';
import {
  Standard as DemoStandard,
  Dashboard,
  Catalog,
  Workspace,
  PracticeLink
} from './standard.jsx';
import { SignIn } from './education-connected.jsx';
import { AccountSetup } from './account-setup.jsx';
import { getAuthClient } from './session.js';
import { ApiError } from './education-api.js';
import {
  createPracticeApi,
  practiceError,
  practiceProblem
} from './practice-api.js';
import { createPracticeWorkspace } from './practice-workspace.js';

export function allowStandardNavigation() {
  return window.dispatchEvent(
    new Event('devleague-before-navigation', { cancelable: true })
  );
}
function useDraftGuard(dirty) {
  useEffect(() => {
    const guard = (event) => {
      const destination = event.detail?.destination;
      if (destination) {
        const url = new URL(destination, location.origin);
        if (
          (url.pathname === '/dashboard' ||
            url.pathname === '/practice' ||
            url.pathname.startsWith('/practice/')) &&
          url.searchParams.get('mode') !== 'preview'
        )
          return;
      }
      if (
        dirty &&
        !window.confirm(
          'Há alterações não salvas na conta. Sair desta tela e descartá-las?'
        )
      )
        event.preventDefault();
    };
    window.addEventListener('devleague-before-navigation', guard);
    const beforeUnload = (event) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => {
      window.removeEventListener('devleague-before-navigation', guard);
      window.removeEventListener('beforeunload', beforeUnload);
    };
  }, [dirty]);
}
function ServerWorkspace({ problem, workspace, navigate }) {
  const [language, setLanguage] = useState(() => {
    const desired = new URLSearchParams(location.search).get('language');
    return problem.languages.includes(desired)
      ? desired
      : problem.languages.includes('javascript')
        ? 'javascript'
        : problem.languages[0];
  });
  return (
    <RemoteEditor
      key={language}
      problem={problem}
      language={language}
      workspace={workspace}
      navigate={navigate}
      changeLanguage={(next) => {
        const url = new URL(location.href);
        url.searchParams.set('language', next);
        history.replaceState(history.state, '', url);
        setLanguage(next);
      }}
    />
  );
}
function RemoteEditor({
  problem,
  language,
  workspace,
  navigate,
  changeLanguage
}) {
  const session = useMemo(
    () => workspace.open(problem, language),
    [workspace, problem, language]
  );
  const draft = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const current = session.getSnapshot();
    if (!current.dirty && !current.saving) session.load();
  }, [session]);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  const status = !online
    ? 'Offline. Seu texto permanece nesta tela; tente salvar quando a conexão voltar.'
    : draft.loading
      ? 'Carregando rascunho da conta…'
      : draft.saving
        ? 'Salvando na sua conta…'
        : draft.dirty
          ? 'Alterações não sincronizadas. Seu texto fica nesta sessão até você salvar.'
          : draft.savedAt
            ? `Rascunho salvo na sua conta. Última sincronização: ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(draft.savedAt))}.`
            : 'Código inicial. Nenhum rascunho salvo na conta.';
  return (
    <Workspace
      challenge={{ ...practiceProblem(problem), language }}
      navigate={navigate}
      remote={{
        draft,
        status,
        syncState: !online
          ? 'offline'
          : draft.error
            ? 'error'
            : draft.saving
              ? 'saving'
              : draft.dirty
                ? 'pending'
                : draft.savedAt
                  ? 'saved'
                  : 'initial',
        languages: problem.languages,
        edit: session.edit,
        save: session.save,
        changeLanguage,
        reset: () => {
          if (
            window.confirm(
              'Restaurar o código inicial? A alteração só será sincronizada quando você salvar.'
            )
          )
            session.edit(problem.starterCode[language] ?? '');
        },
        reload: () => {
          if (
            !draft.dirty ||
            window.confirm(
              'Descartar o texto desta tela e recarregar o rascunho da conta? Copie seu código antes de continuar.'
            )
          )
            session.load();
        }
      }}
    />
  );
}
function ConnectedBody({ path, navigate, auth, owner }) {
  const api = useMemo(
    () =>
      createPracticeApi({
        baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
        getToken: async () => {
          const { data, error } = await auth.auth.getSession();
          if (error || data.session?.user.id !== owner)
            throw new ApiError(401, 'UNAUTHORIZED');
          return data.session.access_token;
        }
      }),
    [auth, owner]
  );
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [attempt, retry] = useState(0);
  const workspace = useMemo(() => createPracticeWorkspace(api), [api]);
  const pending = useSyncExternalStore(
    workspace.subscribe,
    workspace.hasPending
  );
  useDraftGuard(pending);
  useEffect(() => () => workspace.dispose(), [workspace]);
  useEffect(() => {
    let active = true;
    setData(null);
    setError('');
    const id = path.startsWith('/practice/')
      ? path.slice('/practice/'.length)
      : null;
    Promise.all([
      api.catalog(),
      api.drafts().then(
        (items) => ({ items, error: '' }),
        (error) => ({ items: [], error: practiceError(error) })
      ),
      id ? api.problem(id) : Promise.resolve(null)
    ])
      .then(([catalog, drafts, problem]) => {
        if (active) setData({ catalog, drafts, problem });
      })
      .catch((e) => {
        if (active) setError(practiceError(e));
      });
    return () => {
      active = false;
    };
  }, [api, path, attempt]);
  if (error)
    return (
      <section className="standard-empty">
        <h1>Não foi possível carregar a prática.</h1>
        <p role="alert">{error}</p>
        <button
          className="button secondary"
          onClick={() => retry((value) => value + 1)}
        >
          Tentar novamente
        </button>
        <PracticeLink href="/practice" navigate={navigate}>
          Voltar ao catálogo
        </PracticeLink>
      </section>
    );
  if (!data)
    return (
      <section className="standard-loading" role="status" aria-live="polite">
        <p>Carregando catálogo e rascunhos da conta…</p>
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </section>
    );
  const collection = data.catalog.map(practiceProblem);
  const metadata = new Map(
    data.drafts.items.map((draft) => [
      `${draft.problemVersionId}:${draft.language}`,
      draft
    ])
  );
  workspace.entries().forEach((draft) => {
    const existing = metadata.get(
      `${draft.problemVersionId}:${draft.language}`
    );
    if (
      draft.dirty ||
      (draft.savedAt && (!existing || draft.savedAt >= existing.updatedAt))
    )
      metadata.set(`${draft.problemVersionId}:${draft.language}`, {
        ...draft,
        updatedAt: draft.savedAt
      });
  });
  const drafts = [...metadata.values()]
    .map((draft) => ({
      ...draft,
      challenge: (() => {
        const item = collection.find(
          (item) =>
            item.id === draft.problemId &&
            item.versionId === draft.problemVersionId
        );
        return item ? { ...item, resumeLanguage: draft.language } : null;
      })(),
      savedAt: draft.updatedAt
    }))
    .filter((draft) => draft.challenge)
    .sort((a, b) =>
      ((b.dirty ? b.touchedAt : b.savedAt) ?? '').localeCompare(
        (a.dirty ? a.touchedAt : a.savedAt) ?? ''
      )
    );
  const repository = {
    connected: true,
    available: !data.drafts.error,
    error: data.drafts.error,
    retry: () => retry((value) => value + 1),
    list: () => drafts,
    read: (challenge) =>
      drafts.find(
        (draft) =>
          draft.challenge.id === challenge.id &&
          (!challenge.resumeLanguage ||
            draft.language === challenge.resumeLanguage)
      ) || {}
  };
  if (!collection.length)
    return (
      <section className="standard-empty">
        <h1>Nenhum desafio publicado.</h1>
        <p>O catálogo está vazio neste ambiente. Tente atualizar mais tarde.</p>
        <button
          className="button secondary"
          onClick={() => retry((value) => value + 1)}
        >
          Atualizar catálogo
        </button>
      </section>
    );
  if (path === '/dashboard')
    return (
      <Dashboard
        collection={collection}
        repository={repository}
        navigate={navigate}
      />
    );
  if (path === '/practice')
    return (
      <Catalog
        collection={collection}
        repository={repository}
        navigate={navigate}
      />
    );
  return data.problem ? (
    <ServerWorkspace
      key={data.problem.versionId}
      problem={data.problem}
      workspace={workspace}
      navigate={navigate}
    />
  ) : null;
}
function ConnectedStandard({ path, navigate }) {
  const [auth] = useState(getAuthClient);
  const [session, setSession] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState('');
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    let active = true,
      eventReceived = false;
    const { data } = auth.auth.onAuthStateChange((_event, next) => {
      if (active) {
        eventReceived = true;
        setSession(next);
        setLoading(false);
      }
    });
    auth.auth
      .getSession()
      .then(({ data, error }) => {
        if (active && !eventReceived) {
          if (error)
            setError('Não foi possível recuperar a sessão. Entre novamente.');
          setSession(data.session);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Não foi possível acessar a sessão. Recarregue a página.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [auth]);
  return (
    <div className="standard">
      <nav className="standard-nav" aria-label="Prática individual">
        <a
          href="/dashboard"
          onClick={navigate}
          aria-current={path === '/dashboard' ? 'page' : undefined}
        >
          Visão geral
        </a>
        <a
          href="/practice"
          onClick={navigate}
          aria-current={path.startsWith('/practice') ? 'page' : undefined}
        >
          Desafios
        </a>
        <span>Standard</span>
      </nav>
      <aside className="standard-notice">
        <strong>Prática na sua conta</strong>
        <span>
          Catálogo publicado e rascunhos privados sincronizados após confirmação
          do servidor. Sem execução ou avaliação automática. Rascunhos da
          demonstração não são enviados à sua conta.
        </span>
      </aside>
      {import.meta.env.VITE_AUTH_FIXTURE_MODE === 'true' && (
        <p className="preview-note">
          Ambiente de teste local: autenticação sintética com assinatura
          verificada e PostgreSQL descartável. Não é o Supabase hospedado.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {loading ? (
        <p role="status">Verificando sessão…</p>
      ) : !auth ? (
        <section className="auth-panel">
          <h1>Conecte sua conta para praticar.</h1>
          <p>
            Autenticação não configurada neste ambiente. Configure a URL e a
            chave pública do Supabase de desenvolvimento e a API. A demonstração
            continua disponível separadamente.
          </p>
        </section>
      ) : !session ? (
        <SignIn
          auth={auth}
          introduction="Entre com sua conta adulta do DevLeague para recuperar seus rascunhos em qualquer navegador."
        />
      ) : (
        <>
          <div className="standard-account">
            <span>Conta: {session.user.email}</span>
            <button
              className="button quiet"
              onClick={async () => {
                if (!allowStandardNavigation()) return;
                setError('');
                const { error } = await auth.auth.signOut({ scope: 'local' });
                if (error)
                  setError(
                    'Não foi possível sair. Confira a conexão e tente novamente.'
                  );
              }}
            >
              Sair da conta
            </button>
          </div>
          <AccountSetup key={session.user.id} auth={auth} user={session.user}>
            <ConnectedBody
              key={session.user.id}
              owner={session.user.id}
              auth={auth}
              path={path}
              navigate={navigate}
            />
          </AccountSetup>
        </>
      )}
    </div>
  );
}
export function Standard({ path, navigate }) {
  const [mode, setMode] = useState(() =>
    new URLSearchParams(location.search).get('mode') === 'preview'
      ? 'preview'
      : 'connected'
  );
  useEffect(() => {
    const restore = () =>
      queueMicrotask(() =>
        setMode(
          new URLSearchParams(location.search).get('mode') === 'preview'
            ? 'preview'
            : 'connected'
        )
      );
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  return (
    <>
      <div className="workspace-bar" role="group" aria-label="Modo de Standard">
        {[
          ['connected', 'Conta sincronizada'],
          ['preview', 'Demonstração local']
        ].map(([value, label]) => (
          <button
            key={value}
            className="button secondary"
            aria-pressed={mode === value}
            onClick={() => {
              if (mode === value) return;
              const destination = new URL(location.href);
              destination.pathname =
                path === '/practice' ? '/practice' : '/dashboard';
              destination.search = value === 'preview' ? '?mode=preview' : '';
              if (
                navigate({
                  button: 0,
                  preventDefault() {},
                  currentTarget: destination
                }) === false
              )
                return;
              setMode(value);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === 'preview' ? (
        <DemoStandard path={path} navigate={navigate} />
      ) : (
        <ConnectedStandard path={path} navigate={navigate} />
      )}
    </>
  );
}
