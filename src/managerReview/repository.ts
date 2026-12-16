import type { SupabaseClient } from '@supabase/supabase-js'
import { decodeCase, statuses, uuid, type Case } from '../useCases/model'
import { beforeCase, projection, readSupport } from '../useCases/repository'
import { agrees, type Collection, type PendingReview } from './model'

// Compare microseconds without reducing the cursor to JavaScript milliseconds.
function instant(row: Case) {
  const fraction = row.created_at.match(/\.(\d+)/)?.[1] ?? ''
  const seconds = Date.parse(row.created_at.replace(/\.\d+/, ''))
  if (!Number.isFinite(seconds)) throw new Error()
  return BigInt(seconds) * 1000n + BigInt(fraction.padEnd(6, '0'))
}

export function reviewRepository(sdk: SupabaseClient, verify: () => Promise<void>,
  bind: (signal: AbortSignal, refused?: () => void) => AbortSignal) {
  const { rows, departments } = readSupport(sdk, verify, bind)

  async function checked<T>(signal: AbortSignal, read: () => Promise<T>) {
    signal.throwIfAborted()
    await verify()
    signal.throwIfAborted()
    try {
      return await read()
    } finally {
      // A demoted manager can still receive HTTP 200 with only owned rows.
      signal.throwIfAborted()
      await verify()
      signal.throwIfAborted()
    }
  }

  async function allCases(signal: AbortSignal) {
    const found = new Map<string, Case>()
    let cursor: Case | undefined
    for (;;) {
      signal.throwIfAborted()
      const query = sdk.from('use_cases').select(projection)
        .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(50)
      if (cursor) query.or(beforeCase(cursor))
      const page = await rows(query.abortSignal(bind(signal)).retry(false))
      if (!page.length) return [...found.values()]
      const previous = cursor
      for (const item of page) {
        const row = decodeCase(item)
        const time = instant(row)
        if (found.has(row.id)) {
          if (JSON.stringify(found.get(row.id)) !== JSON.stringify(row)) throw new Error()
          continue
        }
        if (cursor && (time > instant(cursor) ||
          (time === instant(cursor) && row.id >= cursor.id))) throw new Error()
        found.set(row.id, row)
        cursor = row
      }
      if (previous === cursor || cursor?.id !== page.at(-1).id) throw new Error()
    }
  }

  async function authors(signal: AbortSignal) {
    const result = new Map<string, string>()
    let last = ''
    for (;;) {
      signal.throwIfAborted()
      const query = sdk.rpc('case_authors', {}, { get: true })
        .select('id,full_name').order('id').limit(50)
      if (last) query.gt('id', last)
      const page = await rows(query.abortSignal(bind(signal)).retry(false))
      if (!page.length) return result
      for (const { id, full_name } of page) {
        if (typeof id !== 'string' || !uuid.test(id) || id <= last ||
          typeof full_name !== 'string' || !full_name.trim()) throw new Error()
        result.set(id, full_name)
        last = id
      }
    }
  }

  function load(signal: AbortSignal): Promise<Collection> {
    return checked(signal, async () => {
      const [list, names, choices] = await Promise.all([allCases(signal), authors(signal), departments(signal)])
      const ids = new Set(choices.map(d => d.id))
      if (list.some(row => !names.has(row.user_id) || !ids.has(row.department_id))) throw new Error()
      return { rows: list, authors: names, departments: choices }
    })
  }

  function detail(id: string, signal: AbortSignal) {
    return checked(signal, async () => {
      const data = await rows(sdk.from('use_cases').select(projection).eq('id', id)
        .abortSignal(bind(signal)).retry(false))
      if (!data.length) return null
      if (data.length !== 1 || data[0].id !== id) throw new Error()
      return decodeCase(data[0])
    })
  }

  async function write(original: Case, pending: PendingReview, signal: AbortSignal) {
    const { id, patch } = pending
    if (id !== original.id || !uuid.test(id) || !Object.keys(patch).length ||
      Object.keys(patch).some(key => key !== 'status' && key !== 'manager_comment') ||
      ('status' in patch && !statuses.includes(patch.status!)) ||
      ('manager_comment' in patch && patch.manager_comment !== null &&
        typeof patch.manager_comment !== 'string')) throw new Error()
    await checked(signal, async () => {
      const query = sdk.from('use_cases').update(patch).eq('id', id)
      if ('status' in patch) query.eq('status', original.status)
      if ('manager_comment' in patch) {
        if (original.manager_comment === null) query.is('manager_comment', null)
        else query.eq('manager_comment', original.manager_comment)
      }
      // No client-side completion or timeout establishes a server outcome.
      const refuse = () => { pending.state = 'rejected' }
      const bound = bind(signal, refuse)
      if (bound.aborted) return refuse()
      pending.state = 'unknown'
      const result = await query.select(projection).abortSignal(bound).retry(false)
      const { data, error, status } = result
      // HTTP rejection can be plain text from an intermediary.
      if (status === 414) {
        pending.state = 'limit'
        return
      }
      if (error) {
        if ([400, 401, 403, 409, 422].includes(status) && error.code) pending.state = 'rejected'
        return
      }
      if (status !== 200 || !Array.isArray(data)) return
      pending.state = 'returned'
      if (!data.length) {
        // Candidate only. Authorized reads must establish a field difference.
        pending.state = 'zero'
        return
      }
      if (data.length !== 1) return
      const row = decodeCase(data[0])
      if (row.id === id && row.user_id === original.user_id &&
        row.created_at === original.created_at && agrees(row, patch)) pending.state = 'confirmed'
    })
  }

  return { load, detail, write }
}
