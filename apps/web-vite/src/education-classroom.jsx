import React, { useState } from 'react';
export function ClassroomRoster({ students }) {
  const [query, setQuery] = useState('');
  const visible = students.filter((student) =>
    (student.name || student.id)
      .toLocaleLowerCase('pt-BR')
      .includes(query.toLocaleLowerCase('pt-BR'))
  );
  return (
    <section className="classroom-roster">
      <h3>Alunos matriculados</h3>
      <label>
        Buscar aluno na turma
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {visible.length ? (
        <ul className="scope-list">
          {visible.map((student) => (
            <li key={student.id}>
              {student.name || <code>{student.id}</code>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="edu-empty">
          {students.length
            ? 'Nenhum aluno encontrado. Ajuste a busca.'
            : 'Nenhum aluno matriculado. Use a matrícula para vincular uma conta autorizada.'}
        </p>
      )}
    </section>
  );
}
