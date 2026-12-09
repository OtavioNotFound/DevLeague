// Presentation derives only from publication, submission and released feedback.
export function activityState({ submittedAt, feedbackReleasedAt } = {}) {
  return feedbackReleasedAt ? 'feedback' : submittedAt ? 'submitted' : 'pending';
}
export function orderActivities(items, state = (item) => item.state) {
  const priority = { pending: 0, draft: 0, feedback: 1, published: 1, submitted: 2 };
  return items.toSorted((a, b) =>
    (priority[state(a)] ?? 3) - (priority[state(b)] ?? 3) ||
    (a.deadline || a.configuration?.deadline || '9999').localeCompare(b.deadline || b.configuration?.deadline || '9999')
  );
}
export function activityDeadline(value, submitted = false, now = Date.now()) {
  if (!value) return '';
  const date = new Date(value);
  return `${!submitted && date.getTime() < now ? 'Prazo encerrado' : 'Prazo'}: ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(date)}`;
}

export const shortIdentifier = value => value.length > 16 ? value.slice(0,8) + '…' + value.slice(-4) : value;
