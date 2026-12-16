import { useEffect, useRef, useState } from 'react'
import { digest } from '../auth/config'
import type { ReviewAccess } from '../auth/state'
import type { Case } from '../useCases/model'
import { agrees, filtered, type Collection, type Patch, type PendingReview, type ReviewMarker } from './model'

const limitMessage = 'Review rejected (HTTP 414). The comparison URL exceeds the server length limit. No text was shortened.'

export function useManagerReview({ api, barrier, signal }: ReviewAccess) {
  const [data, setData] = useState<Collection>()
  const [department, setDepartment] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Case>()
  const [busy, setBusy] = useState('Loading reviews…')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState<Case>()
  const [reviewable, setReviewable] = useState<{ marker: ReviewMarker, row: Case }>()
  const fingerprint = useRef('')
  const [target, focus] = useState('')
  const active = useRef<AbortController | null>(null)
  const rows = data && filtered(data, department, status)

  async function run(label: string, work: (scope: AbortSignal) => Promise<void>) {
    if (active.current || signal.aborted) return
    const job = new AbortController()
    active.current = job
    const scope = AbortSignal.any([signal, job.signal])
    setBusy(label)
    setMessage('')
    setError('')
    setReviewable(undefined)
    setConflict(undefined)
    focus('')
    try {
      await work(scope)
    } catch {
      if (!scope.aborted) {
        setData(undefined)
        setEditing(undefined)
        const state = barrier.current?.state
        setError(state === 'confirmed' ? 'The server returned the saved review. Refresh to verify the latest data.' :
          state === 'limit' ? limitMessage :
          state ? 'Review unconfirmed. Refresh to check again. Do not repeat the request.' :
          'Could not load complete review data. Refresh to try again.')
        focus('refresh-reviews')
      }
    } finally {
      if (!scope.aborted && active.current === job) {
        active.current = null
        setBusy('')
      }
    }
  }

  async function refresh(scope: AbortSignal) {
    const pending = barrier.current
    // A response that arrives during these reads requires another fresh check.
    const outcome = pending?.state
    const next = await api.load(scope)
    scope.throwIfAborted()
    if (!pending) {
      setData(next)
      return
    }
    // load verifies manager access before and after reading. A definitive
    // refusal leaves no write to reconcile, even if the case disappeared.
    if (outcome === 'rejected' || outcome === 'limit') {
      if (pending !== barrier.current) return
      setData(next)
      delete barrier.current
      setError(outcome === 'limit' ? limitMessage : 'Review rejected. Check your access before continuing.')
      focus('review-error')
      return
    }
    const concealed = !pending.id
    let id = pending.id
    if (concealed && pending.fingerprint) {
      // Match only inside a fresh, authorized collection, never from stored selections.
      for (const row of next.rows) {
        scope.throwIfAborted()
        if (await digest(row.id) === pending.fingerprint) {
          if (id) throw new Error()
          id = row.id
        }
      }
    }
    scope.throwIfAborted()
    const detail = id && await api.detail(id, scope)
    scope.throwIfAborted()
    if (pending !== barrier.current) return
    setData(next)
    const latest = next.rows.find(row => row.id === id)
    const matches = pending.patch && detail && latest && agrees(detail, pending.patch) && agrees(latest, pending.patch)
    const visible = filtered(next, department, status)
    const remains = visible?.some(row => row.id === id)
    const index = rows?.findIndex(row => row.id === id) ?? 0
    const destination = remains ? latest : visible?.[Math.max(0, index)] ?? visible?.at(-1)
    focus(destination ? 'review-' + destination.id : 'review-department')
    // A disappearing row or a second edit between reads needs another check.
    const compared = pending.original
    const recovery = concealed || outcome === 'returned' || outcome === 'unknown' || outcome === 'sending'
    if (recovery && (!detail || !latest)) {
      setError('The affected case is missing or inaccessible. Review changes remain paused.')
      focus('review-lock')
      return
    }
    if ((recovery || outcome === 'zero') && (!!detail !== !!latest ||
      (detail && latest && (detail.id !== latest.id || detail.user_id !== latest.user_id ||
        detail.created_at !== latest.created_at || detail.status !== latest.status ||
        detail.manager_comment !== latest.manager_comment)))) {
      setMessage('Review unconfirmed. The record changed between reads. Refresh to check again.')
      focus('review-lock')
      return
    }
    if (concealed && latest && (outcome === 'confirmed' || outcome === 'returned')) {
      setMessage('Previous review details cleared. Check the refreshed results before continuing.')
      setReviewable({ marker: pending, row: latest })
      focus('review-lock')
      return
    } else if (outcome === 'zero' && detail && latest &&
      (!compared || agrees(detail, compared))) {
      setMessage('Review unconfirmed. No consistent change to the compared fields was found.')
      setReviewable({ marker: pending, row: latest })
      focus('review-lock')
      return
    } else if (outcome === 'confirmed' && matches) {
      setMessage(remains ? 'Review saved.' : 'Review saved. The case no longer matches these filters.')
    } else if (outcome === 'zero' || outcome === 'confirmed') {
      if (detail && latest) setConflict(latest)
      setError(!detail || !latest ? 'The case is no longer available.' :
        outcome === 'zero' ? 'Review not saved. A field you edited changed elsewhere. Check the current review before editing again.' :
          'The review changed after the server responded. Check the latest values.')
      focus('review-error')
    } else {
      setMessage(matches ? 'The requested values are visible. This does not confirm your request.' :
        'The requested review could not be confirmed.')
      if (outcome === 'returned' && latest && matches) setReviewable({ marker: pending, row: latest })
      focus('review-lock')
      return
    }
    delete barrier.current
  }

  const reload = () => run('Loading reviews…', refresh)
  useEffect(() => {
    void reload()
    return () => {
      active.current?.abort()
      active.current = null
    }
  }, [api, signal])

  useEffect(() => {
    if (!busy && target) document.getElementById(target)?.focus()
  }, [busy, target])

  function open(row: Case) {
    if (barrier.current) return
    return run('Checking the latest review…', async scope => {
      const current = await api.detail(row.id, scope)
      scope.throwIfAborted()
      if (!current || current.user_id !== row.user_id || !data ||
        !data.departments.some(d => d.id === current.department_id)) {
        await refresh(scope)
        scope.throwIfAborted()
        setError('Case unavailable or changed. Check the refreshed list.')
        focus('review-error')
        return
      }
      fingerprint.current = await digest(current.id)
      scope.throwIfAborted()
      setEditing(current)
      focus('new-status')
    })
  }

  function save(patch: Patch) {
    if (!editing || barrier.current || !Object.keys(patch).length) return
    return run('Saving review…', async scope => {
      const original: Patch = {}
      if ('status' in patch) original.status = editing.status
      if ('manager_comment' in patch) original.manager_comment = editing.manager_comment
      const pending: PendingReview = { id: editing.id, fingerprint: fingerprint.current, patch, original, state: 'sending' }
      barrier.current = pending
      try {
        await api.write(editing, pending, scope)
      } catch {
        // Only the pre-dispatch state proves the mutation was never sent.
        if (pending.state === 'sending') {
          pending.state = 'rejected'
          if (barrier.current === pending) delete barrier.current
          throw new Error()
        }
      }
      scope.throwIfAborted()
      if (pending.state === 'rejected' || pending.state === 'limit') {
        delete barrier.current
        setError(pending.state === 'limit' ? limitMessage : 'Review rejected. Check your changes or cancel and refresh.')
        focus('review-error')
        return
      }
      setEditing(undefined)
      setBusy('Checking the current review…')
      await refresh(scope)
    })
  }

  return {
    data, rows, department, setDepartment, status, setStatus, busy, message, error,
    editing, conflict, open, save, reload, locked: !!barrier.current, reviewable,
    cancel() {
      focus('review-' + editing?.id)
      setEditing(undefined)
      setError('')
    },
    acknowledge() {
      if (signal.aborted || active.current || !reviewable || reviewable.marker !== barrier.current ||
        !['returned', 'confirmed', 'zero'].includes(reviewable.marker.state)) return
      delete barrier.current
      setReviewable(undefined)
      setMessage('Results reviewed. The original outcome remains unconfirmed.')
      focus('review-department')
    },
  }
}
