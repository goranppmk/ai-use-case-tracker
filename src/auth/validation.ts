import departments from '../../docs/registration-departments.json'

export { departments }
export type Credentials = {
  email: string
  password: string
  registration?: { full_name: string, department_id: string }
}
export type Field = 'name' | 'email' | 'department' | 'password'
export function validate(values: Record<Field, string>, signup: boolean) {
  const errors: Partial<Record<Field, string>> = {}
  const { name, email, department, password } = values
  if (signup && !name.trim()) errors.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (signup && (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(department)
    || !departments.some(d => d.id === department))) errors.department = 'Choose a listed department.'
  if (!password) errors.password = 'Enter your password.'
  else if (signup && Array.from(password).length < 6) errors.password = 'Use at least 6 characters.'
  return errors
}
