import { practiceError } from './practice-api.js';
// Per mounted owner/version/language. No browser persistence or shared account cache.
export function createDraftSession({ api, version, language, starter }) {
  let state = {
    code: '',
    baseline: '',
    revision: 0,
    savedAt: null,
    loaded: false,
    loading: true,
    saving: false,
    dirty: false,
    error: ''
  };
  let disposed = false,
    generation = 0,
    edits = 0;
  const listeners = new Set();
  const update = (patch) => {
    if (!disposed) {
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    }
  };
  const edit = (code) => {
    edits++;
    update({
      code,
      dirty: code !== state.baseline,
      touchedAt: new Date().toISOString()
    });
  };
  async function load() {
    const ticket = ++generation,
      initialEdits = edits;
    update({ loading: true, error: '' });
    try {
      const { draft } = await api.draft(version, language);
      if (disposed || ticket !== generation) return;
      const code = draft === null ? starter : draft.source;
      update({
        code: edits === initialEdits ? code : state.code,
        baseline: code,
        revision: draft?.revision ?? 0,
        savedAt: draft?.updatedAt ?? null,
        loaded: true,
        loading: false,
        dirty: edits !== initialEdits && state.code !== code
      });
    } catch (error) {
      if (ticket === generation)
        update({ loading: false, error: practiceError(error) });
    }
  }
  async function save() {
    if (!state.loaded || state.loading || state.saving || disposed) return;
    const source = state.code,
      revision = state.revision;
    update({ saving: true, error: '' });
    try {
      const { draft } = await api.save(version, language, source, revision);
      update({
        revision: draft.revision,
        savedAt: draft.updatedAt,
        baseline: source,
        dirty: state.code !== source,
        saving: false
      });
    } catch (error) {
      update({ saving: false, error: practiceError(error) });
    }
  }
  return {
    getSnapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    edit,
    load,
    save,
    dispose: () => {
      disposed = true;
      generation++;
      listeners.clear();
    }
  };
}
