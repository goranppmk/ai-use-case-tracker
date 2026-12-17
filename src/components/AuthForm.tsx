import { useEffect, useState, type FormEvent } from 'react'
import { cooldown } from '../auth/cooldown'
import { useAuth } from '../auth/AuthProvider'
import { departments, validate, type Field } from '../auth/validation'

export default function AuthForm({ signup }: { signup: boolean }) {
  const { submit, phase, message } = useAuth()
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({})
  const busy = phase === 'authenticating'
  const [limit, setLimit] = useState(cooldown)
  useEffect(() => {
    const refresh = () => setLimit(cooldown())
    refresh()
    const timer = window.setInterval(refresh, 1000)
    window.addEventListener('storage', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('storage', refresh)
    }
  }, [message, busy])
  const title = signup ? 'Create account' : 'Log in'
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || cooldown()) return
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
    {!signup && <aside aria-labelledby="demo-heading" className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm">
      <h2 id="demo-heading" className="text-base font-semibold">Demo manager</h2>
      <p className="mt-2">Shared demo. Anyone using this manager login can read all cases and change reviews. Enter fictional data only.</p>
      <dl className="my-3">
        <dt className="font-semibold">Demo email</dt>
        <dd><code>demo.manager@ljeazwtczjdmlegroeha.supabase.co</code></dd>
        <dt className="mt-2 font-semibold">Demo password</dt>
        <dd><code>qF5YxCdq1OC3qWdCA9!</code></dd>
      </dl>
      <p>Enter these details below to log in as a manager. To try the employee role, log out and choose Sign up to create a separate account.</p>
    </aside>}
    <form noValidate onSubmit={send}>
      <fieldset disabled={busy}>
        {signup && control('name', 'Full name', 'name')}
        {control('email', 'Email address', 'email')}
        {signup && control('department', 'Department')}
        {control('password', 'Password', signup ? 'new-password' : 'current-password')}
        {limit ? <div className="error" role="timer">{limit}</div>
          : message && <div className="error" role="alert">{message.startsWith('Too many attempts. Try again in ')
            ? 'You can try again now.' : message}</div>}
        <button type="submit" disabled={!!limit}>{title}</button>
      </fieldset>
      <div role="status">{busy && (signup ? 'Creating account…' : 'Logging in…')}</div>
    </form>
    <div className="actions">
      <a href="/">Home</a>
      <a href={signup ? '/login' : '/register'}>{signup ? 'Log in' : 'Sign up'}</a>
    </div>
  </section>
}
