export function isValidDate(value) {
  return value instanceof Date && !Number.isNaN(value.getTime())
}

export function parseDateOnly(value) {
  if (!value) return null
  if (value instanceof Date) return isValidDate(value) ? value : null

  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (match) {
      const [, year, month, day] = match
      return new Date(Number(year), Number(month) - 1, Number(day))
    }
  }

  const parsed = new Date(value)
  return isValidDate(parsed) ? parsed : null
}

export function parseDateTime(value) {
  if (!value) return null
  if (value instanceof Date) return isValidDate(value) ? value : null
  return (
    parseDateOnly(value) ??
    (() => {
      const parsed = new Date(value)
      return isValidDate(parsed) ? parsed : null
    })()
  )
}

export function formatDateOnly(date) {
  if (!isValidDate(date)) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function differenceInCalendarDays(left, right) {
  const msPerDay = 86400000
  return Math.round((startOfDay(left) - startOfDay(right)) / msPerDay)
}

/**
 * Format a millisecond duration as a zero-padded countdown string,
 * e.g. 35491000 → "00d 09h 51m 31s". Negative values clamp to zero.
 */
export function formatDuration(ms) {
  const total = Math.max(0, Math.floor((ms ?? 0) / 1000))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(days)}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
}
