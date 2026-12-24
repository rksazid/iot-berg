const format = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** "2026-11-12" becomes "12 Nov 2026", which never breaks across lines. Anything that is not a date comes back as it was. */
export function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : format.format(date).replaceAll(' ', '\u00a0')
}
