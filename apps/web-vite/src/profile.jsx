import React from 'react';
import { useAccountProfile } from './account-setup.jsx';
import { PracticeLink } from './standard.jsx';
export function Profile({ navigate, preview }) {
  const me = useAccountProfile();
  return <section className="standard-profile"><header className="library-heading"><h1>Meu perfil</h1><p>Sua identidade no DevLeague.</p></header><div className="profile-identity"><span aria-hidden="true">{preview ? 'D' : me?.username?.slice(0, 2).toUpperCase() || 'D'}</span><div><h2>{preview ? 'Perfil de demonstração' : '@' + me.username}</h2><p>{preview ? 'Identidade fictícia, separada da sua conta.' : me.status === 'ACTIVE' ? 'Conta ativa' : 'Conta indisponível'}</p></div></div><p className="pillar-boundary">{preview ? 'As identidades da comunidade demonstrativa são escolhidas dentro da própria demonstração.' : 'Seu nome de usuário identifica sua conta. Seus rascunhos e trabalhos de turma permanecem privados; não há publicação automática.'}</p><div className="profile-links"><PracticeLink href="/practice?draft=with" navigate={navigate}>Meus rascunhos</PracticeLink><PracticeLink href="/community" navigate={navigate}>Conhecer a comunidade</PracticeLink></div></section>;
}
