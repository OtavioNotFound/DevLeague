import { collectionHref } from './practice-collections.js';

// No fixture import or fallback here: the caller supplies its actual catalog.
export function activityCatalog({ collection = [], loading = false, error = '' } = {}) {
  if (loading) return { status: 'loading', challenges: [], themes: [] };
  if (error) return { status: 'error', challenges: [], themes: [] };
  const catalog = [...new Map(collection.map(item => [item.id, item])).values()];
  return {
    status: catalog.length ? 'ready' : 'empty',
    challenges: catalog.slice(0, 3),
    themes: [...new Set(catalog.flatMap(item => item.topics || []))].slice(0, 4)
      .map(topic => ({ topic, href: collectionHref(topic) }))
  };
}

export function activityProblemHref(challenge, language) {
  const path = '/practice/' + encodeURIComponent(challenge.id);
  const selected = language || challenge.resumeLanguage;
  return selected ? path + '?' + new URLSearchParams({ language: selected }) : path;
}

export function mostRecentSavedDraft(repository, collection = []) {
  if (!repository || repository.available === false) return null;
  return repository.list().filter(draft => draft.savedAt && Number.isFinite(Date.parse(draft.savedAt)) &&
    collection.some(item => item.id === draft.challenge?.id &&
      (!item.versionId || item.versionId === draft.challenge.versionId)))
    .toSorted((a, b) => b.savedAt.localeCompare(a.savedAt))[0] || null;
}

// Preserve the current editing journey before offering older saved work.
export function activityRecentDraft(repository, collection = []) {
  if (!repository || repository.available === false) return null;
  const pending = repository.list().filter(draft => draft.dirty && collection.some(item =>
    item.id === draft.challenge?.id && (!item.versionId || item.versionId === draft.challenge.versionId)))
    .toSorted((a, b) => (b.touchedAt || b.savedAt || '').localeCompare(a.touchedAt || a.savedAt || ''))[0];
  return pending || mostRecentSavedDraft(repository, collection);
}

// Explicit deliberate demo entry, including when the account is connected.
export const activityDemoHref = area => ({ arena: '/arena?mode=preview', community: '/community?mode=preview' })[area];
