import type { SupabaseClient } from '@supabase/supabase-js'
import { changes, decode, matches, uuid, type Case, type Department, type Fields } from './model'

export const projection = 'id,user_id,created_at,title,problem,ai_tool,department_id,hours_saved_per_week::text,status,manager_comment'
export type Intent =
  | { kind: 'create', input: Fields, baseline: Set<string> }
  | { kind: 'update', input: Fields, original: Case }
  | { kind: 'delete', original: Case }
export type Outcome = 'missing' | 'rejected' | 'department' | 'uncertain' | { id: string }

type Result = { data: unknown, error: { code: string } | null, status: number }

export function beforeCase({ created_at: time, id }: Case) {
  return `created_at.lt.${time},and(created_at.eq.${time},id.lt.${id})`
}

export function readSupport(sdk: SupabaseClient, verify: () => Promise<void>,
  bind: (signal: AbortSignal) => AbortSignal) {
  async function rows(request: PromiseLike<Result>) {
    const { data, error, status } = await request
    if (status === 401 || status === 403 || error?.code === '42501') await verify()
    if (error || !Array.isArray(data)) throw new Error()
    return data
  }

  async function departments(signal: AbortSignal) {
    const result: Department[] = []
    for (;;) {
      const query = sdk.from('departments').select('id,name').order('id').limit(50)
      if (result.length) query.gt('id', result[result.length - 1].id)
      const batch = await rows(query.abortSignal(bind(signal)).retry(false))
      if (!batch.length) {
        if (!result.length) await verify()
        return result
      }
      for (const item of batch) {
        if (typeof item.id !== 'string' || !uuid.test(item.id) || typeof item.name !== 'string' || !item.name.trim() ||
          item.id <= (result.at(-1)?.id ?? '')) throw new Error()
        result.push(item)
      }
    }
  }

  return { rows, departments }
}

export function repository(sdk: SupabaseClient, owner: string, verify: () => Promise<void>,
  bind: (signal: AbortSignal) => AbortSignal) {
  const { rows, departments } = readSupport(sdk, verify, bind)
  function owned() {
    return sdk.from('use_cases').select(projection).eq('user_id', owner)
  }

  async function list(signal: AbortSignal) {
    const result = new Map<string, Case>()
    let cursor: Case | undefined
    const seen = new Set<string>()
    for (;;) {
      const query = owned().order('created_at', { ascending: false })
        .order('id', { ascending: false }).limit(50)
      if (cursor) query.or(beforeCase(cursor))
      const batch = await rows(query.abortSignal(bind(signal)).retry(false))
      if (!batch.length) {
        // An empty page can also mean that profile access disappeared mid-read.
        await verify()
        return [...result.values()]
      }
      for (const item of batch) {
        cursor = decode(item, owner)
        result.set(cursor.id, cursor)
      }
      if (!cursor || seen.has(cursor.id)) throw new Error()
      seen.add(cursor.id)
    }
  }

  async function one(id: string, signal: AbortSignal) {
    const batch = await rows(owned().eq('id', id).abortSignal(bind(signal)).retry(false))
    if (!batch.length) {
      await verify()
      return null
    }
    if (batch.length !== 1 || batch[0].id !== id) throw new Error()
    return decode(batch[0], owner)
  }

  async function write(intent: Intent, signal: AbortSignal): Promise<Outcome> {
    const table = sdk.from('use_cases')
    const patch = intent.kind === 'delete' ? {} :
      changes(intent.input, intent.kind === 'update' ? intent.original : undefined)
    const query = intent.kind === 'create' ? table.insert(patch) :
      (intent.kind === 'delete' ? table.delete() : table.update(patch))
        .eq('id', intent.original.id).eq('user_id', owner)
    const { data, error, status }: Result = await query.select(intent.kind === 'delete' ? 'id,user_id' : projection)
      .abortSignal(bind(signal)).retry(false)
    if (error) {
      if (status === 401 || status === 403 || error.code === '42501') await verify()
      if (status === 409 && error.code === '23503') return 'department'
      return [400, 401, 403, 404, 409, 422].includes(status) && error.code ? 'rejected' : 'uncertain'
    }
    if (!Array.isArray(data)) return 'uncertain'
    if (!data.length) {
      await verify()
      return intent.kind === 'create' ? 'uncertain' : 'missing'
    }
    const [row] = data
    if (data.length !== 1 || row?.user_id !== owner ||
      (intent.kind !== 'create' && row.id !== intent.original.id)) return 'uncertain'
    if (intent.kind !== 'delete') {
      if (!matches(decode(row, owner), patch)) return 'uncertain'
      if (intent.kind === 'create' && (intent.baseline.has(row.id) ||
        row.status !== 'Idea' || row.manager_comment !== null)) return 'uncertain'
      if (intent.kind === 'update' && row.created_at !== intent.original.created_at) return 'uncertain'
    }
    return { id: row.id }
  }

  return { list, departments, one, write }
}
