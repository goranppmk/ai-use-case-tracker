import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { departments, validate, type Field } from '../auth/validation'

export default function AuthForm({ signup }: { signup: boolean }) {
  const { submit, phase, message } = useAuth()
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({})
  const busy = phase === 'authenticating'
  const title = signup ? 'Create account' : 'Log in'
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const field = (id: Field) => form.elements.namedItem(id) as HTMLInputElement
    const email = field('email').value.trim()
    const password = field('password').value
    const name = field('name')?.value.trim() ?? ''
    const department = field('department')?.value ?? ''
    const invalid = validate({ email, password, name, department }, signup)
    setErrors(invalid)
    const first = Object.keys(invalid)[0] as Field | undefined
    if (first) {
      field(first).focus()
      return
    }
    field('password').value = ''
    submit({ email, password, registration: signup ? { full_name: name, department_id: department } : undefined })
  }
  function control(id: Field, label: string, autocomplete?: string) {
    const hint = id === 'password' && signup && !errors[id]
    const props = { id, required: true, 'aria-invalid': !!errors[id],
      'aria-describedby': hint || errors[id] ? id + '-note' : undefined }
    return <div>
      <label htmlFor={id}>{label}</label>
      {id === 'department' ? <select {...props} defaultValue="">
        <option value="" disabled>Choose a department</option>
        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select> : <input {...props} type={id === 'name' ? 'text' : id} autoComplete={autocomplete} />}
      {errors[id] && <div className="error" role="alert" id={id + '-note'}>{errors[id]}</div>}
      {hint && <small id="password-note">Use at least 6 characters.</small>}
    </div>
  }
  return <section className="panel">
    <div className="eyebrow">AI Use-Case Tracker</div>
    <h1>{title}</h1>
    <form noValidate onSubmit={send}>
      <fieldset disabled={busy}>
        {signup && control('name', 'Full name', 'name')}
        {control('email', 'Email address', 'email')}
        {signup && control('department', 'Department')}
        {control('password', 'Password', signup ? 'new-password' : 'current-password')}
        {message && <div className="error" role="alert">{message}</div>}
        <button type="submit">{title}</button>
      </fieldset>
      <div role="status">{busy && (signup ? 'Creating account…' : 'Logging in…')}</div>
    </form>
    <div className="actions">
      <a href="/">Home</a>
      <a href={signup ? '/login' : '/register'}>{signup ? 'Log in' : 'Sign up'}</a>
    </div>
  </section>
}
