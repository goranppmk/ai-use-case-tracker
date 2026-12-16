import { expect, it } from 'vitest'
import { agrees, filtered, reviewChanges } from '../../src/managerReview/model'
import { statuses, type Case } from '../../src/useCases/model'

const row: Case = {
  id: crypto.randomUUID(), user_id: crypto.randomUUID(), title: 'Report', problem: 'Text',
  created_at: '2026-12-16T01:02:03Z', ai_tool: 'Other', status: 'Idea', manager_comment: null,
  department_id: crypto.randomUUID(), hours_saved_per_week: '0',
}
it.each(statuses)('accepts %s without writing an untouched comment', status => {
  const original = { ...row, manager_comment: '  ' }
  expect(reviewChanges(original, status, '  ')).toEqual(status === 'Idea' ? {} : { status })
})
it('preserves exact text and differentiates null, literal null, blanks and removal', () => {
  expect(reviewChanges(row, 'Idea', '  ')).toEqual({})
  expect(reviewChanges(row, 'Idea', 'null')).toEqual({ manager_comment: 'null' })
  expect(reviewChanges({ ...row, manager_comment: 'A' }, 'Idea', '\n ')).toEqual({ manager_comment: null })
  const comment = ' Long\n' + 'a'.repeat(3000)
  expect(reviewChanges(row, 'Testing', comment)).toEqual({ status: 'Testing', manager_comment: comment })
  expect(agrees(row, { manager_comment: 'null' })).toBe(false)
  expect(agrees(row, { manager_comment: null })).toBe(true)
})
it('rejects invalid review text or status', () => {
  expect(() => reviewChanges(row, 'in use', '')).toThrow()
  expect(() => reviewChanges(row, 'In use', '\0')).toThrow()
})
it('intersects case department and status and rejects stale filters', () => {
  const departments = [row.department_id, crypto.randomUUID()].map(id => ({ id, name: 'Unit' }))
  const rows = departments.flatMap(d => statuses.map(status =>
    ({ ...row, id: crypto.randomUUID(), department_id: d.id, status })))
  const data = { rows, departments, authors: new Map() }
  expect(filtered(data, '', '')).toEqual(rows)
  for (const status of statuses) {
    expect(filtered(data, '', status)).toHaveLength(2)
    for (const d of departments) {
      expect(filtered(data, d.id, '')).toHaveLength(4)
      expect(filtered(data, d.id, status)).toEqual([rows.find(r => r.department_id === d.id && r.status === status)])
    }
  }
  expect(filtered(data, 'unknown', '')).toBeNull()
  expect(filtered(data, '', 'unknown')).toBeNull()
})
