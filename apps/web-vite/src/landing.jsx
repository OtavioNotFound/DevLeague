import React from 'react';
import { HighlightedCode, ProductLink } from './ui.jsx';
import { challenges } from './practice-data.js';
import { loginHref } from './routes.js';

function PracticeVisual() {
  const problem = challenges[0];
  return <figure className="website-workspace" aria-label="Composição do desafio demonstrativo A conta da expedição">
    <div className="website-workspace-bar"><span>Prática / {problem.title}</span><span>JavaScript</span></div>
    <div className="website-workspace-body">
      <section><span className="website-tag">{problem.difficulty} · {problem.topics[0]}</span><h3>{problem.title}</h3><p>{problem.summary}</p><p className="website-example"><span>Exemplo do enunciado</span><code>{problem.examples[0][0]} → {problem.examples[0][1]}</code></p></section>
      <div className="website-code"><span>Seu raciocínio, em código</span><pre><HighlightedCode>{problem.starter}</HighlightedCode></pre><div className="website-save"><span>Rascunho pessoal</span><span>Salvar rascunho</span></div></div>
    </div>
    <figcaption>Exemplo da demonstração. O editor guarda seu texto; não executa nem avalia a solução.</figcaption>
  </figure>;
}
function EducationVisual() {
  return <figure className="website-classroom" aria-label="Composição ilustrativa de atividade e feedback">
    <div className="website-workspace-bar"><span>Exemplo de turma</span><span>Education</span></div>
    <section><p>Atividade de programação</p><h3>Transformando listas em resultados</h3><p>Leia as orientações, escreva sua solução e envie para revisão.</p><div className="website-feedback"><span>Feedback publicado pelo professor</span><p>Explique seu raciocínio e os casos que sua solução considera.</p></div></section>
    <figcaption>Composição ilustrativa do fluxo de atividade e revisão humana. Não representa uma turma real.</figcaption>
  </figure>;
}
const content = {
  practice: { title:'Uma ideia de cada vez.', description:'Encontre um desafio, entenda o problema e escreva sua solução. Salve um rascunho para continuar de onde parou.', href:'/practice', demo:'/practice?mode=preview', cta:'Abrir meus desafios', steps:[['Escolha um desafio','Busque por tema e dificuldade. Leia o enunciado, as restrições e os exemplos.'],['Escreva no seu ritmo','Use o Monaco ou o editor de texto acessível. Seu rascunho é separado de trabalhos da turma.'],['Salve e retome','Guarde o texto na sua conta e continue depois. Salvar não significa resolver o desafio.']] },
  education: {title:'Aprender também é trocar.', description:'Professores organizam a prática. Alunos encontram orientações, entregam seu trabalho e recebem feedback com contexto.', href:'/education', demo:'/education?mode=preview', cta:'Acessar minhas turmas', steps:[['Prepare a atividade','O professor cria um exercício ou projeto, define critérios e publica quando estiver pronto.'],['Construa e entregue','O aluno consulta as orientações, acompanha o prazo e envia sua solução ou referência de projeto.'],['Converse sobre o resultado','O professor revisa, salva o feedback privado e publica a avaliação para o aluno consultar.']] }
};
export function PublicProduct({ type, navigate }) {
  const product=content[type];
  return <article className="website-product">
    <header><p className="website-label">{type === 'practice' ? 'Prática individual · Standard' : 'Aprendizado em turma · Education'}</p><h1>{product.title}</h1><p>{product.description}</p><div className="website-actions"><ProductLink primary href={loginHref(product.href)} navigate={navigate}>{product.cta}</ProductLink><a href={product.demo} onClick={navigate}>Explorar demonstração</a></div></header>
    {type === 'practice' ? <PracticeVisual/> : <EducationVisual/>}
    <section className="website-journey" aria-label="Como funciona">{product.steps.map(([title,text],index)=><section key={title}><span>{index+1}</span><h2>{title}</h2><p>{text}</p></section>)}</section>
    {type === 'education' && <p className="website-access-note">Uma conta não cria vínculos automaticamente. O acesso às turmas depende da autorização da instituição e da matrícula do aluno.</p>}
  </article>;
}
export function Landing({navigate}) {
  return <article className="website-landing">
    <section className="website-hero" aria-labelledby="landing-title">
      <div><h1 id="landing-title">Seu código.<br/>Seu próximo nível.</h1><p>Do primeiro raciocínio ao feedback: um espaço para praticar programação e aprender em turma.</p><div className="website-actions"><ProductLink primary href={loginHref('/practice')} navigate={navigate}>Começar a praticar</ProductLink><a href="/home?mode=preview" onClick={navigate}>Explorar demonstração</a></div><p className="website-hero-note">Prática individual. Atividades em turma. Revisão por pessoas.</p></div>
      <PracticeVisual/>
    </section>
    <section className="website-purpose"><h2>Aprender exige espaço para tentar.</h2><p>Uma solução leva tempo. Uma entrega precisa de contexto. DevLeague reúne o lugar de escrever suas ideias e o acompanhamento de quem ensina, sem misturar rascunhos pessoais com trabalhos da turma.</p></section>
    <section className="website-path website-path--practice"><div><p className="website-label">Prática individual</p><h2>O próximo desafio.<br/>No seu ritmo.</h2><p>Explore temas e dificuldades, leia exemplos e salve seu raciocínio. Na volta, seu rascunho está pronto para continuar.</p><ProductLink href="/pratica" navigate={navigate}>Conhecer a prática</ProductLink></div><ol>{content.practice.steps.map(([title,text])=><li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol></section>
    <section className="website-path website-path--education"><div><p className="website-label">Education</p><h2>Da atividade à conversa que faz avançar.</h2><p>Turmas, exercícios e projetos com orientações claras, entregas e feedback publicado pelo professor.</p><ProductLink href="/ensino" navigate={navigate}>Conhecer Education</ProductLink></div><EducationVisual/></section>
    <section className="website-close"><h2>Abra espaço para<br/>a sua próxima ideia.</h2><div><p>Conheça os dois caminhos com exemplos fictícios, sem precisar entrar.</p><ProductLink href="/home?mode=preview" navigate={navigate} primary>Experimentar DevLeague</ProductLink></div></section>
  </article>;
}
