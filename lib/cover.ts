export function normalizeCover(raw: unknown): string | null {
  if (!raw) return null
  const val = Array.isArray(raw) ? raw[0] : raw
  if (typeof val !== 'string' || !val) return null
  return val.startsWith('/') ? val : `/${val}`
}
