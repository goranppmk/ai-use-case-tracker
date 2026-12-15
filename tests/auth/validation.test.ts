import { expect, it } from 'vitest'
import { departments, validate } from '../../src/auth/validation'

const valid = { email: 'local@example.invalid', name: 'Alex', password: '123456', department: departments[0].id }
it('accepts all five approved pairs', () => {
  expect(departments.map(d => d.name)).toEqual(['Production', 'Quality', 'Logistics', 'Finance', 'HR'])
  departments.forEach(({ id }, i) => {
    expect(id).toBe('00000000-0000-4000-8000-00000000000' + (i + 1))
    expect(validate({ ...valid, department: id }, true)).toEqual({})
  })
})
it.each([['name', '  '], ['email', '@'], ['password', '12345'], ['department', ''],
  ['department', '00000000-0000-4000-8000-000000000009']])('rejects invalid %s %#', (field, value) => {
  expect(validate({ ...valid, [field]: value }, true)).toHaveProperty(field)
})
it('does not apply signup length policy to login', () => {
  expect(validate({ ...valid, password: 'x' }, false)).toEqual({})
})
