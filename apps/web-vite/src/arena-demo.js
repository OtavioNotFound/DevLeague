// Adapted from the existing DemoX1 / demoProblem flow, without executing submissions.
export const arenaProblem = {
  title: 'Eco do Array',
  statement: 'Dado um array de inteiros, devolva os valores na ordem inversa sem utilizar uma função pronta de reversão.',
  example: 'Entrada: 5\n1 2 3 4 5\n\nSaída esperada: 5 4 3 2 1',
  input: '5\n1 2 3 4 5',
  expectedOutput: '5 4 3 2 1',
  starter: '// Demonstração: escreva sua ideia aqui.\n// Este código não será executado nem enviado.\n'
};
export function arenaPresentation(phase) {
  const stages = { lobby: 'Preparação', ready: 'Preparação', arena: 'Desafio', finished: 'Encerramento' };
  if (!stages[phase]) throw new Error('Etapa da demonstração inválida.');
  return { stage: stages[phase], opponentReady: phase !== 'lobby' };
}
export function nextArenaPhase(phase, action) {
  const next = { 'lobby:ready': 'ready', 'ready:enter': 'arena', 'arena:finish': 'finished' }[phase + ':' + action];
  if (!next) throw new Error('Esta ação não está disponível nesta etapa da demonstração.');
  return next;
}
