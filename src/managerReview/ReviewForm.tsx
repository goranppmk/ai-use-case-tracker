import { useState } from 'react'
import { statuses, type Case } from '../useCases/model'
import { reviewChanges, type Patch } from './model'

type Props = {
  original: Case
  busy: boolean
  cancel: () => void
  save: (patch: Patch) => void
}

export default function ReviewForm({ original, busy, cancel, save }: Props) {
  const [status, setStatus] = useState(original.status)
  const [comment, setComment] = useState(original.manager_comment ?? '')
  const [error, setError] = useState('')
  return <form autoComplete="off" onSubmit={event => {
    event.preventDefault()
    if (busy) return
    try {
      const patch = reviewChanges(original, status, comment)
      if (!Object.keys(patch).length) return setError('No changes to save.')
      setError('')
      save(patch)
    } catch {
      setError('Choose an available status and enter valid text.')
    }
  }}>
    <fieldset disabled={busy}>
      <legend>Review this case</legend>
      <div>
        <label htmlFor="new-status">Review status</label>
        <select id="new-status" value={status} onChange={event => setStatus(event.target.value)}>
          {statuses.map(value => <option key={value}>{value}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="feedback">Manager comment (optional)</label>
        <textarea id="feedback" rows={4} value={comment} aria-describedby="comment-help"
          onChange={event => setComment(event.target.value)} />
        <small id="comment-help">Clear the text to remove the comment.</small>
      </div>
      {error && <div role="alert" className="error">{error}</div>}
      <div className="actions">
        <button type="button" className="secondary" onClick={cancel}>Cancel</button>
        <button>Save review</button>
      </div>
    </fieldset>
  </form>
}
