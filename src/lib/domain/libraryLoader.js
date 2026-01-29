function safeJsonParse(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function normalizeRequirement(raw) {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Line is not a JSON object' }
  const id = typeof raw.id === 'string' ? raw.id.trim() : ''
  const requirement_text = typeof raw.requirement_text === 'string' ? raw.requirement_text.trim() : ''
  const citation = raw.citation

  if (!id) return { ok: false, error: 'Missing id' }
  if (!requirement_text) return { ok: false, error: 'Missing requirement_text' }

  if (
    !citation ||
    (typeof citation !== 'object' && typeof citation !== 'string')
  ) {
    return { ok: false, error: 'Missing citation' }
  }

  return {
    ok: true,
    value: {
      id,
      requirement_text,
      citation,
      actor: raw.actor ?? null,
      modality: raw.modality ?? null,
      conditions_text: raw.conditions_text ?? null,
      evidence_expectations: raw.evidence_expectations ?? null,
      category: raw.category ?? null,
      raw
    }
  }
}

export function parseRequirementLibraryText(text, { formatHint } = {}) {
  const trimmed = String(text || '')

  const isJsonl = formatHint === 'jsonl' || (!formatHint && /\n\s*\{/.test(trimmed))
  if (isJsonl) {
    const lines = trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    const items = []
    const errors = []
    for (let i = 0; i < lines.length; i++) {
      const raw = safeJsonParse(lines[i])
      if (!raw) {
        errors.push({ line: i + 1, error: 'Invalid JSON' })
        continue
      }
      const norm = normalizeRequirement(raw)
      if (!norm.ok) {
        errors.push({ line: i + 1, error: norm.error })
        continue
      }
      items.push(norm.value)
    }
    return { ok: errors.length === 0, items, errors, format: 'jsonl' }
  }

  const parsed = safeJsonParse(trimmed)
  if (!parsed) return { ok: false, items: [], errors: [{ line: null, error: 'Invalid JSON' }], format: 'json' }

  const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.requirements) ? parsed.requirements : null)
  if (!arr) return { ok: false, items: [], errors: [{ line: null, error: 'Expected an array or {requirements: []}' }], format: 'json' }

  const items = []
  const errors = []
  for (let i = 0; i < arr.length; i++) {
    const norm = normalizeRequirement(arr[i])
    if (!norm.ok) {
      errors.push({ line: i + 1, error: norm.error })
      continue
    }
    items.push(norm.value)
  }
  return { ok: errors.length === 0, items, errors, format: 'json' }
}
