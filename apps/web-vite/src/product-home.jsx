import { orderActivities, activityDeadline } from './activity-presentation.js';
import React, { useEffect, useMemo, useState } from 'react';
import { AuthenticatedArea } from './education-connected.jsx';
import { createEducationApi, errorMessage } from './education-api.js';
import { createPracticeApi } from './practice-api.js';
import { useEducationDemo } from './education-demo-state.jsx';
import { useAppSession } from './app-session.jsx';
import { practiceDrafts } from './practice-drafts.js';
import { challenges } from './practice-data.js';
import { homeDrafts, loadHomeEducation } from './home-data.js';
import { productHref } from './app-shell.jsx';

const homeMessage = error => error.name === 'TimeoutError' || error.name === 'AbortError' ? 'A consulta demorou mais que o esperado. Confira a conexão e tente atualizar.' : errorMessage(error);

function HomeContent({ preview, practice, education, navigate, refresh }) {
  const draft = practice.drafts?.[0];
  const problem = draft?.problem || practice.catalog?.[0];
  const href = problem ? `/practice/${problem.id}${draft?.language ? '?language=' + draft.language : ''}` : '/practice';
  const institutional = education.value;
  const activities = orderActivities(institutional?.activities || [], item => item.stateCode).slice(0,3);
  const teacher = institutional?.membership?.role === 'TEACHER';
  const attention = (institutional?.activities || []).filter(item => item.stateCode === (teacher ? 'draft' : 'pending'));
  const next = orderActivities(attention, item => item.stateCode)[0];
  function educationHref(view, activity) {
    const params = new URLSearchParams({ educationView: view });
    if (institutional?.membership?.organizationId) params.set('organization', institutional.membership.organizationId);
    if (institutional?.classroom?.classroomId) params.set('classroom', institutional.classroom.classroomId);
    if (activity) params.set('activity', activity);
    return productHref('/education?' + params, preview);
  }
  return <section className="unified-home">
    <header className="home-heading"><p className="kicker">Seu espaço de aprendizagem</p><h1>Qual é o próximo passo?</h1><p className="lead">Uma ideia para praticar. Uma atividade para continuar.<br className="home-desktop-break" /> Escolha por onde seguir hoje.</p></header>
    <div className="home-primary-grid">
      <section className="home-practice" aria-labelledby="home-practice-title">
        <p className="kicker">Prática individual</p>
        <h2 id="home-practice-title">{draft ? 'Sua ideia continua aqui.' : 'Comece com um desafio.'}</h2>
        {practice.loading ? <p role="status">Consultando catálogo e rascunhos…</p> : practice.error ? <div className="home-recovery"><p role="alert">{practice.error}</p><button className="button secondary" onClick={refresh}>Tentar novamente</button></div> : <>
          <p className="home-problem-title">{problem?.title || 'Seu catálogo ainda está vazio.'}</p>
          <p className="muted">{draft ? `Rascunho ${preview ? 'neste navegador' : 'na sua conta'} · ${draft.language || 'JavaScript'}` : 'Leia o enunciado, escreva uma solução e salve para retomar depois.'}</p>
          <a className="button primary" href={productHref(href,preview)} onClick={navigate}>{draft ? 'Continuar rascunho' : 'Escolher um desafio'} <span aria-hidden="true">→</span></a>
        </>}
        <p className="home-footnote">Salvar guarda seu texto. Não executa nem avalia o código.</p>
      </section>
      <section className="home-education" aria-labelledby="home-education-title">
        <p className="kicker">Aprendizado em turma</p>
        <h2 id="home-education-title">{teacher ? 'Prepare a próxima aula.' : 'Seu espaço na turma.'}</h2>
        {education.loading ? <p role="status">Consultando seus vínculos…</p> : education.error ? <div className="home-recovery"><p role="alert">{education.error}</p><button className="button secondary" onClick={refresh}>Atualizar vínculos</button></div> : <>
          <p className="home-problem-title">{institutional?.classroom?.name || 'Tudo começa com uma turma.'}</p>
          {attention.length > 0 && <p className="home-attention">{attention.length} {teacher ? attention.length === 1 ? 'atividade em rascunho' : 'atividades em rascunho' : attention.length === 1 ? 'atividade para entregar' : 'atividades para entregar'}</p>}<p className="muted">{institutional?.membership ? teacher ? institutional.reviews === null ? 'Abra uma atividade para consultar entregas e publicar seu feedback.' : `${institutional.reviews} entregas aguardando feedback nesta turma.` : 'Atividades, entregas e feedback de quem acompanha você.' : 'Seu vínculo é definido pela instituição. Sem vínculo, a prática individual continua disponível.'}</p>
          <a className="button secondary" href={educationHref(next ? 'activities' : teacher ? 'reviews' : 'activities', next?.id)} onClick={navigate}>{next ? teacher ? 'Continuar preparação' : 'Continuar atividade' : teacher ? 'Revisar entregas' : 'Abrir Education'} <span aria-hidden="true">→</span></a>
        </>}
        <p className="home-footnote">{teacher ? 'Feedback e notas são publicados pelo professor.' : 'Trabalhos da turma ficam separados dos rascunhos pessoais.'}</p>
      </section>
    </div>
    <div className="home-secondary-grid">
      <section aria-labelledby="home-drafts-title"><div className="home-section-title"><h2 id="home-drafts-title">Rascunhos pessoais</h2><a href={productHref('/dashboard',preview)} onClick={navigate}>Minha prática <span aria-hidden="true">↗</span></a></div>
        {practice.loading ? <p className="home-empty">Carregando seus rascunhos…</p> : practice.error ? <p className="home-empty">Rascunhos indisponíveis. Tente atualizar antes de concluir que não há texto salvo.</p> : practice.drafts?.length ? <ul className="home-work-list">{practice.drafts.slice(0,3).map(item => <li key={item.problem.id + item.language}><a href={productHref(`/practice/${item.problem.id}?language=${item.language || 'javascript'}`,preview)} onClick={navigate}><span><strong>{item.problem.title}</strong><small>{item.language || 'JavaScript'} · {preview ? 'Neste navegador' : 'Na sua conta'}</small></span><span aria-hidden="true">→</span></a></li>)}</ul> : <p className="home-empty">Ainda não há rascunhos salvos.<br />Ao salvar uma solução, ela aparece aqui.</p>}
      </section>
      <section aria-labelledby="home-activities-title"><div className="home-section-title"><h2 id="home-activities-title">Na sua turma</h2><a href={educationHref('activities')} onClick={navigate}>Ver atividades <span aria-hidden="true">↗</span></a></div>
        {education.loading ? <p className="home-empty">Consultando atividades…</p> : education.error ? <p className="home-empty">Não foi possível consultar as atividades. Atualize os vínculos para tentar novamente.</p> : activities.length ? <><p className="home-scope">{institutional.classroom.name} · {teacher ? 'Professor' : 'Aluno'}</p><ul className="home-work-list">{activities.map(item => <li key={item.id}><a href={educationHref('activities',item.id)} onClick={navigate}><span><strong>{item.title}</strong><small>{item.state}{item.deadline ? ' · ' + activityDeadline(item.deadline, item.stateCode !== 'pending') : ''}</small></span><span aria-hidden="true">→</span></a></li>)}</ul></> : <p className="home-empty">Nenhuma atividade disponível nesta turma.<br />Você pode continuar praticando por conta própria.</p>}
      </section>
    </div>
    <p className="home-data-note">{preview ? 'Demonstração com perfis fictícios. Education permanece nesta sessão e reinicia ao recarregar; rascunhos Standard ficam neste navegador.' : 'Mostrando a primeira turma disponível para sua conta. Para escolher outra turma, abra Education.'}</p>
  </section>;
}
function DemoHome({ navigate }) {
  const { data, role } = useEducationDemo();
  const drafts = practiceDrafts.list().filter(item => item.savedAt).map(item => ({ ...item, problem:item.challenge }));
  const teacher = role === 'teacher';
  const activities = data.assignments.filter(item => teacher || item.publishedAt).map(item => ({ id:item.assignmentId, title:item.title, deadline:item.configuration.deadline, stateCode: teacher ? item.publishedAt ? 'published' : 'draft' : data.work[item.assignmentId]?.feedback?.published ? 'feedback' : data.work[item.assignmentId]?.submission ? 'submitted' : 'pending', state:!item.publishedAt ? 'Rascunho' : data.work[item.assignmentId]?.feedback?.published ? 'Feedback disponível' : data.work[item.assignmentId]?.submission ? 'Aguardando revisão' : 'Publicada' }));
  const reviews = data.assignments.reduce((count,item) => count + (data.work[item.assignmentId]?.submission && !data.work[item.assignmentId]?.feedback?.published ? 1 : 0) + (data.work[item.assignmentId]?.extraReviews || []).filter(review => !review.feedback?.releasedAt).length,0);
  return <HomeContent preview navigate={navigate} practice={{ catalog:challenges, drafts }} education={{ value:{ membership:{ role:teacher ? 'TEACHER' : 'STUDENT' }, classroom:data.classrooms[0], activities, reviews } }} />;
}
function ConnectedHome({ navigate }) {
  const { auth, session } = useAppSession();
  const [practice,setPractice] = useState({loading:true}), [education,setEducation] = useState({loading:true}), [attempt,retry] = useState(0);
  const options = useMemo(() => ({ baseUrl:import.meta.env.VITE_API_BASE_URL || '/api/v1', fetcher:(url,init) => fetch(url,{...init,signal:AbortSignal.timeout(15000)}), getToken:async () => { const { data } = await auth.auth.getSession(); return data.session?.user.id === session.user.id ? data.session.access_token : null; } }),[auth,session.user.id]);
  useEffect(() => {
    let active=true;
    setPractice({loading:true}); setEducation({loading:true});
    const api=createPracticeApi(options);
    Promise.all([api.catalog(),api.drafts()]).then(([catalog,drafts]) => { if(active) setPractice({catalog,drafts:homeDrafts(catalog,drafts)}); }).catch(error => { if(active) setPractice({error:homeMessage(error)}); });
    loadHomeEducation(createEducationApi(options)).then(value => { if(active) setEducation({value}); }).catch(error => { if(active) setEducation({error:homeMessage(error)}); });
    return () => {active=false;};
  },[options,attempt]);
  return <HomeContent navigate={navigate} practice={practice} education={education} refresh={() => retry(value => value+1)} />;
}
export function ProductHome({ navigate }) {
  return new URLSearchParams(location.search).get('mode') === 'preview' ? <DemoHome navigate={navigate} /> : <AuthenticatedArea render={(_auth,id) => <ConnectedHome key={id} navigate={navigate} />} />;
}
