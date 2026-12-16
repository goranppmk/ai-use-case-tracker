import { expect, it } from 'vitest'
import { blank, changes, decimal, errors, tools, type Case } from '../../src/useCases/model'

it.each(['', '  ', '-', '-1', '.', '0.1.1', '1e', 'NaN', 'Infinity', '0xff', '1e131072',
  '1e-16384', '4e99999999999999999999', '1x'])('rejects %j', value => {
  expect(decimal(value)).toBeNull()
})
it('moves decimal points exactly at both numeric boundaries', () => {
  expect(decimal('1e131071')).toBe('1' + '0'.repeat(131071))
  expect(decimal('10e-16384')).toBe('0.' + '0'.repeat(16382) + '1')
  expect(decimal('+.000e+30')).toBe('0')
  expect(decimal('000123.4500e-4')).toBe('0.012345')
  expect(decimal('.123456789012345678901e2')).toBe('12.3456789012345678901')
})
it('checks all choices and excludes equivalent decimals from patches', () => {
  const id = crypto.randomUUID()
  const input = { ...blank, title: 'X', problem: 'A\nB', department_id: id, hours_saved_per_week: '0.0' }
  for (const ai_tool of tools) expect(errors({ ...input, ai_tool }, [{ id, name: 'A' }])).toEqual({})
  expect(Object.keys(errors({ ...blank, title: 'a\nb', problem: '\t ' }, []))).toHaveLength(5)
  expect(changes(input, { ...input, title: 'Y', hours_saved_per_week: '0' } as Case)).toEqual({ title: 'X' })
})
