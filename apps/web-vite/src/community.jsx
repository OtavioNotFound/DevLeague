import React, { useEffect, useRef, useState } from 'react';
import { PracticeLink } from './standard.jsx';
import { useUnsavedWork } from './use-unsaved-work.js';
import { communityDemoKey, createCommunityDemoStore, demoPeople, filterCommunityQuestions } from './community-demo.js';
import communityArt from './assets/activity-center/art-community.svg';

const author = id => '@' + demoPeople.find(person => person.id === id).username;
function PostedBy({ item }) {
  return <p className="community-byline">{author(item.authorId)} <time dateTime={item.createdAt}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(item.createdAt))}</time></p>;
}
function PostText({ item }) {
  return <><p className="community-text">{item.body}</p>{item.code && <pre className="community-code"><code>{item.code}</code></pre>}</>;
}
export function Community({ navigate, preview }) {
  if (preview) return <CommunityDemo/>;
  return <section className="standard-pillar-page standard-availability">
    <header className="library-heading"><h1>Comunidade</h1><p>Perguntas sobre código, respostas que ajudam a seguir.</p></header>
    <div className="availability-panel"><div><p className="presentation-eyebrow">Perguntas e respostas</p><h2>Outra forma de pensar sobre código.</h2><p>Experimente uma conversa local: faça uma pergunta, responda e destaque o que ajudou.</p><p className="pillar-availability">Disponível em demonstração</p><PracticeLink primary href="/community?mode=preview" navigate={navigate}>Abrir demonstração da comunidade</PracticeLink></div><img src={communityArt} alt="" aria-hidden="true" width="152" height="90"/></div>
    <p className="pillar-boundary">A conversa entre contas reais ainda não está disponível. A demonstração usa identidades fictícias e armazena os textos apenas neste navegador. Seus rascunhos e trabalhos de turma não são compartilhados.</p>
  </section>;
}

function CommunityDemo() {
  const [store] = useState(() => createCommunityDemoStore({ getItem: key => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value), removeItem: key => localStorage.removeItem(key) }));
  const [actor, setActor] = useState(() => { try { return demoPeople.some(p => p.id === sessionStorage.getItem('devleague:community-person')) ? sessionStorage.getItem('devleague:community-person') : demoPeople[0].id; } catch { return demoPeople[0].id; } });
  const [data, setData] = useState(null), [error, setError] = useState(''), [selected, setSelected] = useState(null), [composing, setComposing] = useState(false);
  const [title, setTitle] = useState(''), [body, setBody] = useState(''), [code, setCode] = useState(''), [replyBody, setReplyBody] = useState(''), [replyCode, setReplyCode] = useState('');
  const [query, setQuery] = useState(''), [status, setStatus] = useState('');
  const formId = React.useId(), titleField = useRef(null), threadHeading = useRef(null), newQuestion = useRef(null), focusRequested = useRef(false);
  const dirty = Boolean(title || body || code || replyBody || replyCode);
  useUnsavedWork(dirty, 'Há texto ainda não publicado na demonstração. Sair e descartá-lo?');
  function refresh() { try { setData(store.load()); setError(''); } catch { setError('Não foi possível acessar os dados locais. Tente novamente ou reinicie a demonstração.'); } }
  useEffect(() => {
    const update = event => { if (!event.key || event.key === communityDemoKey) refresh(); };
    refresh(); window.addEventListener('storage', update); return () => window.removeEventListener('storage', update);
  }, [store]);
  useEffect(() => {
    if (!focusRequested.current) return;
    (composing ? titleField.current : selected ? threadHeading.current : newQuestion.current)?.focus();
    focusRequested.current = false;
  }, [composing, selected]);
  function mutate(action) { try { action(); refresh(); return true; } catch (e) { setError(e.name === 'QuotaExceededError' || e.name === 'SecurityError' ? 'Não foi possível guardar o texto neste navegador. Confira as permissões de armazenamento e tente novamente.' : e.message || 'Não foi possível guardar o texto neste navegador. Tente novamente.'); return false; } }
  function clearText() { setTitle(''); setBody(''); setCode(''); setReplyBody(''); setReplyCode(''); }
  function choose(id, compose = false) {
    if (dirty && !window.confirm('Descartar o texto ainda não publicado na demonstração?')) return false;
    focusRequested.current = true; setSelected(id); setComposing(compose); clearText(); setError(''); return true;
  }
  const question = data?.questions.find(q => q.id === selected);
  const questions = filterCommunityQuestions(data?.questions || [], { query, status });
  return <section className="community-page community-discussions">
    <header className="presentation-heading"><div><p className="presentation-eyebrow">Troque ideias sobre código</p><h1>Comunidade</h1></div>{composing ? <button className="button secondary" onClick={() => choose(null)}>Voltar às perguntas</button> : <button ref={newQuestion} className="button primary" disabled={!data} onClick={() => choose(null, true)}>Nova pergunta</button>}</header>
    <div className="community-demo-bar"><p><strong>Demonstração local</strong><span>Identidades fictícias · textos apenas neste navegador.</span></p><label>Identidade da demonstração<select aria-label="Identidade da demonstração" value={actor} onChange={event => { const next = event.target.value; if (!choose(null)) return; setActor(next); try { sessionStorage.setItem('devleague:community-person', next); } catch { /* Identity still works in this tab. */ } }}>{demoPeople.map(p => <option key={p.id} value={p.id}>@{p.username}</option>)}</select></label></div>
    {error && <div className="standard-recovery"><p role="alert">{error}</p><button className="button secondary" onClick={refresh}>Tentar novamente</button></div>}
    {!data && !error && <p role="status">Carregando demonstração…</p>}
    {data && !question && !composing && <section className="community-questions" aria-label="Perguntas da demonstração">
      {data.questions.length > 0 && <><div className="community-search"><label>Buscar perguntas<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Busque por título ou contexto"/></label><label>Filtrar perguntas<select aria-label="Filtrar perguntas" value={status} onChange={event => setStatus(event.target.value)}><option value="">Todas as perguntas</option><option value="unanswered">Sem resposta</option><option value="helpful">Com resposta útil</option></select></label></div><p className="community-result-count" role="status">{questions.length} de {data.questions.length} {data.questions.length === 1 ? 'pergunta' : 'perguntas'}</p></>}
      {questions.length ? <ul>{questions.map(q => <li key={q.id}><button onClick={() => choose(q.id)}><span className="discussion-symbol" aria-hidden="true">?</span><span className="discussion-summary"><strong>{q.title}</strong><span>{author(q.authorId)} <span aria-hidden="true">·</span> <time dateTime={q.createdAt}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(q.createdAt))}</time></span></span><span className="discussion-state"><span>{q.replies.length} {q.replies.length === 1 ? 'resposta' : 'respostas'}</span>{q.helpfulId && <span className="discussion-helpful">Resposta útil</span>}</span><span className="discussion-open">Abrir <span aria-hidden="true">↗</span></span></button></li>)}</ul> : <div className="community-empty"><img src={communityArt} width="152" height="90" alt="" aria-hidden="true"/><h2>{data.questions.length ? 'Nenhuma pergunta encontrada.' : 'Uma boa pergunta abre caminhos.'}</h2><p>{data.questions.length ? 'Tente outro termo ou altere o filtro.' : 'Esta demonstração começa sem conversas prontas. Traga uma dúvida sobre código e experimente responder em outra aba.'}</p>{data.questions.length ? <button className="button secondary" onClick={() => { setQuery(''); setStatus(''); }}>Limpar filtros</button> : <p className="community-empty-hint">Use Nova pergunta para começar.</p>}</div>}
    </section>}
    {data && composing && <div className="community-thread community-compose"><form onSubmit={event => { event.preventDefault(); let id; if (mutate(() => { id = store.ask(actor, title, body, code); })) { focusRequested.current = true; setSelected(id); setComposing(false); clearText(); } }}><div><p className="presentation-eyebrow">Pergunta na demonstração</p><h2>O que você está tentando entender?</h2></div><label>Título<input ref={titleField} required maxLength={140} value={title} onChange={e => setTitle(e.target.value)} placeholder="Qual é a sua dúvida?"/></label><div className="community-field"><label htmlFor={formId + '-body'}>Contexto da pergunta</label><textarea id={formId + '-body'} required maxLength={4000} value={body} onChange={e => setBody(e.target.value)} placeholder="Explique o que tentou e onde encontrou dificuldade."/></div><details><summary>Adicionar código à pergunta (opcional)</summary><div className="community-field"><label htmlFor={formId + '-code'}>Código da pergunta</label><textarea id={formId + '-code'} maxLength={6000} value={code} onChange={e => setCode(e.target.value)} spellCheck={false}/></div></details><p className="pillar-boundary">O texto fica apenas nesta demonstração local. Código é exibido como texto; não será executado.</p><button className="button primary">Publicar na demonstração</button></form></div>}
    {question && <div className="community-thread community-conversation"><button className="button quiet discussion-back" onClick={() => choose(null)}>← Todas as perguntas</button><article><p className="presentation-eyebrow">Pergunta · demonstração local</p><h2 ref={threadHeading} tabIndex={-1}>{question.title}</h2><PostedBy item={question}/><PostText item={question}/></article><section aria-label="Respostas"><div className="community-reply-heading"><h3>Respostas</h3><span>{question.replies.length} {question.replies.length === 1 ? 'resposta' : 'respostas'}</span></div>{question.replies.length ? <ul className="community-replies">{question.replies.map(reply => <li key={reply.id} data-helpful={question.helpfulId === reply.id}><PostedBy item={reply}/><PostText item={reply}/>{question.helpfulId === reply.id && <p className="community-helpful">Resposta útil para quem perguntou</p>}{question.authorId === actor && reply.authorId !== actor && <button className="button quiet" aria-pressed={question.helpfulId === reply.id} onClick={() => mutate(() => store.helpful(actor, question.id, reply.id))}>{question.helpfulId === reply.id ? 'Desmarcar resposta útil' : 'Marcar como útil'}</button>}</li>)}</ul> : <p className="pillar-boundary">Ainda não há respostas. Use a outra identidade demonstrativa para responder.</p>}</section><form onSubmit={event => { event.preventDefault(); if (mutate(() => store.reply(actor, question.id, replyBody, replyCode))) { setReplyBody(''); setReplyCode(''); } }}><h3>Sua resposta</h3><div className="community-field"><label htmlFor={formId + '-reply'}>Resposta</label><textarea id={formId + '-reply'} required maxLength={4000} value={replyBody} onChange={e => setReplyBody(e.target.value)}/></div><details><summary>Adicionar código à resposta (opcional)</summary><div className="community-field"><label htmlFor={formId + '-reply-code'}>Código da resposta</label><textarea id={formId + '-reply-code'} maxLength={6000} value={replyCode} onChange={e => setReplyCode(e.target.value)} spellCheck={false}/></div></details><button className="button primary">Responder na demonstração</button></form></div>}
    <footer className="community-footer"><p>Para conversar na demonstração, abra outra aba e escolha a outra identidade. Contas reais não recebem estes textos.</p><button className="button quiet" onClick={() => { if (window.confirm('Apagar todas as perguntas e respostas locais desta demonstração?')) mutate(() => { store.clear(); setSelected(null); setComposing(false); clearText(); }); }}>Reiniciar demonstração</button></footer>
  </section>;
}
