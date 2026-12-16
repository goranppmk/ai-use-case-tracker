import { useAuth } from '../auth/AuthProvider'
import type { ReviewAccess } from '../auth/state'
import { useManagerReview } from '../managerReview/useManagerReview'
import ReviewForm from '../managerReview/ReviewForm'
import { statuses } from '../useCases/model'

export default function Manager() {
  const { phase, access } = useAuth()
  const allowed = phase === 'manager' && access?.review
  return <>
    <h1>{allowed ? 'Manager access' : 'Access denied'}</h1>
    <p>{allowed ? 'Your manager role has been verified.' : 'This page is available to managers only.'}</p>
    {allowed && <ReviewWorkspace access={allowed} />}
    <a className="primary" href="/account">My account</a>
  </>
}

function ReviewWorkspace({ access }: { access: ReviewAccess }) {
  const w = useManagerReview(access)
  const { data, rows, editing, busy } = w
  const names = new Map(data?.departments.map(d => [d.id, d.name]))
  const displayed = editing ? [editing] : rows
  return <section className="workspace reviews" aria-labelledby="reviews-title">
    <h2 id="reviews-title">Manager Review</h2>
    <div role="status">{busy || w.message}</div>
    {w.error && <div role="alert" tabIndex={-1} id="review-error" className="error">
      {w.error}
      {w.conflict && <div className="whitespace-pre-wrap">
        Current review for {w.conflict.title} ({w.conflict.id}) · {w.conflict.status}
        <br />{w.conflict.manager_comment?.trim() ? w.conflict.manager_comment : 'No manager comment'}
      </div>}
    </div>}
    {w.locked && !busy && <div role="alert" tabIndex={-1} id="review-lock">
      {w.reviewable ? <section aria-labelledby="recovery-title">
        <h3 id="recovery-title">Review recovery</h3>
        <dl className="mb-4">
          <dt>Case reference</dt><dd className="font-mono text-sm">{w.reviewable.row.id}</dd>
          <dt>Current status</dt><dd>{w.reviewable.row.status}</dd>
          <dt>Manager comment</dt><dd>{w.reviewable.row.manager_comment ?? 'No manager comment'}</dd>
        </dl>
        <button onClick={w.acknowledge}>I reviewed the current values</button>
      </section> :
        'Review changes are paused. Refresh to check again. Do not repeat the request.'}
    </div>}
    {!editing && <>
      {data && <div className="review-filters">
        <div>
          <label htmlFor="review-department">Department</label>
          <select id="review-department" value={w.department} disabled={!!busy && w.locked} onChange={event => w.setDepartment(event.target.value)}>
            <option value="">All departments</option>
            {w.department && !names.has(w.department) && <option value={w.department} disabled>Unavailable</option>}
            {data.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="review-status">Status</label>
          <select id="review-status" value={w.status} disabled={!!busy && w.locked} onChange={event => w.setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {statuses.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
      </div>}
      <button className="secondary" id="refresh-reviews" disabled={!!busy} onClick={w.reload}>Refresh</button>
      {rows === null && <p role="alert">Filter unavailable. Clear it or choose a current option.</p>}
      {!busy && rows?.length === 0 && <p role="status">
        {data?.rows.length ? 'No matching use cases.' : 'No use cases yet.'}
      </p>}
    </>}
    {data && displayed?.map(row => <article key={row.id}>
      <h3>{row.title}</h3>
      <div className="role">{row.status}</div>
      <dl>
        <dt>Author</dt><dd>{data.authors.get(row.user_id)}</dd>
        <dt>Department</dt><dd>{names.get(row.department_id)}</dd>
        <dt>AI tool</dt><dd>{row.ai_tool}</dd>
        <dt>Hours saved per week</dt><dd>{row.hours_saved_per_week}</dd>
        <dt>Problem it solves</dt><dd>{row.problem}</dd>
        <dt>Manager comment</dt><dd>{row.manager_comment?.trim() ? row.manager_comment : 'No manager comment'}</dd>
        <dt>Case reference</dt><dd className="font-mono text-sm">{row.id}</dd>
      </dl>
      {editing ? <ReviewForm original={editing} busy={!!busy} save={w.save} cancel={w.cancel} /> :
        <div className="actions">
          <button id={'review-' + row.id} disabled={!!busy || w.locked || !rows}
            onClick={() => w.open(row)}>Review</button>
        </div>}
    </article>)}
  </section>
}
