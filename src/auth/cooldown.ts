const key = 'tracker:ljeazwtczjdmlegroeha:auth-retry-at'
let memory = 0

export function recordLimit(response: Response) {
  let value: string | undefined
  try { value = response.headers.get('Retry-After')?.trim() }
  catch { return }
  if (!value) return
  const now = Date.now()
  const seconds = /^\d+$/.test(value)
  const end = seconds ? now + Number(value) * 1000 : Date.parse(value)
  // Date.parse alone accepts malformed values such as decimals and signed numbers.
  if (!Number.isSafeInteger(end) || end <= now ||
    (!seconds && new Date(end).toUTCString() !== value)) return
  memory = Math.max(end, deadline())
  try { localStorage.setItem(key, String(memory)) }
  catch { /* Keep the in-document guard if storage becomes unavailable. */ }
}

function deadline() {
  try {
    const stored = Number(localStorage.getItem(key))
    if (Number.isSafeInteger(stored)) return Math.max(memory, stored)
  } catch { /* Storage availability is checked separately by the controller. */ }
  return memory
}

export function cooldown() {
  const remaining = Math.ceil((deadline() - Date.now()) / 1000)
  return remaining > 0
    ? `Too many attempts. Try again in ${remaining} second${remaining === 1 ? '' : 's'}.`
    : null
}
