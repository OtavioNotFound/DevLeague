import React from 'react';
import { Brand, HighlightedCode, ProductLink } from './ui.jsx';

const example = `// Uma ideia ganha forma com a prática.
function proximoNivel(conhecimento) {
  return conhecimento + 1;
}

const aprendizado = proximoNivel(0);`;

export function Landing({ navigate }) {
  return (
    <article className="landing">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="hero-intro">
          <h1 id="landing-title">
            Seu código.
            <br />
            Seu próximo nível.
          </h1>
          <div className="hero-copy">
            <p>
              Aprenda programando. Compartilhe o que sabe. Transforme prática em
              evolução, com espaço para ensinar, avaliar e construir.
            </p>
            <ProductLink href="/home" navigate={navigate} primary>
              Entrar no DevLeague
            </ProductLink>
            <a className="quiet-link" href="/home?mode=preview" onClick={navigate}>
              Explorar demonstração
            </a>
          </div>
        </div>
        <div className="learning-preview">
          <div className="learning-copy">
            <p className="kicker">Da primeira linha ao feedback</p>
            <h2>
              Código se aprende
              <br />
              com contexto.
            </h2>
            <p>
              Uma atividade, uma entrega e uma conversa sobre o que pode
              melhorar.
            </p>
            <span className="preview-caption">
              Ilustração do fluxo Education · revisão humana
            </span>
          </div>
          <div className="learning-code">
            <div className="code-toolbar">
              <span>pratica.js</span>
              <span>JavaScript</span>
            </div>
            <pre>
              <HighlightedCode>{example}</HighlightedCode>
            </pre>
            <div className="code-footnote">
              <span className="small-dot" aria-hidden="true" />
              Escreva. Entregue. Receba feedback.
            </div>
          </div>
        </div>
      </section>
      <section className="product-section" aria-labelledby="products-title">
        <div className="editorial-heading">
          <h2 id="products-title">
            Diferentes caminhos.
            <br />A mesma vontade de evoluir.
          </h2>
          <p>
            Da sala de aula à avaliação técnica, o código é o ponto de partida.
            Escolha o espaço que faz sentido para você.
          </p>
        </div>
        <div className="product-paths">
          <section>
            <span className="product-name">Education</span>
            <h3>Ensinar é acompanhar.</h3>
            <p>
              Turmas, atividades de programação, entregas e feedback.
              Professores e alunos com clareza sobre o próximo passo.
            </p>
            <ProductLink href="/education" navigate={navigate}>
              Abrir Education
            </ProductLink>
          </section>
          <section>
            <span className="product-name">Talent</span>
            <h3>Avaliar é entender.</h3>
            <p>
              Avaliações técnicas com critérios visíveis, participação
              consentida e revisão humana. Sem atalhos para definir competência.
            </p>
            <ProductLink href="/talent" navigate={navigate}>
              Abrir Talent
            </ProductLink>
          </section>
          <section>
            <span className="product-name">Platform API</span>
            <h3>Construir é conectar.</h3>
            <p>
              Documentação, exemplos em JavaScript e um playground simulado para
              explorar os contratos da plataforma.
            </p>
            <ProductLink href="/developers" navigate={navigate}>
              Para desenvolvedores
            </ProductLink>
          </section>
        </div>
      </section>
      <section className="arena-line">
        <div>
          <h2>Um espaço para praticar.</h2>
          <p>
            A Arena continua no frontend original. Prática e demonstração
            casual; ranqueado e judge real permanecem bloqueados.
          </p>
        </div>
        <ProductLink href="/arena" navigate={navigate}>
          Conhecer a Arena
        </ProductLink>
      </section>
      <section className="landing-cta">
        <h2>
          O próximo passo
          <br />
          começa com uma linha.
        </h2>
        <p>Conheça o piloto acadêmico do DevLeague.</p>
        <ProductLink href="/education" navigate={navigate} primary>
          Começar por Education
        </ProductLink>
      </section>
      <footer className="site-footer">
        <Brand navigate={navigate} />
        <p>
          Piloto acadêmico · ambientes demonstrativos identificados em cada
          área.
        </p>
        <a href="/developers" onClick={navigate}>
          Documentação
        </a>
      </footer>
    </article>
  );
}
