import React from 'react';
import './education-product.css';
import { ContextNavigation } from './app-shell.jsx';
export const educationDestinations = [
  ['home', 'Visão da turma'],
  ['classes', 'Turmas'],
  ['activities', 'Atividades'],
  ['reviews', 'Correções']
];
export function EducationLayout({ children, className = '', ...props }) {
  return (
    <div className={'edu-layout ' + className} {...props}>
      {children}
    </div>
  );
}
export function EducationNavigation({
  items = educationDestinations,
  current,
  onNavigate,
  preview = false,
  counts = {},
  collapsed = false
}) {
  return (
    <ContextNavigation><nav aria-label="Navegação de Education">
      {items.map(([id, label]) => (
        <a
          key={id}
          href={(() => { const url = new URL(location.href); url.searchParams.set('educationView',id); if(preview) { url.searchParams.set('mode','preview'); url.searchParams.delete('activity'); } return url.pathname + url.search; })()}
          aria-current={current === id ? 'page' : undefined}
          title={collapsed ? label : undefined}
          onClick={(event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              event.button !== 0
            )
              return;
            event.preventDefault();
            if (!window.dispatchEvent(new Event('devleague-before-navigation', { cancelable: true }))) return;
            onNavigate(id);
            window.dispatchEvent(new Event('devleague-context-navigation'));
          }}
        >
          <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
          {collapsed && <span aria-hidden="true">{label.slice(0, 1)}</span>}
          {counts[id] > 0 && <span>{counts[id]}</span>}
        </a>
      ))}
    </nav></ContextNavigation>
  );
}
export function EducationOverview({
  teacher = true,
  pendingCount,
  scopeLabel,
  onOpen
}) {
  return (
    <section className="edu-focus">
      <div>
        <p className="kicker">
          {teacher ? 'Para sua atenção' : 'Seu percurso'}
          {scopeLabel ? ' · ' + scopeLabel : ''}
        </p>
        <h2>
          {pendingCount === null
            ? teacher ? 'Organize a próxima aula.' : 'Consultando suas atividades…'
            : pendingCount === 0 ? teacher ? 'Nenhuma entrega para revisar.' : 'Nenhuma entrega pendente.' : teacher
              ? pendingCount +
                (pendingCount === 1
                  ? ' entrega para revisar'
                  : ' entregas para revisar')
              : pendingCount + (pendingCount === 1 ? ' atividade para explorar' : ' atividades para explorar')}
        </h2>
        <p className="muted">
          {teacher
            ? 'Uma devolutiva clara ajuda o aluno a dar o próximo passo.'
            : 'Abra o enunciado, salve seu progresso e envie quando estiver pronto.'}
        </p>
      </div>
      <button className="button secondary" onClick={onOpen}>
        {teacher ? 'Abrir correções' : 'Ver atividades'}{' '}
        <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
