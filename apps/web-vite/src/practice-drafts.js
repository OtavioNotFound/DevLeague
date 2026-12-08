import { challenges } from './practice-data.js';
export const DRAFT_PREFIX = 'devleague:standard:demo:v1:';
export const draftKey = (challenge) =>
  `${DRAFT_PREFIX}${challenge.id}:${challenge.language}`;
const issue =
  'Não foi possível acessar o rascunho local. Seu texto atual permanece nesta sessão. Copie o código antes de fechar a página; tente salvar novamente ou restaure o código inicial para limpar este rascunho.';

// Acesso injetável para testar bloqueio, quota e corrupção sem credenciais.
export function createDraftRepository(
  storage = () => globalThis.localStorage,
  now = () => new Date().toISOString()
) {
  const memory = new Map();
  function read(challenge) {
    const key = draftKey(challenge);
    if (memory.has(key)) return memory.get(key);
    let result = {
      code: challenge.starter,
      savedAt: null,
      error: '',
      dirty: false
    };
    try {
      const raw = storage().getItem(key);
      if (raw !== null) {
        const data = JSON.parse(raw);
        if (
          data?.version !== 1 ||
          data.challengeVersion !== challenge.version ||
          data.challengeId !== challenge.id ||
          data.language !== challenge.language ||
          typeof data.code !== 'string' ||
          data.code.length > 20000 ||
          typeof data.savedAt !== 'string' ||
          !Number.isFinite(Date.parse(data.savedAt))
        )
          throw new Error('Invalid draft');
        result = {
          code: data.code,
          savedAt: data.savedAt,
          error: '',
          dirty: false
        };
      }
    } catch {
      result.error = issue;
    }
    memory.set(key, result);
    return result;
  }
  function edit(challenge, code) {
    const result = { ...read(challenge), code, touchedAt: now(), dirty: true };
    memory.set(draftKey(challenge), result);
    return result;
  }
  function save(challenge) {
    const previous = read(challenge);
    try {
      if (previous.code.length > 20000) throw new Error('Source too large');
      const savedAt = now();
      storage().setItem(
        draftKey(challenge),
        JSON.stringify({
          version: 1,
          challengeVersion: challenge.version,
          challengeId: challenge.id,
          language: challenge.language,
          code: previous.code,
          savedAt
        })
      );
      const result = {
        ...previous,
        savedAt,
        touchedAt: savedAt,
        dirty: false,
        error: ''
      };
      memory.set(draftKey(challenge), result);
      return result;
    } catch {
      const result = { ...previous, dirty: true, error: issue };
      memory.set(draftKey(challenge), result);
      return result;
    }
  }
  function reset(challenge) {
    try {
      storage().removeItem(draftKey(challenge));
      memory.delete(draftKey(challenge));
      return read(challenge);
    } catch {
      const result = { ...read(challenge), error: issue };
      memory.set(draftKey(challenge), result);
      return result;
    }
  }
  function list() {
    return challenges
      .map((challenge) => ({ challenge, ...read(challenge) }))
      .filter((draft) => draft.savedAt || draft.dirty)
      .sort((a, b) =>
        (b.touchedAt ?? b.savedAt ?? '').localeCompare(
          a.touchedAt ?? a.savedAt ?? ''
        )
      );
  }
  return { read, edit, save, reset, list };
}
export const practiceDrafts = createDraftRepository();
