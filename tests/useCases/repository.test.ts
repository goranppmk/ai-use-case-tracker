import { createClient } from '@supabase/supabase-js'
import { beforeEach, expect, it, vi } from 'vitest'
import { repository, type Intent } from '../../src/useCases/repository'
import { fields } from '../../src/useCases/model'

const owner = crypto.randomUUID()
const row = {
  id: '10000000-0000-4000-8000-000000000003', user_id: owner, title: 'Report',
  created_at: '2026-12-15T12:12:12.123456+00:00', ai_tool: 'Other', problem: 'One\nTwo',
  hours_saved_per_week: '123456789012345678901.01234567890123456789',
  department_id: crypto.randomUUID(), status: 'Idea', manager_comment: null,
}
const next = { ...row, id: row.id.replace(/3$/, '2') }
const send = vi.fn<typeof fetch>()
const verify = vi.fn(async () => {})
const sdk = createClient('https://example.invalid', 'synthetic', {
  accessToken: async () => 'fixture', global: { fetch: send },
})
const api = repository(sdk, owner, verify, s => s)
const signal = new AbortController().signal
const create: Intent = { kind: 'create', input: row, baseline: new Set() }
const reply = (body: unknown, status = 200) => send.mockResolvedValueOnce(Response.json(body, { status }))
const params = (index = 0) => new URL(String(send.mock.calls[index][0])).searchParams
beforeEach(() => { send.mockReset(); verify.mockClear() })

it('scopes capped reads and preserves the tie cursor down to microseconds', async () => {
  reply([row]); reply([row, next]); reply([])
  expect(await api.list(signal)).toEqual([row, next])
  for (let i = 0; i < 3; i++) {
    expect(params(i).get('user_id')).toBe('eq.' + owner)
    expect(params(i).get('order')).toBe('created_at.desc,id.desc')
    expect(params(i).get('select')).toContain('hours_saved_per_week::text')
  }
  expect(params(1).get('or')).toBe(`(created_at.lt.${row.created_at},and(created_at.eq.${row.created_at},id.lt.${row.id}))`)
})
it.each([[{ ...row, user_id: crypto.randomUUID() }], [{ ...row, hours_saved_per_week: 1 }],
  [{ ...row, created_at: 'bad,or' }], [row]])('refuses mixed, malformed or looping batches %#', async (...bad) => {
  reply([row]); reply(bad)
  await expect(api.list(signal)).rejects.toThrow()
})
it('discards partial lists on error and rechecks access on denial or empty reads', async () => {
  reply([row]); reply({ code: '42501' }, 403)
  await expect(api.list(signal)).rejects.toThrow()
  reply([])
  expect(await api.list(signal)).toEqual([])
  reply([])
  expect(await api.one(row.id, signal)).toBeNull()
  expect(verify).toHaveBeenCalledTimes(3)
})
it('exhausts department choices with a distinct ascending cursor', async () => {
  reply([{ id: next.id, name: 'A' }]); reply([{ id: row.id, name: 'B' }]); reply([])
  expect(await api.departments(signal)).toHaveLength(2)
  expect(params(1).get('id')).toBe('gt.' + next.id)
})
it('sends five fields with a decimal string and checks the server projection', async () => {
  reply([row], 201)
  expect(await api.write(create, signal)).toEqual({ id: row.id })
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual(fields(row))
  expect(params().get('select')).toContain('hours_saved_per_week::text')
  expect(send.mock.calls[0][1]?.method).toBe('POST')
})
it.each([[], [next, row], [{ ...row, status: 'Testing' }], [{ ...row, manager_comment: 'review' }],
  [{ ...row, title: 'different' }]])('does not confirm unexpected insert response %#', async (...data) => {
  reply(data)
  expect(await api.write(create, signal)).toBe('uncertain')
})
it('restricts updates and deletes by identity, accepts concurrent review and ignores equivalent hours', async () => {
  const input = { ...row, title: 'New', hours_saved_per_week: row.hours_saved_per_week + '0' }
  reply([{ ...input, status: 'Testing', manager_comment: 'new' }])
  expect(await api.write({ kind: 'update', input, original: row }, signal)).toEqual({ id: row.id })
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({ title: 'New' })
  reply([next]); reply([])
  const remove = { kind: 'delete', original: row } as const
  expect(await api.write(remove, signal)).toBe('uncertain')
  expect(await api.write(remove, signal)).toBe('missing')
  for (let i = 0; i < 3; i++) {
    expect(params(i).get('id')).toBe('eq.' + row.id)
    expect(params(i).get('user_id')).toBe('eq.' + owner)
    expect(params(i).has('updated_at')).toBe(false)
  }
})
it.each([[503, 'unknown', 'uncertain'], [409, '23503', 'department'], [403, '42501', 'rejected']] as const)(
  'does not retry status %i', async (status, code, expected) => {
    reply({ code }, status)
    expect(await api.write(create, signal)).toBe(expected)
    expect(send).toHaveBeenCalledTimes(1)
  })
