export const intervals = ['По дням', 'По неделям', 'По месяцам']

export function intervalStart(date: string, interval: string) {
  if (interval === 'По месяцам') return date.slice(0, 7)
  if (interval !== 'По неделям') return date

  const start = new Date(date + 'T00:00:00Z')
  start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7)
  return start.toISOString().slice(0, 10)
}

export function normalizeWorkspacePath(path: string) {
  return path.toLowerCase().replace(/\/$/, '') || '/'
}
