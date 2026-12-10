import React, { useEffect, useState } from 'react';
import { PracticeLink } from './standard.jsx';
import { useUnsavedWork } from './use-unsaved-work.js';
import { communityDemoKey, createCommunityDemoStore, demoPeople } from './community-demo.js';

const author = id => '@' + demoPeople.find(person => person.id === id).username;
function PostedBy({ item }) {
  return <p className="community-byline">{author(item.authorId)} <time dateTime={item.createdAt}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(item.createdAt))}</time></p>;
}
function PostText({ item }) {
  return <><p className="community-text">{item.body}</p>{item.code && <pre className="community-code"><code>{item.code}</code></pre>}</>;
}
export function Community({ navigate, preview }) {
  return preview ? <CommunityDemo/> : <section className="standard-pillar-page">
    <header className="library-heading"><h1>Comunidade</h1><p>Perguntas sobre código, respostas que ajudam a seguir.</p></header>
    <div className="pillar-introduction"><span className="pillar-symbol" aria-hidden="true">{'{ ? }'}</span><div><h2>Perguntas e respostas</h2><p>Conte o que você tentou, compartilhe uma dúvida e encontre outra forma de pensar sobre o problema.</p><p className="pillar-availability">Disponível em demonstração</p><PracticeLink primary href="/community?mode=preview" navigate={navigate}>Abrir demonstração da comunidade</PracticeLink></div></div>
    <p className="pillar-boundary">A conversa entre contas reais ainda não está disponível. Na demonstração, você usa identidades fictícias e os textos ficam apenas neste navegador. Seus rascunhos e trabalhos de turma não são compartilhados.</p>
  </section>;
}
function CommunityDemo() {
  const [store] = useState(() => createCommunityDemoStore({ getItem: key => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value), removeItem: key => localStorage.removeItem(key) }));
  const [actor, setActor] = useState(() => { try { return demoPeople.some(p => p.id === sessionStorage.getItem('devleague:community-person')) ? sessionStorage.getItem('devleague:community-person') : demoPeople[0].id; } catch { return demoPeople[0].id; } });
  const [data, setData] = useState(null), [error, setError] = useState(''), [selected, setSelected] = useState(null);
  const [title, setTitle] = useState(''), [body, setBody] = useState(''), [code, setCode] = useState(''), [replyBody, setReplyBody] = useState(''), [replyCode, setReplyCode] = useState('');
  const formId = React.useId();
  const dirty = Boolean(title || body || code || replyBody || replyCode);
  useUnsavedWork(dirty, 'Há texto ainda não publicado na demonstração. Sair e descartá-lo?');
  function refresh() { try { setData(store.load()); setError(''); } catch { setError('Não foi possível acessar os dados locais. Tente novamente ou reinicie a demonstração.'); } }
  useEffect(() => {
    const update = event => { if (!event.key || event.key === communityDemoKey) refresh(); };
    refresh(); window.addEventListener('storage', update); return () => window.removeEventListener('storage', update);
  }, [store]);
  function mutate(action) { try { action(); refresh(); return true; } catch (e) { setError(e.name === 'QuotaExceededError' || e.name === 'SecurityError' ? 'Não foi possível guardar o texto neste navegador. Confira as permissões de armazenamento e tente novamente.' : e.message || 'Não foi possível guardar o texto neste navegador. Tente novamente.'); return false; } }
  function choose(id) {
    if (dirty && !window.confirm('Descartar o texto ainda não publicado na demonstração?')) return false;
    setSelected(id); setTitle(''); setBody(''); setCode(''); setReplyBody(''); setReplyCode(''); setError(''); return true;
  }
  const question = data?.questions.find(q => q.id === selected);
  return <section className="community-page">
    <header className="library-heading"><h1>Comunidade</h1><p>Faça uma pergunta, responda e destaque o que ajudou.</p></header>
    <div className="community-demo-bar"><div><strong>Demonstração local</strong><p>Identidades fictícias. Os textos ficam neste navegador; não são publicados para contas reais.</p></div><label>Participar como<select aria-label="Identidade da demonstração" value={actor} onChange={event => { const next = event.target.value; if (!choose(null)) return; setActor(next); try { sessionStorage.setItem('devleague:community-person', next); } catch { /* Identity still works in this tab. */ } }}>{demoPeople.map(p => <option key={p.id} value={p.id}>@{p.username}</option>)}</select></label></div>
    {error && <div className="standard-recovery"><p role="alert">{error}</p><button className="button secondary" onClick={refresh}>Tentar novamente</button></div>}
    {!data && !error && <p role="status">Carregando demonstração…</p>}
    {data && <div className="community-layout"><aside className="community-questions" aria-label="Perguntas da demonstração"><button className="button secondary" onClick={() => choose(null)}>Nova pergunta</button>{data.questions.length ? <ul>{data.questions.map(q => <li key={q.id}><button aria-pressed={q.id === selected} onClick={() => choose(q.id)}><strong>{q.title}</strong><span>{q.replies.length} {q.replies.length === 1 ? 'resposta' : 'respostas'}{q.helpfulId ? ' · Resposta útil' : ''}</span></button></li>)}</ul> : <p className="pillar-boundary">Nenhuma pergunta nesta demonstração. Escreva a primeira dúvida.</p>}</aside>
      <div className="community-thread">{question ? <>
        <article><h2>{question.title}</h2><PostedBy item={question}/><PostText item={question}/></article>
        <section aria-label="Respostas"><h3>Respostas</h3>{question.replies.length ? <ul className="community-replies">{question.replies.map(reply => <li key={reply.id} data-helpful={question.helpfulId === reply.id}><PostedBy item={reply}/><PostText item={reply}/>{question.helpfulId === reply.id && <p className="community-helpful">Resposta útil para quem perguntou</p>}{question.authorId === actor && reply.authorId !== actor && <button className="button quiet" aria-pressed={question.helpfulId === reply.id} onClick={() => mutate(() => store.helpful(actor, question.id, reply.id))}>{question.helpfulId === reply.id ? 'Desmarcar resposta útil' : 'Marcar como útil'}</button>}</li>)}</ul> : <p className="pillar-boundary">Ainda não há respostas. Use a outra identidade demonstrativa para responder.</p>}</section>
        <form onSubmit={event => { event.preventDefault(); if (mutate(() => store.reply(actor, question.id, replyBody, replyCode))) { setReplyBody(''); setReplyCode(''); } }}><h3>Sua resposta</h3><div className="community-field"><label htmlFor={formId + '-reply'}>Resposta</label><textarea id={formId + '-reply'} required maxLength={4000} value={replyBody} onChange={e => setReplyBody(e.target.value)}/></div><details><summary>Adicionar código à resposta (opcional)</summary><div className="community-field"><label htmlFor={formId + '-reply-code'}>Código da resposta</label><textarea id={formId + '-reply-code'} maxLength={6000} value={replyCode} onChange={e => setReplyCode(e.target.value)} spellCheck={false}/></div></details><button className="button primary">Responder na demonstração</button></form>
      </> : <form onSubmit={event => { event.preventDefault(); let id; if (mutate(() => { id = store.ask(actor, title, body, code); })) { setSelected(id); setTitle(''); setBody(''); setCode(''); } }}><h2>Nova pergunta</h2><label>Título<input required maxLength={140} value={title} onChange={e => setTitle(e.target.value)} placeholder="Qual é a sua dúvida?"/></label><div className="community-field"><label htmlFor={formId + '-body'}>Contexto da pergunta</label><textarea id={formId + '-body'} required maxLength={4000} value={body} onChange={e => setBody(e.target.value)} placeholder="Explique o que tentou e onde encontrou dificuldade."/></div><details><summary>Adicionar código à pergunta (opcional)</summary><div className="community-field"><label htmlFor={formId + '-code'}>Código da pergunta</label><textarea id={formId + '-code'} maxLength={6000} value={code} onChange={e => setCode(e.target.value)} spellCheck={false}/></div></details><p className="pillar-boundary">Publique apenas o texto que deseja compartilhar nesta demonstração. O código é exibido como texto e não é executado.</p><button className="button primary">Publicar na demonstração</button></form>}</div>
    </div>}
    <footer className="community-footer"><p>Abra outra aba desta demonstração e escolha a outra identidade para experimentar a conversa.</p><button className="button quiet" onClick={() => { if (window.confirm('Apagar todas as perguntas e respostas locais desta demonstração?')) mutate(() => { store.clear(); setSelected(null); setTitle(''); setBody(''); setCode(''); setReplyBody(''); setReplyCode(''); }); }}>Reiniciar demonstração</button></footer>
  </section>;
}
