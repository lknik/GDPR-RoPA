export function nowIso() {
  return new Date().toISOString()
}

export function addYearsIso(iso, years) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  d.setFullYear(d.getFullYear() + (Number.isFinite(years) ? years : 0))
  return d.toISOString()
}
