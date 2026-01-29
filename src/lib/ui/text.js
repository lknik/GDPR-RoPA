
export function splitLines(text) {
  if (!text || typeof text !== 'string') return []
  return text.split('\n').map(s => s.trim()).filter(Boolean)
}

export function joinLines(arr) {
  if (!Array.isArray(arr)) return ''
  return arr.join('\n')
}

export function textListFieldConfig(getter, setter) {
  return {
    get() {
      return joinLines(getter())
    },
    set(v) {
      setter(splitLines(v))
    }
  }
}
