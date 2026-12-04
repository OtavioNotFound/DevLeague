import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Brand } from './brand';
import { LandingChallenge } from './landing-challenge';
import { demoProblems } from '../lib/demo-data';
import { DifficultyBadge } from './ui';
import { SiteMotion } from './site-motion';

export default function LandingPage() {
  return <div className="site"><SiteMotion />
    <header className="site-nav"><Brand /><nav aria-label="Navegação principal"><Link href="#como-funciona">Como funciona</Link><Link href="#desafios">Desafios</Link><Link href="/demo/x1">Experimentar X1</Link><Link href="/schools">Escolas</Link></nav><Link className="button secondary" href="/login">Entrar <ArrowRight size={16} /></Link></header>
    <main>
      <section className="site-hero" aria-labelledby="hero-title">
        <div className="site-hero-intro"><h1 id="hero-title">Seu código.<br />Seu próximo nível.</h1><div className="site-hero-description"><p>Um problema. Dois devs. Dez minutos.<br />Pratique programação e leve sua lógica para o X1.</p><Link className="button primary large" href="/signup">Começar a jogar <ArrowRight size={19} /></Link><Link className="quiet-link" href="/demo">Experimentar sem conta <ChevronRight size={16} /></Link></div></div>
        <LandingChallenge />
        <div className="site-language-row"><span>Você escolhe a linguagem.</span><div><span>Python</span><span>JavaScript</span><span>TypeScript</span><span>Lua</span><span>C++ experimental</span></div></div>
      </section>
      <section className="site-flow" id="como-funciona" aria-labelledby="flow-title">
        <div className="site-section-heading"><h2 id="flow-title">Da primeira linha<br />à próxima partida.</h2><p>Comece no seu ritmo. Quando estiver pronto, encontre alguém para resolver o mesmo problema.</p></div>
        <div className="site-flow-grid">
          <article><div className="flow-fragment" data-ui><span>Modo de jogo</span><strong>Treino individual</strong><Link href="/demo">Abrir um desafio <ArrowRight size={16} /></Link></div><h3>Aqueça sua lógica.</h3><p>Leia o enunciado, escreva sua solução e teste os exemplos no navegador.</p></article>
          <article><div className="flow-fragment" data-ui><span>Partida X1</span><div className="flow-versus"><b>Você</b><span>×</span><b>Seu rival</b></div><span>O mesmo desafio. O mesmo tempo.</span></div><h3>Encontre seu ritmo.</h3><p>Dois participantes recebem o mesmo problema e escolhem suas próprias linguagens.</p></article>
          <article><div className="flow-fragment" data-ui><span>Validação de exemplo</span><strong className="example-accepted"><Check size={24} /> Saída correta</strong><span>Compare, ajuste e tente novamente.</span></div><h3>Evolua a cada tentativa.</h3><p>Veja o resultado da sua solução e use o que aprendeu no próximo desafio.</p></article>
        </div>
      </section>
      <section className="site-catalog" id="desafios" aria-labelledby="catalog-title">
        <div className="site-section-heading"><h2 id="catalog-title">Pequenos desafios.<br />Grandes descobertas.</h2><div><p>Arrays, strings e grafos. Cada problema é uma chance de pensar de outro jeito.</p><Link className="quiet-link" href="/practice">Explorar os desafios <ArrowRight size={18} /></Link></div></div>
        <div className="site-problem-list" data-ui>{demoProblems.map((problem) => <Link key={problem.id} href={problem.id === demoProblems[0]!.id ? '/demo' : '/practice'}><span><strong>{problem.title}</strong><small>{problem.categories.join(' · ')}</small></span><DifficultyBadge value={problem.difficulty} /><ArrowRight size={20} /></Link>)}</div>
      </section>
      <section className="site-faq" aria-labelledby="faq-title"><h2 id="faq-title">Antes de dar play.</h2><div>
        <details name="faq"><summary>Preciso saber muito para começar?</summary><p>Comece pelos problemas fáceis e pratique sozinho. Os enunciados estão em português, com exemplos de entrada e saída.</p></details>
        <details name="faq"><summary>Posso testar sem criar conta?</summary><p>Sim. O treino de demonstração funciona sem login. Você também pode experimentar o X1 de demonstração antes de se cadastrar.</p></details>
        <details name="faq"><summary>Como funciona uma partida X1?</summary><p>Dois devs recebem o mesmo desafio e têm dez minutos para resolver. Cada um escolhe sua linguagem. A demonstração e as partidas casuais não alteram o rating.</p></details>
        <details name="faq"><summary>Quais linguagens posso usar?</summary><p>Python, JavaScript, TypeScript e Lua no treino do navegador. C++ está em fase experimental e depende da configuração da plataforma.</p></details>
        <details name="faq"><summary>Quem pode participar?</summary><p>A alpha atual é restrita a participantes com 18 anos ou mais. Confira os termos antes de criar sua conta.</p></details>
      </div></section>
      <section className="site-close"><h2>A próxima solução<br />pode ser a sua.</h2><div><p>Abra o editor. Teste uma ideia.<br />O primeiro passo é uma linha de código.</p><Link className="button primary large" href="/demo">Resolver meu primeiro desafio <ArrowRight size={18} /></Link></div></section>
    </main>
    <footer className="site-footer"><Brand /><p>Um lugar para pensar em código.</p><nav aria-label="Links do site"><Link href="/schools">Escolas</Link><Link href="/terms">Termos de uso</Link><Link href="/privacy">Privacidade</Link><a href="https://github.com/OtavioNotFound/DevLeague" target="_blank" rel="noreferrer">GitHub <ArrowRight size={14} /></a></nav></footer>
  </div>;
}
