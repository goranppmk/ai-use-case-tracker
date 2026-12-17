import { expect, it } from 'vitest'
import { summarize } from '../../src/managerReview/dashboard'
import { tools, type Case } from '../../src/useCases/model'

const departments = [{ id: 'p', name: 'Production' }, { id: 'q', name: 'Quality' }]
function sample(hours: string, tool = 'ChatGPT', status = 'In use', department = 'p'): Case {
  return {
    id: crypto.randomUUID(), title: 'Repeated', problem: 'Private', manager_comment: null,
    created_at: '2026-12-16T12:00:00Z', user_id: 'same author', department_id: department,
    hours_saved_per_week: hours, ai_tool: tool, status,
  }
}

it('counts all six cases but credits only active savings to the case department and tool', () => {
  const rows = [
    sample('1.25'), sample('0.5', 'Claude'), sample('2', 'ChatGPT', 'In use', 'q'),
    sample('4', 'Gemini', 'Idea'), sample('7', 'Gemini', 'Testing'), sample('8', 'Gemini', 'Rejected'),
  ]
  const result = summarize({ rows, departments })
  expect(result.total).toBe('3.75')
  expect(result.statuses.map(s => [s.name, s.count])).toEqual([
    ['Idea', 1], ['Testing', 1], ['In use', 3], ['Rejected', 1],
  ])
  expect(result.departments.map(d => [d.name, d.hours])).toEqual([['Production', '1.75'], ['Quality', '2']])
  expect(result.tools.map(t => [t.name, t.count, t.hours])).toEqual([
    ['Gemini', 3, '0'], ['ChatGPT', 2, '3.25'], ['Claude', 1, '0.5'], ['Copilot', 0, '0'], ['Other', 0, '0'],
  ])
})

it('keeps zero groups, counts zero-hour cases and breaks ties in shared order', () => {
  const rows = [sample('0', 'Other'), sample('12', 'Claude', 'Testing')]
  const result = summarize({ rows, departments })
  expect(result.empty).toBe(false)
  expect(result.total).toBe('0')
  expect(result.departments.map(d => d.hours)).toEqual(['0', '0'])
  expect(result.statuses.map(s => s.count)).toEqual([0, 1, 1, 0])
  expect(result.tools.map(t => t.name)).toEqual(['Claude', 'Other', 'ChatGPT', 'Copilot', 'Gemini'])
  expect(result.tools.map(t => t.count)).toEqual([1, 1, 0, 0, 0])
  expect(summarize({ rows: [], departments }).tools).toEqual(tools.map(name => ({ name, count: 0, hours: '0' })))
})

it('retains the smallest supported fraction alongside integer-only groups', () => {
  const tiny = '0.' + '0'.repeat(16382) + '1'
  const result = summarize({
    rows: [sample(tiny), sample('10', 'Other', 'In use', 'q')], departments,
  })
  expect(result.total).toBe('1' + tiny)
  expect(result.departments.map(d => d.hours)).toEqual([tiny, '10'])
  expect(result.tools.map(t => t.hours)).toEqual([tiny, '10', '0', '0', '0'])
})

it.each([
  ['0.1', '0.2', '0.3'],
  ['9007199254740993.999999999999999999', '0.000000000000000001', '9007199254740994'],
  ['3.123456789123456789', '2', '5.123456789123456789'],
  ['0.0001', '0.02', '0.0201'],
  ['9999999999999999999999', '1', '10000000000000000000000'],
])('adds %s and %s exactly in each savings group', (left, right, expected) => {
  const result = summarize({ rows: [sample(left), sample(right)], departments })
  expect([result.total, result.departments[0].hours, result.tools[0].hours]).toEqual(Array(3).fill(expected))
})
