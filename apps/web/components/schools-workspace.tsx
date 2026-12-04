'use client';

import Link from 'next/link';
import { BookOpen, Check, ChevronRight, FlaskConical, FolderOpen, GraduationCap, Plus, Search, Users, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

type Classroom = { id: string; name: string; subject: string; students: number };
type Assignment = { id: string; classroomId: string; title: string; deadline: string; instructions: string; completed: number; draft: boolean };
type Editor = 'classroom' | 'assignment';

const initialClassrooms: readonly Classroom[] = [
  { id: 'logic-a', name: 'Lógica de programação', subject: 'Turma A · Introdução', students: 28 },
  { id: 'algorithms-b', name: 'Algoritmos e estruturas', subject: 'Turma B · Intermediário', students: 20 }
];
const initialAssignments: readonly Assignment[] = [
  { id: 'arrays', classroomId: 'logic-a', title: 'Primeiros passos com arrays', deadline: '2026-12-11', instructions: 'Leia o enunciado de Eco do Array, identifique a entrada e a saída e experimente uma solução. Compare sua resposta com os exemplos públicos.', completed: 19, draft: false },
  { id: 'loops', classroomId: 'logic-a', title: 'Revisão de laços e sequências', deadline: '2026-12-16', instructions: 'Use o exercício Eco do Array para discutir a ordem dos elementos. Descreva seu raciocínio antes de escrever a solução.', completed: 0, draft: true },
  { id: 'review', classroomId: 'algorithms-b', title: 'Revisão de arrays', deadline: '2026-12-14', instructions: 'Resolva Eco do Array e compare diferentes formas de inverter uma sequência.', completed: 12, draft: false }
];
const deadlineFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' });
function formatDeadline(date: string) { return deadlineFormat.format(new Date(`${date}T12:00:00Z`)); }
function formText(values: FormData, field: string) {
  const value = values.get(field);
  return typeof value === 'string' ? value.trim() : '';
}

export function SchoolsWorkspace() {
  const [classrooms, setClassrooms] = useState<readonly Classroom[]>(initialClassrooms);
  const [assignments, setAssignments] = useState<readonly Assignment[]>(initialAssignments);
  const [selectedId, setSelectedId] = useState(initialClassrooms[0]!.id);
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<Editor>('classroom');
  const [formError, setFormError] = useState('');
  const [errorField, setErrorField] = useState<'title' | 'deadline' | null>(null);
  const [notice, setNotice] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const selected = classrooms.find(classroom => classroom.id === selectedId)!;
  const selectedAssignments = assignments.filter(assignment => assignment.classroomId === selectedId);
  const visibleClassrooms = classrooms.filter(classroom => `${classroom.name} ${classroom.subject}`.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')));
  const publishedCount = selectedAssignments.filter(assignment => !assignment.draft).length;

  function openEditor(kind: Editor) {
    setEditor(kind);
    setFormError('');
    form.current?.reset();
    dialog.current?.showModal();
    form.current?.querySelector<HTMLInputElement>('[name="title"]')?.focus();
  }

  function showError(field: 'title' | 'deadline', message: string) {
    setErrorField(field);
    setFormError(message);
    const input = form.current?.elements.namedItem(field);
    if (input instanceof HTMLInputElement) input.focus();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const title = formText(values, 'title');
    if (title.length < 3) { showError('title', 'Use pelo menos 3 caracteres no nome.'); return; }
    if (editor === 'classroom') {
      if (classrooms.some(classroom => classroom.name.toLocaleLowerCase('pt-BR') === title.toLocaleLowerCase('pt-BR'))) {
        showError('title', 'Já existe uma turma com esse nome nesta demonstração.');
        return;
      }
      const id = crypto.randomUUID();
      setClassrooms(current => [...current, { id, name: title, subject: formText(values, 'subject') || 'Sem descrição', students: 0 }]);
      setSelectedId(id);
      setQuery('');
      setNotice(`Turma “${title}” criada nesta sessão de demonstração.`);
    } else {
      const deadline = formText(values, 'deadline');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !Number.isFinite(Date.parse(`${deadline}T12:00:00Z`))) { showError('deadline', 'Escolha uma data válida para o prazo.'); return; }
      setAssignments(current => [...current, { id: crypto.randomUUID(), classroomId: selectedId, title, deadline, instructions: formText(values, 'instructions'), completed: 0, draft: true }]);
      setNotice(`Atividade “${title}” adicionada como rascunho nesta sessão.`);
    }
    dialog.current?.close();
    detailHeading.current?.focus();
  }

  return <div className="school-workspace">
    <div className="school-demo-note"><FlaskConical size={17} aria-hidden="true" /><p><strong>Ambiente de demonstração.</strong> Turmas e progresso são fictícios. As alterações são descartadas ao sair desta página ou recarregá-la. Não insira dados pessoais.</p></div>
    <header className="school-page-heading"><div><span className="school-kicker">ESCOLAS / ÁREA DO PROFESSOR</span><h1>Turmas e atividades</h1><p>Organize os exercícios e acompanhe o andamento de cada turma.</p></div><button className="button primary" type="button" onClick={() => openEditor('classroom')}><Plus size={17} aria-hidden="true" />Criar turma</button></header>
    <p className="school-feedback" role="status" aria-live="polite">{notice}</p>
    <div className="school-columns">
      <aside className="school-classrooms" aria-labelledby="school-classrooms-heading">
        <div className="school-section-label"><h2 id="school-classrooms-heading">Suas turmas</h2><span>{classrooms.length}</span></div>
        <label className="school-search"><Search size={17} aria-hidden="true" /><span className="school-sr-only">Buscar turma</span><input type="search" placeholder="Buscar turma" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <div className="school-classroom-list">{visibleClassrooms.map(classroom => <button type="button" key={classroom.id} className={`school-classroom${selectedId === classroom.id ? ' school-classroom-selected' : ''}`} aria-pressed={selectedId === classroom.id} onClick={() => { setSelectedId(classroom.id); setNotice(''); }}><span className="school-classroom-icon"><GraduationCap size={19} aria-hidden="true" /></span><span className="school-classroom-copy"><strong>{classroom.name}</strong><small>{classroom.subject}</small><span>{classroom.students} participantes fictícios</span></span><ChevronRight size={15} aria-hidden="true" /></button>)}</div>
        {visibleClassrooms.length === 0 && <div className="school-search-empty"><p>Nenhuma turma encontrada.</p><button type="button" onClick={() => setQuery('')}>Limpar busca</button></div>}
        <div className="school-side-note"><BookOpen size={17} aria-hidden="true" /><p>O foco é aprender.<br />Atividades não alteram o rating do X1.</p></div>
      </aside>
      <section className="school-class-detail" aria-labelledby="school-class-title">
        <header className="school-detail-heading"><div><span className="school-detail-subject">{selected.subject}</span><h2 id="school-class-title" ref={detailHeading} tabIndex={-1}>{selected.name}</h2><p><Users size={15} aria-hidden="true" />{selected.students} participantes fictícios<span aria-hidden="true">·</span>{selectedAssignments.length} {selectedAssignments.length === 1 ? 'atividade' : 'atividades'}</p></div></header>
        <div className="school-activity-heading"><div><h3>Atividades da turma</h3><p>{publishedCount === 0 ? 'Comece com um rascunho de atividade.' : `${publishedCount} ${publishedCount === 1 ? 'atividade disponível' : 'atividades disponíveis'} na demonstração`}</p></div><button className="button secondary" type="button" onClick={() => openEditor('assignment')}><Plus size={16} aria-hidden="true" />Criar atividade</button></div>
        {selectedAssignments.length > 0 ? <div className="school-assignment-list">{selectedAssignments.map(assignment => <details className="school-assignment" key={assignment.id}><summary><span className="school-assignment-icon"><BookOpen size={18} aria-hidden="true" /></span><span className="school-assignment-name"><strong>{assignment.title}</strong><small>Eco do Array<span aria-hidden="true"> · </span>Prazo: {formatDeadline(assignment.deadline)}</small></span><span className={`school-status${assignment.draft ? ' school-status-draft' : ''}`}>{assignment.draft ? 'Rascunho' : 'Disponível'}</span><ChevronRight className="school-expand" size={17} aria-hidden="true" /></summary><div className="school-assignment-content"><p>{assignment.instructions || 'Sem orientações adicionais.'}</p><div className="school-assignment-progress"><div><strong>Conclusão demonstrativa</strong><span>{assignment.completed} de {selected.students} participantes</span></div>{selected.students > 0 ? <progress max={selected.students} value={assignment.completed} aria-label={`Conclusão de ${assignment.title}`} /> : <p>A turma ainda não tem participantes.</p>}</div><div className="school-assignment-actions"><span>{assignment.draft ? 'Este rascunho não foi enviado a alunos.' : 'Dados ilustrativos; nenhuma entrega real.'}</span><Link href="/demo">Abrir exercício demonstrativo<ChevronRight size={15} aria-hidden="true" /></Link></div></div></details>)}</div> : <div className="school-empty"><FolderOpen size={32} aria-hidden="true" /><h3>A primeira atividade começa aqui.</h3><p>Crie um rascunho com um exercício, orientações e prazo. Nenhum convite ou entrega será enviado.</p><button className="button secondary" type="button" onClick={() => openEditor('assignment')}><Plus size={16} aria-hidden="true" />Criar primeira atividade</button></div>}
        <div className="school-class-footer"><Check size={15} aria-hidden="true" /><span>Exercícios e progresso ficam separados das partidas competitivas.</span></div>
      </section>
    </div>
    <dialog className="school-dialog" ref={dialog} aria-labelledby="school-dialog-title" onClose={() => setFormError('')}>
      <div className="school-dialog-heading"><div><span className="school-kicker">DEMONSTRAÇÃO</span><h2 id="school-dialog-title">{editor === 'classroom' ? 'Criar turma' : 'Criar atividade'}</h2></div><button type="button" className="school-icon-button" aria-label="Fechar formulário" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button></div>
      <p className="school-dialog-description">{editor === 'classroom' ? 'Monte uma turma de exemplo, sem cadastrar pessoas.' : `Adicione um rascunho em ${selected.name}.`}</p>
      <form ref={form} onSubmit={save}>
        <label className="school-field" htmlFor="school-title"><span>{editor === 'classroom' ? 'Nome da turma' : 'Título da atividade'}</span><input id="school-title" name="title" required minLength={3} maxLength={80} autoComplete="off" placeholder={editor === 'classroom' ? 'Ex.: Fundamentos de programação' : 'Ex.: Praticando arrays'} aria-describedby={formError && errorField === 'title' ? 'school-form-error' : undefined} aria-invalid={formError && errorField === 'title' ? true : undefined} /></label>
        {editor === 'classroom' ? <label className="school-field" htmlFor="school-subject"><span>Descrição <small>(opcional)</small></span><input id="school-subject" name="subject" maxLength={100} placeholder="Ex.: Turma C · Introdução" autoComplete="off" /></label> : <>
          <div className="school-exercise-choice"><BookOpen size={20} aria-hidden="true" /><span><strong>Eco do Array</strong><small>Exercício disponível neste protótipo · Arrays · Fácil</small></span></div>
          <label className="school-field" htmlFor="school-deadline"><span>Prazo</span><input id="school-deadline" type="date" name="deadline" required max="9999-12-31" aria-describedby={formError && errorField === 'deadline' ? 'school-form-error' : undefined} aria-invalid={formError && errorField === 'deadline' ? true : undefined} /></label>
          <label className="school-field" htmlFor="school-instructions"><span>Orientações <small>(opcional)</small></span><textarea id="school-instructions" name="instructions" rows={3} maxLength={1000} placeholder="O que a turma deve praticar neste exercício?" /></label>
        </>}
        {formError && <p id="school-form-error" className="school-form-error" role="alert">{formError}</p>}
        <p className="school-form-note">Salvo somente nesta página. Sair ou recarregar restaura os exemplos.</p>
        <div className="school-form-actions"><button type="button" className="button secondary" onClick={() => dialog.current?.close()}>Cancelar</button><button type="submit" className="button primary">{editor === 'classroom' ? 'Criar turma de exemplo' : 'Salvar rascunho'}</button></div>
      </form>
    </dialog>
  </div>;
}
