async function sha256Hex(text) {
  const data = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', data)
  const bytes = Array.from(new Uint8Array(digest))
  return bytes.map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function hashJson(value) {
  try {
    return await sha256Hex(JSON.stringify(value))
  } catch {
    return null
  }
}
