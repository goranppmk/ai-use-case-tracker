import { useAuth } from '../auth/AuthProvider'

export default function Manager() {
  const allowed = useAuth().phase === 'manager'
  return <>
    <h1>{allowed ? 'Manager access' : 'Access denied'}</h1>
    <p>{allowed ? 'Your manager role has been verified.' : 'This page is available to managers only.'}</p>
    <a className="primary" href="/account">My account</a>
  </>
}
