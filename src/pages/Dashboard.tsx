import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider'
import type { ReviewAccess } from '../auth/state'
import { summarize } from '../managerReview/dashboard'

export default function Dashboard() {
  const { phase, access } = useAuth()
  const review = phase === 'manager' && access?.review
  return <>
    {review ? <ManagerDashboard access={review} /> : <>
      <h1>Access denied</h1>
      <p>This page is available to managers only.</p>
    </>}
    <a className="primary" href="/account">My account</a>
  </>
}

function ManagerDashboard({ access }: { access: ReviewAccess }) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<ReturnType<typeof summarize> | 'loading' | 'error'>('loading')

  useEffect(() => {
    const job = new AbortController()
    const signal = AbortSignal.any([access.signal, job.signal])
    async function load() {
      try {
        const collection = await access.api.load(signal)
        if (!signal.aborted) setResult(summarize(collection))
      } catch {
        if (!signal.aborted) setResult('error')
      }
    }
    void load()
    return () => job.abort()
  }, [access, attempt])

  return <>
    <h1>Management Dashboard</h1>
    <div role="status">{result === 'loading' ? 'Loading dashboard…' :
      result === 'error' ? '' : result.empty ? 'No use cases yet.' :
      result.total === '0' ? 'No weekly savings recorded yet.' :
      <span className="sr-only">Dashboard loaded.</span>}</div>
    {result === 'error' && <>
      <p role="alert" className="error">Could not load the complete dashboard.</p>
      <button className="mt-3" onClick={() => {
        setResult('loading')
        setAttempt(value => value + 1)
      }}>Try again</button>
    </>}
    {typeof result === 'object' && <div className="dashboard tabular-nums">
      <div className="mt-5 rounded-2xl bg-blue-800 p-5 text-white">
        <h2>Hours saved per week</h2>
        <div className="text-4xl font-bold">{result.total}</div>
        <div className="mt-2 text-sm">All savings include only cases marked In use.</div>
      </div>
      <h2 className="mt-6">Use cases by status</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {result.statuses.map(({ name, count }) =>
          <li key={name} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="text-sm text-secondary">{name}</span>
            <strong className="block text-2xl">{count}</strong>
          </li>)}
      </ul>
      <table>
        <caption>Weekly savings by department</caption>
        <thead><tr><th scope="col">Department</th><th scope="col">Hours saved per week</th></tr></thead>
        <tbody>{result.departments.map(({ id, name, hours }) =>
          <tr key={id}><th scope="row">{name}</th><td>{hours}</td></tr>)}</tbody>
      </table>
      <table aria-describedby="tool-counts">
        <caption>AI tool usage and savings</caption>
        <thead><tr>
          <th scope="col">AI tool</th><th scope="col">Cases</th><th scope="col">Hours saved per week</th>
        </tr></thead>
        <tbody>{result.tools.map(({ name, count, hours }) =>
          <tr key={name}><th scope="row">{name}</th><td>{count}</td><td>{hours}</td></tr>)}</tbody>
      </table>
      <p className="text-sm" id="tool-counts">Tool counts include cases in all four statuses.</p>
    </div>}
  </>
}
