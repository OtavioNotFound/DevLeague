import React from 'react';
import './education-product.css';
export const educationDestinations = [
  ['home', 'Início'],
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
    <nav aria-label="Navegação de Education">
      {items.map(([id, label]) => (
        <a
          key={id}
          href={'?educationView=' + id + (preview ? '&mode=preview' : '')}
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
            onNavigate(id);
          }}
        >
          <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
          {collapsed && <span aria-hidden="true">{label.slice(0, 1)}</span>}
          {counts[id] > 0 && <span>{counts[id]}</span>}
        </a>
      ))}
    </nav>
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
            ? 'Organize a próxima aula.'
            : teacher
              ? pendingCount +
                (pendingCount === 1
                  ? ' entrega para revisar'
                  : ' entregas para revisar')
              : pendingCount + ' atividades para explorar'}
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
