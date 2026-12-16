export const tools = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']
export const statuses = ['Idea', 'Testing', 'In use', 'Rejected']
export const blank = { title: '', problem: '', ai_tool: '', department_id: '', hours_saved_per_week: '' }
export type Fields = typeof blank
export type Case = Fields & {
  id: string
  user_id: string
  status: string
  manager_comment: string | null
  created_at: string
}
export type Department = { id: string, name: string }
export const uuid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/
const timestamp = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/

// Only the decimal point index uses integer arithmetic. Strip insignificant
// zeros before checking the limits of unconstrained PostgreSQL numeric.
export function decimal(input: string): string | null {
  const parts = /^\+?(\d+\.?\d*|\.\d+)(?:e([+-]?\d+))?$/i.exec(input.trim())
  if (!parts) return null
  const [whole, fraction = ''] = parts[1].split('.')
  const raw = whole + fraction
  const start = raw.search(/[1-9]/)
  if (start < 0) return '0'
  const exponent = Number(parts[2] ?? 0)
  if (!Number.isSafeInteger(exponent)) return null
  let end = raw.length
  while (raw[end - 1] === '0') end--
  const digits = raw.slice(start, end)
  const point = whole.length - start + exponent
  if (point > 131072 || digits.length - point > 16383) return null
  if (point <= 0) return '0.' + '0'.repeat(-point) + digits
  if (point >= digits.length) return digits.padEnd(point, '0')
  return digits.slice(0, point) + '.' + digits.slice(point)
}

export function errors(input: Fields, choices: Department[]) {
  const issues: Partial<Fields> = {}
  if (!input.title.trim() || /[\r\n\u2028\u2029]/.test(input.title)) issues.title = 'Enter a single-line title.'
  if (!input.problem.trim()) issues.problem = 'Describe the problem.'
  if (!tools.includes(input.ai_tool)) issues.ai_tool = 'Select an AI tool.'
  if (!uuid.test(input.department_id) || !choices.some(d => d.id === input.department_id)) {
    issues.department_id = 'Select a current department.'
  }
  if (decimal(input.hours_saved_per_week) === null) {
    issues.hours_saved_per_week = 'Enter a non-negative number within 131072 whole and 16383 decimal places.'
  }
  return issues
}

export function fields(row: Fields): Fields {
  const { title, problem, ai_tool, department_id, hours_saved_per_week } = row
  const hours = decimal(hours_saved_per_week)
  if (hours === null) throw new Error()
  return { title, problem, ai_tool, department_id, hours_saved_per_week: hours }
}

export function changes(input: Fields, original?: Case) {
  const next = fields(input)
  const before = original && fields(original)
  const patch: Partial<Fields> = {}
  for (const key of Object.keys(blank) as (keyof Fields)[]) {
    if (next[key] !== before?.[key]) patch[key] = next[key]
  }
  return patch
}

export function matches(row: Case, patch: Partial<Fields>) {
  const values = fields(row)
  return Object.entries(patch).every(([key, value]) => values[key as keyof Fields] === value)
}

export function decode(row: Case, owner: string): Case {
  if (row.user_id !== owner) throw new Error()
  return decodeCase(row)
}

export function decodeCase(row: Case): Case {
  if (typeof row.user_id !== 'string' || !uuid.test(row.user_id) ||
    typeof row.id !== 'string' || typeof row.department_id !== 'string' ||
    typeof row.created_at !== 'string' || !uuid.test(row.id) || !uuid.test(row.department_id) ||
    !timestamp.test(row.created_at) || !statuses.includes(row.status) ||
    !tools.includes(row.ai_tool) || typeof row.title !== 'string' || typeof row.problem !== 'string' ||
    typeof row.hours_saved_per_week !== 'string' ||
    !(row.manager_comment === null || typeof row.manager_comment === 'string')) throw new Error()
  return { ...row, ...fields(row) }
}
