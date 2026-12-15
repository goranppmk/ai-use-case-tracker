export const origin = 'https://ljeazwtczjdmlegroeha.supabase.co'
const publishable = 'f29790db692b13af54e8e0418b655f7bea4b10df24f63dab357637109ebb866a'
const anonymous = '9752527cc8e23c209e59b90bb95a75dc7b0d718a0f229050342d093ea3ff3250'

export async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')
}

// Exact fingerprints also bind the legacy token to its approved role and project.
export async function approvedKey(url?: string, key?: string) {
  if (url !== origin || !key || !globalThis.crypto?.subtle) return null
  const expected = /^sb_publishable_[\w-]+$/.test(key) ? publishable :
    /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(key) ? anonymous : null
  return expected && await digest(key) === expected ? key : null
}
