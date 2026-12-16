import { createClient } from '@supabase/supabase-js'
import { beforeEach, expect, it, vi } from 'vitest'
import { reviewRepository } from '../../src/managerReview/repository'
import type { PendingReview, Patch } from '../../src/managerReview/model'
import type { Case } from '../../src/useCases/model'

const id = (n: number) => '10000000-0000-4000-8000-' + String(n).padStart(12, '0')
const sample: Case = {
  id: id(1), user_id: id(2), title: 'Same', problem: 'Report', department_id: id(3),
  created_at: '2026-12-16T11:11:11.123456+00:00', hours_saved_per_week: '3.123456789123456789',
  ai_tool: 'Copilot', status: 'Idea', manager_comment: null,
}
const send = vi.fn<typeof fetch>()
const verify = vi.fn(async () => {})
const sdk = createClient('https://example.invalid', 'synthetic', {
  accessToken: async () => 'offline', global: { fetch: send },
})
const repo = reviewRepository(sdk, verify, signal => signal)
const signal = new AbortController().signal
const pending = (patch: Patch): PendingReview => ({ id: sample.id, patch, state: 'sending' })
const query = () => new URL(String(send.mock.calls[0][0])).searchParams
beforeEach(() => { send.mockReset(); verify.mockClear() })

it('exhausts all three streams past 50 with short pages, ties and distinct authors sharing names', async () => {
  const expected = Array.from({ length: 58 }, (_, i) => ({
    ...sample, id: id(100 - i), user_id: id(i + 1), department_id: id(i + 1),
    hours_saved_per_week: i ? '0' : sample.hours_saved_per_week,
    created_at: i > 26 ? '2026-12-16T11:11:11.123455+00:00' : sample.created_at,
  }))
  const counts = new Map<string, number>()
  send.mockImplementation(async input => {
    const { pathname, searchParams: q } = new URL(String(input))
    const page = counts.get(pathname) ?? 0
    counts.set(pathname, page + 1)
    const start = page * 17
    expect(q.get('limit')).toBe('50')
    const group = expected.slice(start, start + 17)
    if (pathname.endsWith('use_cases')) {
      expect(q.get('order')).toBe('created_at.desc,id.desc')
      expect(q.has('user_id')).toBe(false)
      expect(q.get('select')).toContain('hours_saved_per_week::text')
      if (page) {
        const last = expected[Math.min(start, expected.length) - 1]
        expect(q.get('or')).toBe(`(created_at.lt.${last.created_at},and(created_at.eq.${last.created_at},id.lt.${last.id}))`)
      }
      return Response.json(group)
    }
    expect(q.get('order')).toBe('id.asc')
    if (page) expect(q.get('id')).toBe('gt.' + id(Math.min(start, expected.length)))
    if (pathname.endsWith('rpc/case_authors')) {
      expect(q.get('select')).toBe('id,full_name')
      return Response.json(group.map(row => ({ id: row.user_id, full_name: 'Same Name' })))
    }
    return Response.json(group.map(row => ({ id: row.department_id, name: row.id })))
  })
  const data = await repo.load(signal)
  expect(data.rows).toEqual(expected)
  expect(data.authors.size).toBe(58)
  expect(data.departments).toHaveLength(58)
  expect([...counts.values()]).toEqual([5, 5, 5])
  expect(verify).toHaveBeenCalledTimes(2)
})

it.each(['missing author', 'later failure', 'repeated author', 'loop', 'number', 'wrong order'])(
  'discards incomplete data on %s', async failure => {
    send.mockImplementation(async input => {
      const { pathname, searchParams: q } = new URL(String(input))
      if (pathname.endsWith('use_cases')) {
        if (q.has('or') && failure === 'later failure') return Response.json({}, { status: 500 })
        if (q.has('or') && failure !== 'loop') return Response.json([])
        if (failure === 'wrong order') return Response.json([sample, { ...sample, id: id(9) }])
        return Response.json([failure === 'number' ? { ...sample, hours_saved_per_week: 3 } : sample])
      }
      if (pathname.endsWith('departments')) return Response.json(q.has('id') ? [] : [{ id: id(3), name: 'A' }])
      return Response.json(failure === 'missing author' || (q.has('id') && failure !== 'repeated author')
        ? [] : [{ id: id(2), full_name: 'User' }])
    })
    await expect(repo.load(signal)).rejects.toThrow()
  })
it('rejects an HTTP-successful empty collection after demotion', async () => {
  send.mockImplementation(async () => Response.json([]))
  verify.mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error())
  await expect(repo.load(signal)).rejects.toThrow()
})

it.each([null, '', 'null', ' + % & , (x) "Ω"\nSecond'])('atomically compares the original comment %j', async comment => {
  const original = { ...sample, manager_comment: comment }
  const request = pending({ status: 'Testing', manager_comment: comment === null ? 'Added' : null })
  send.mockResolvedValueOnce(Response.json([{ ...original, ...request.patch, title: 'Concurrent' }]))
  await repo.write(original, request, signal)
  expect(request.state).toBe('confirmed')
  expect(send).toHaveBeenCalledOnce()
  expect(send.mock.calls[0][1]?.method).toBe('PATCH')
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual(request.patch)
  expect(query().get('id')).toBe('eq.' + sample.id)
  expect(query().get('status')).toBe('eq.Idea')
  expect(query().get('manager_comment')).toBe(comment === null ? 'is.null' : 'eq.' + comment)
  expect(query().has('updated_at')).toBe(false)
})
it.each([{ status: 'Testing' }, { manager_comment: 'New' }])('accepts disjoint changes %#', async patch => {
  send.mockResolvedValueOnce(Response.json([{ ...sample, status: 'In use', manager_comment: 'Other', ...patch }]))
  const request = pending(patch)
  await repo.write(sample, request, signal)
  expect(request.state).toBe('confirmed')
  expect(query().has('status')).toBe('status' in patch)
  expect(query().has('manager_comment')).toBe('manager_comment' in patch)
  expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual(patch)
})
it.each(['timeout', 'abort', 'server', 'conflict', 'malformed', 'denied'])('handles %s without replay', async kind => {
  if (kind === 'timeout' || kind === 'abort') send.mockRejectedValueOnce(new DOMException('', kind === 'abort' ? 'AbortError' : 'TimeoutError'))
  else if (kind === 'server' || kind === 'denied') send.mockResolvedValueOnce(Response.json({ code: '42501' },
    { status: kind === 'server' ? 503 : 403 }))
  else send.mockResolvedValueOnce(Response.json(kind === 'conflict' ? [] : [sample, sample]))
  const request = pending({ status: 'Rejected', manager_comment: 'New' })
  await repo.write(sample, request, signal)
  expect(request.state).toBe(kind === 'conflict' ? 'zero' : kind === 'denied' ? 'rejected' :
    kind === 'malformed' ? 'returned' : 'unknown')
  expect(send).toHaveBeenCalledOnce()
})
it('rejects forged business fields before dispatch', async () => {
  const request = pending({ status: 'Testing', title: 'Forged' } as Patch)
  await expect(repo.write(sample, request, signal)).rejects.toThrow()
  expect(send).not.toHaveBeenCalled()
})

it.each([414, 503])('handles plain HTTP %s without dropping an exact predicate', async status => {
  const manager_comment = 'long & +'.repeat(1500)
  send.mockResolvedValueOnce(new Response('too long', { status }))
  const request = pending({ manager_comment: 'Edited' })
  await repo.write({ ...sample, manager_comment }, request, signal)
  expect(request.state).toBe(status === 414 ? 'limit' : 'unknown')
  expect(query().get('manager_comment')).toBe('eq.' + manager_comment)
  expect(send).toHaveBeenCalledOnce()
})
