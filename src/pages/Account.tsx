import { useAuth } from '../auth/AuthProvider'

export default function Account() {
  const { phase } = useAuth()
  return <>
    <h1>My account</h1>
    <p>You’re signed in to AI Use-Case Tracker.</p>
    {phase === 'manager' && <a className="primary" href="/manager">Manager access</a>}
  </>
}
