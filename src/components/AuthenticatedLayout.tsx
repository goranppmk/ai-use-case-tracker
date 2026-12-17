import { useEffect } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { verified } from '../auth/state'
import MyUseCases from '../pages/MyUseCases'
import Account from '../pages/Account'
import Manager from '../pages/Manager'
import Dashboard from '../pages/Dashboard'
import Login from '../pages/Login'
import Register from '../pages/Register'

function Redirect({ path }: { path: '/account' | '/login' }) {
  useEffect(() => { location.replace(path) }, [path])
  return <p role="status">Redirecting…</p>
}

export default function AuthenticatedLayout({ path }: { path: string }) {
  const { phase, access, message, recovery, retry, logout } = useAuth()
  const form = path === '/login' || path === '/register'
  if (phase === 'signedOut' || phase === 'authenticating') {
    if (!form) return <Redirect path="/login" />
    return path === '/register' ? <Register /> : <Login />
  }
  if (verified(phase)) {
    if (form) return <Redirect path="/account" />
    const wide = path === '/my-use-cases' || path === '/dashboard'
    return <section key={access?.generation} className={wide ? 'panel workspace' : 'panel'} data-private="">
      <div className="role">{phase === 'manager' ? 'Manager' : 'Employee'}</div>
      {path === '/my-use-cases' && access ? <MyUseCases access={access} />
        : path === '/manager' ? <Manager /> : path === '/dashboard' ? <Dashboard /> : <Account />}
      <div className="actions">
        <a href="/">Home</a>
        <button className="secondary" onClick={logout}>Log out</button>
      </div>
    </section>
  }
  if (phase !== 'unavailable' && phase !== 'unconfirmed') {
    return <p role="status">{phase === 'loggingOut' ? 'Signing out…' : 'Checking your session…'}</p>
  }
  return <section className="panel">
    <h1>{phase === 'unconfirmed' ? 'Sign-out unconfirmed'
      : recovery === 'config' || recovery === 'storage' ? 'Authentication unavailable' : 'Account check incomplete'}</h1>
    <p role="alert">{message}</p>
    {recovery === 'fresh' && <p>The local session is gone. Server revocation is uncertain. Contact the project owner if needed.</p>}
    <div className="actions">
      {recovery === 'fresh' ? <button onClick={logout}>Return to login</button>
        : recovery === 'retry' ? <button onClick={logout}>Retry sign-out</button>
        : recovery ? <button onClick={() => location.reload()}>Reload</button>
        : <><button onClick={retry}>Check again</button><button className="secondary" onClick={logout}>Log out</button></>}
      <a href="/">Home</a>
    </div>
  </section>
}
