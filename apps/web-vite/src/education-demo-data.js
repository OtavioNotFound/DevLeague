const rubric = [
  {
    name: 'Clareza da solução',
    maximumPoints: 10,
    description: 'Organização e atendimento ao enunciado.'
  }
];
const configuration = {
  type: 'coding_exercise',
  language: 'javascript',
  description: 'Pratique transformações de dados com JavaScript.',
  starterCode: '// Escreva sua solução aqui\n',
  examples: '[2, 4, 6] → 12',
  expectedBehavior: 'Retorne a soma dos valores.',
  requirements: '',
  technologies: '',
  deliverables: '',
  milestones: [],
  rubric,
  deadline: '2026-12-16T21:00:00Z'
};
export function initialData() {
  const data = {
    classrooms: [
      {
        id: 'class-1',
        name: 'Fundamentos de programação',
        students: ['Aluno de demonstração', 'Marina · perfil fictício']
      }
    ],
    assignments: [
      {
        assignmentId: 'exercise-1',
        classroomId: 'class-1',
        title: 'Transformando listas em resultados',
        instructions:
          'Crie uma função que receba uma lista de números e retorne sua soma. Explique sua escolha de implementação.',
        configuration,
        version: 1,
        publishedAt: '2026-12-08T12:00:00Z'
      },
      {
        assignmentId: 'project-1',
        classroomId: 'class-1',
        title: 'Uma biblioteca para a comunidade',
        instructions:
          'Desenvolva uma aplicação de catálogo de livros. Registre as decisões no README e entregue a referência do repositório.',
        version: 1,
        publishedAt: '2026-12-08T12:00:00Z',
        configuration: {
          ...configuration,
          type: 'software_project',
          language: 'plaintext',
          description: 'Do planejamento à entrega de uma aplicação completa.',
          requirements: 'Cadastrar livros e pesquisar por título.',
          technologies: 'JavaScript, React e CSS',
          deliverables: 'Repositório público, README e aplicação funcional.',
          milestones: [
            {
              name: 'Protótipo navegável',
              description: 'Fluxos de cadastro e busca.',
              deadline: null
            }
          ]
        }
      }
    ],
    work: {
      'exercise-1': {
        submission: {
          body: 'function soma(valores) { return valores.reduce((total, valor) => total + valor, 0); }',
          assignmentVersion: 1
        }
      }
    }
  };
  data.work['exercise-1'].extraReviews = [
    {
      studentName: 'Marina · perfil fictício',
      submission: {
        studentId: 'demo-marina',
        assignmentVersion: 1,
        body: 'function soma(valores) { let total = 0; for (const valor of valores) total += valor; return total; }'
      },
      configuration: structuredClone(configuration),
      feedback: null
    }
  ];
  data.work['exercise-1'].submittedAssignment = structuredClone(
    data.assignments[0]
  );
  return data;
}
