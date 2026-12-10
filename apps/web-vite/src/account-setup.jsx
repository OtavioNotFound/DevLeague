import React, {
  useRef,
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';
import { createEducationApi, errorMessage } from './education-api.js';

const AccountProfile = createContext(null);
export const useAccountProfile = () => useContext(AccountProfile);

function PolicyText({ privacy }) {
  return privacy ? (
    <>
      <h4>Dados tratados</h4>
      <p>
        Identificação da conta, nome de usuário, confirmação declaratória de
        idade mínima, código submetido, resultados, rating, telemetria
        operacional e registros de segurança.
      </p>
      <h4>Finalidades da alpha</h4>
      <p>
        Autenticar participantes, executar código, formar partidas equilibradas,
        calcular resultados, proteger a integridade do serviço e medir a
        hipótese central do produto.
      </p>
      <h4>Execução de código</h4>
      <p>
        Submissões poderão ser processadas por fornecedor gerenciado de judge. A
        escolha definitiva depende de avaliação de segurança, retenção,
        privacidade e LGPD.
      </p>
      <h4>Menores de 18 anos</h4>
      <p>
        Esta alpha é temporariamente 18+. Antes de abrir para adolescentes, será
        obrigatória uma revisão específica de LGPD, proteção de crianças e
        adolescentes, consentimento e privacy-by-design.
      </p>
    </>
  ) : (
    <>
      <h4>Elegibilidade</h4>
      <p>
        A participação nesta alpha fechada é restrita a pessoas com 18 anos ou
        mais. Não será implantada verificação etária complexa nesta fase.
      </p>
      <h4>Competição</h4>
      <p>
        Apenas partidas originadas pelo matchmaking público alteram rating.
        Partidas privadas são unranked e podem aparecer separadamente no
        histórico.
      </p>
      <h4>Fair play</h4>
      <p>
        Durante partidas competitivas, não utilize ajuda externa, modelos de
        linguagem ou outra pessoa para produzir a solução.
      </p>
      <h4>Disponibilidade</h4>
      <p>
        A alpha é experimental. Recursos podem ficar indisponíveis e partidas
        afetadas por falha sistêmica podem ser anuladas sem alteração de rating.
      </p>
    </>
  );
}

export function AccountSetup({ auth, user, children }) {
  const heading = useRef(null);
  const api = useMemo(
    () =>
      createEducationApi({
        baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
        getToken: async () =>
          (await auth.auth.getSession()).data.session?.access_token
      }),
    [auth]
  );
  const [me, setMe] = useState(null),
    [policy, setPolicy] = useState(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let profile;
      try {
        profile = await api.me();
      } catch (e) {
        if (e.code !== 'USER_NOT_BOOTSTRAPPED') throw e;
        profile = null;
      }
      const versions = profile?.eligibility?.eligible
        ? null
        : await api.request('/me/policy');
      return { profile, versions };
    } finally {
      setLoading(false);
    }
  }, [api]);
  useEffect(() => {
    let active = true;
    refresh()
      .then(({ profile, versions }) => {
        if (active) {
          setMe(profile);
          setPolicy(versions);
        }
      })
      .catch((e) => {
        if (active) setError(errorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [refresh]);
  useEffect(() => {
    if (!loading) heading.current?.focus();
  }, [loading, me?.id]);
  async function submit(action) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await action();
      const { profile, versions } = await refresh();
      setMe(profile);
      setPolicy(versions);
    } catch (e) {
      setError(
        e.code === 'USERNAME_TAKEN'
          ? 'Esse nome já está em uso. Escolha outro.'
          : e.code === 'CONSENT_VERSION_MISMATCH'
            ? 'Os documentos mudaram. Atualize os dados antes de aceitar.'
            : errorMessage(e)
      );
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <p role="status">Verificando seu perfil DevLeague…</p>;
  if (me?.eligibility?.eligible) return <AccountProfile.Provider value={me}>{children}</AccountProfile.Provider>;
  if (error && !me && !policy) return <section className="auth-panel"><h2>Não foi possível carregar seu espaço</h2><p role="alert">{error}</p><button className="button secondary" disabled={busy} onClick={() => submit(async () => {})}>Tentar novamente</button><p className="muted">Seu acesso à conta foi mantido. Tente novamente quando o serviço responder.</p></section>;
  return (
    <section className="auth-panel" aria-labelledby="account-title">
      <h2 ref={heading} tabIndex={-1} id="account-title">
        {me ? 'Concluir meu acesso' : 'Complete seu perfil DevLeague'}
      </h2>
      <p>
        Você entrou na sua conta. O perfil abaixo pertence à sua
        conta; ele não concede papel de professor nem matrícula.
      </p>
      {!policy && !error && (
        <p role="status">Carregando configurações do perfil…</p>
      )}
      {!me && policy && (
        <form
          className="connected-form"
          onSubmit={(e) => {
            e.preventDefault();
            const username = String(
              new FormData(e.currentTarget).get('username')
            ).trim();
            submit(() => api.request('/users/bootstrap', 'POST', { username }));
          }}
        >
          <label>
            Nome de usuário
            <input
              name="username"
              required
              minLength={3}
              maxLength={24}
              pattern="[A-Za-z0-9_]{3,24}"
              autoComplete="username"
              defaultValue={
                typeof user.user_metadata?.desired_username === 'string'
                  ? user.user_metadata.desired_username
                  : ''
              }
              disabled={busy}
            />
          </label>
          <p className="muted">
            De 3 a 24 letras, números ou underscore. Não escolha sua função
            aqui: permissões são atribuídas pelo operador.
          </p>
          <button className="button primary" disabled={busy}>
            Salvar meu perfil
          </button>
        </form>
      )}
      {me && policy && (
        <>
          <p>
            Perfil: <strong>{me.username}</strong>
          </p>
          <details>
            <summary>Termos da alpha — {policy.termsVersion}</summary>
            <PolicyText />
            <p className="muted">
              Documento de produto para alpha fechada, sujeito à revisão
              jurídica antes do lançamento público.
            </p>
          </details>
          <details>
            <summary>Aviso de privacidade — {policy.privacyVersion}</summary>
            <PolicyText privacy />
            <p className="muted">
              No piloto Education atual, código e referências são revisados por
              pessoas. Judge e ranked permanecem bloqueados. Os dados da
              aplicação ficam no banco de desenvolvimento configurado para o
              piloto; a identidade usa Supabase Auth.
            </p>
          </details>
          {me.eligibility.reasons.includes('EMAIL_NOT_VERIFIED') && (
            <p className="preview-note">
              Confirme seu e-mail no Supabase e entre novamente.
            </p>
          )}
          {me.eligibility.reasons.includes('ACCOUNT_NOT_ACTIVE') ? (
            <p className="preview-note">
              Conta indisponível. O operador precisa verificar seu status.
            </p>
          ) : (
            <form
              className="connected-form"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                if (
                  ['over18', 'terms', 'privacy'].every((k) => f.get(k) === 'on')
                )
                  submit(() =>
                    api.request('/me/consents', 'POST', {
                      over18: true,
                      termsVersion: policy.termsVersion,
                      privacyVersion: policy.privacyVersion
                    })
                  );
              }}
            >
              <label className="signup-adult">
                <input type="checkbox" name="over18" required disabled={busy} />
                Declaro ter 18 anos ou mais.
              </label>
              <label className="signup-adult">
                <input type="checkbox" name="terms" required disabled={busy} />
                Li e aceito os Termos da alpha.
              </label>
              <label className="signup-adult">
                <input
                  type="checkbox"
                  name="privacy"
                  required
                  disabled={busy}
                />
                Li e aceito o Aviso de privacidade.
              </label>
              <button className="button primary" disabled={busy}>
                Aceitar e continuar
              </button>
            </form>
          )}
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => submit(async () => {})}
        >
          Atualizar perfil
        </button>
        <button
          className="button quiet"
          disabled={busy}
          onClick={() =>
            submit(async () => {
              const { error } = await auth.auth.signOut({ scope: 'local' });
              if (error) throw error;
            })
          }
        >
          Sair
        </button>
      </div>
    </section>
  );
}
