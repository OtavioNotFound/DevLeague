import { createDraftSession } from './practice-session.js';

// One account's mounted Standard area only. Never writes source to browser storage.
export function createPracticeWorkspace(api) {
  const sessions = new Map();
  const listeners = new Set();
  let disposed = false;
  return {
    open(problem, language) {
      if (disposed) throw new Error('Practice account workspace is closed.');
      const key = `${problem.versionId}:${language}`;
      if (!sessions.has(key)) {
        const session = createDraftSession({
          api,
          version: problem.versionId,
          language,
          starter: problem.starterCode[language] ?? ''
        });
        session.subscribe(() => listeners.forEach((listener) => listener()));
        sessions.set(key, { problem, language, session });
      }
      return sessions.get(key).session;
    },
    entries: () =>
      [...sessions.values()].map(({ problem, language, session }) => ({
        problemId: problem.id,
        problemVersionId: problem.versionId,
        language,
        ...session.getSnapshot()
      })),
    hasPending: () =>
      [...sessions.values()].some(({ session }) => {
        const draft = session.getSnapshot();
        return draft.dirty || draft.saving;
      }),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      disposed = true;
      sessions.forEach(({ session }) => session.dispose());
      sessions.clear();
      listeners.clear();
    }
  };
}
