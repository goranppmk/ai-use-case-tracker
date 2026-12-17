import { useAuth } from '../auth/AuthProvider'

export default function Account() {
  const { phase, access } = useAuth()
  return <>
    <h1>My account</h1>
    <p>You’re signed in to AI Use-Case Tracker.</p>
    <div><a className="primary" href="/my-use-cases">My use cases</a></div>
    {phase === 'manager' && <a className="primary" href="/manager">Manager access</a>}
    {phase === 'manager' && access?.review &&
      <div><a className="primary" href="/dashboard">Management Dashboard</a></div>}
  </>
}
