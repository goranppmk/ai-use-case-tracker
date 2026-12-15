import { useAuth } from '../auth/AuthProvider'
import { verified } from '../auth/state'

export default function Home() {
  const { phase } = useAuth()
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 320 184" className="mx-auto mb-8 w-80 max-w-full">
        <defs>
          <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1" fill="#bfdbfe" />
          </pattern>
          <linearGradient id="cover" x2="1" y2="1">
            <stop stopColor="#60a5fa" />
            <stop offset="1" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        <rect y="16" width="320" height="156" rx="78" fill="url(#dots)" />
        <g strokeLinejoin="round" strokeWidth="2">
          <path d="M64 122l96-48 96 48-96 48z" fill="#dbeafe" stroke="#93c5fd" />
          <path d="M64 98l96-48 96 48-96 48z" fill="white" stroke="#60a5fa" />
          <path d="M64 74l96-48 96 48-96 48z" fill="url(#cover)" stroke="#2563eb" />
        </g>
        <path fill="white" d="M160 42Q164 70 204 74Q164 78 160 106Q156 78 116 74Q156 70 160 42" />
        <path fill="#2563eb" d="M224 8q2 17 18 19-16 2-18 19-2-17-18-19 16-2 18-19M69 30l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
      </svg>
      <h1>AI Use-Case Tracker</h1>
      <p>
        This project explores how teams use AI at work by documenting real tasks
        and measuring how many hours AI saves each week.
      </p>
      <div className="actions justify-center">
        {verified(phase) ? <a className="primary" href="/account">My account</a> :
          <><a className="primary" href="/login">Log in</a><a className="secondary" href="/register">Sign up</a></>}
      </div>
    </>
  )
}
