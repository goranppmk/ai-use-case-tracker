import { useEffect, useRef, useState } from 'react'
import type { Access, PendingCase } from '../auth/state'
import { changes, errors, matches, type Case, type Department, type Fields } from './model'
import type { Intent, Outcome } from './repository'

function comparison(intent: Intent): PendingCase {
  if (intent.kind === 'create') return {
    kind: 'create', baseline: intent.baseline, values: changes(intent.input), inFlight: true,
  }
  const id = intent.original.id
  return intent.kind === 'delete' ? { kind: 'delete', id, inFlight: true } :
    { kind: 'update', id, values: changes(intent.input, intent.original), inFlight: true }
}

type Recovery = { intent: PendingCase, candidates: string[], observed: boolean }
function reconcile(intent: PendingCase, rows: Case[]): Recovery {
  if (intent.inFlight) return { intent, candidates: [], observed: false }
  if (intent.kind === 'create') {
    const values = intent.values
    const candidates = rows.filter(row => !intent.baseline.has(row.id) &&
      matches(row, values)).map(row => row.id)
    return { intent, candidates, observed: candidates.length > 0 }
  }
  const current = rows.find(row => row.id === intent.id)
  const observed = intent.kind === 'delete' ? !current :
    !!current && matches(current, intent.values)
  return { intent, candidates: [], observed }
}

export function useWorkspace(access: Access) {
  const { cases, barrier } = access
  const [rows, setRows] = useState<Case[]>()
  const [choices, setChoices] = useState<Department[]>()
  const [editor, edit] = useState<Case | 'new'>()
  const [selected, select] = useState<Case>()
  const [busy, setBusy] = useState('Loading use cases…')
  const [message, report] = useState('')
  const [failed, setFailed] = useState(false)
  const [recovery, setRecovery] = useState<Recovery>()
  const active = useRef<AbortController | null>(null)
  const focus = useRef('')
  const [focusTarget, setFocusTarget] = useState('')

  async function run(label: string, work: (signal: AbortSignal) => Promise<void>) {
    if (active.current || access.signal.aborted) return
    const job = new AbortController()
    active.current = job
    const signal = AbortSignal.any([job.signal, access.signal])
    setBusy(label)
    setFocusTarget('')
    report('')
    try {
      await work(signal)
    } catch {
      if (!signal.aborted) report('Could not finish this action. Refresh your use cases.')
    } finally {
      if (!signal.aborted && active.current === job) {
        active.current = null
        setBusy('')
        setFocusTarget(focus.current)
        focus.current = ''
      }
    }
  }

  async function departments(signal: AbortSignal) {
    const result = await cases.departments(signal).catch(() => [])
    signal.throwIfAborted()
    setChoices(result)
    return result
  }

  async function refresh(signal: AbortSignal, pending?: PendingCase) {
    try {
      const result = await cases.list(signal)
      signal.throwIfAborted()
      setRows(result)
      setFailed(false)
      if (pending) {
        setRecovery(reconcile(pending, result))
        focus.current = 'recovery'
      }
      return result
    } catch {
      signal.throwIfAborted()
      setFailed(true)
      if (pending) setRecovery({ intent: pending, observed: false, candidates: [] })
      focus.current = 'refresh'
    }
  }

  function reload() {
    return run('Loading use cases…', async signal => {
      await Promise.all([departments(signal), refresh(signal, barrier.current)])
    })
  }

  useEffect(() => {
    void reload()
    return () => {
      active.current?.abort()
      active.current = null
    }
  }, [access])

  useEffect(() => {
    if (!busy && focusTarget) {
      (document.getElementById(focusTarget) ?? document.getElementById('create'))?.focus()
    }
  }, [busy, focusTarget])

  function start(row: Case) {
    return run('Checking the latest version…', async signal => {
      const current = await cases.one(row.id, signal).catch(() => undefined)
      signal.throwIfAborted()
      if (current) edit(current)
      else {
        report('Could not open this use case for editing.')
        await refresh(signal)
      }
    })
  }

  async function commit(intent: Intent, signal: AbortSignal) {
    signal.throwIfAborted()
    if (barrier.current) return
    const pending = comparison(intent)
    barrier.current = pending
    let result: Outcome
    try {
      result = await cases.write(intent, signal)
    } catch {
      result = 'uncertain'
    } finally {
      // A detached request may settle, but cannot clear another generation's lock.
      pending.inFlight = false
    }
    signal.throwIfAborted()
    if (result !== 'uncertain') delete barrier.current
    select(undefined)
    if (result === 'department' || result === 'rejected') {
      report(`Could not ${intent.kind} this use case.` +
        (result === 'department' ? ' Check your department selection.' : ' Check your access and details.'))
      if (result === 'department') await departments(signal)
      if (intent.kind === 'delete') focus.current = 'delete-' + intent.original.id
      return
    }
    edit(undefined)
    if (result === 'uncertain') {
      report(`Could not confirm the ${intent.kind} request. Do not repeat it.`)
      setBusy('Checking stored use cases…')
      await refresh(signal, pending)
      return
    }
    if (result === 'missing') report(`Could not confirm the ${intent.kind} request. The case may be unavailable.`)
    else report(intent.kind === 'delete' ? 'Use case deleted.' :
      intent.kind === 'create' ? 'Use case created.' : 'Use case updated.')
    setBusy('Refreshing use cases…')
    const fresh = await refresh(signal)
    if (!fresh) return
    if (intent.kind === 'delete') {
      const index = rows?.findIndex(row => row.id === intent.original.id) ?? 0
      focus.current = 'edit-' + (fresh[index] ?? fresh.at(-1))?.id
    } else focus.current = result === 'missing' ? 'create' : 'edit-' + result.id
  }

  function save(input: Fields) {
    if (!editor || recovery || failed) return
    return run('Checking and saving…', async signal => {
      const live = await departments(signal)
      signal.throwIfAborted()
      if (Object.keys(errors(input, live)).length) {
        report('Check your department before saving.')
        focus.current = 'department_id'
        return
      }
      if (editor === 'new') {
        const before = await cases.list(signal).catch(() => undefined)
        signal.throwIfAborted()
        if (!before) {
          report('Could not check existing use cases. Nothing was sent.')
          return
        }
        await commit({ kind: 'create', input, baseline: new Set(before.map(row => row.id)) }, signal)
      } else if (!Object.keys(changes(input, editor)).length) {
        report('No changes to save.')
      } else await commit({ kind: 'update', original: editor, input }, signal)
    })
  }

  return {
    rows, choices, editor, selected, busy, message, failed, recovery, reload, start, save,
    blocked: !!busy || !!recovery || failed || !rows,
    create() {
      setFocusTarget('')
      report('')
      edit('new')
    },
    cancel() {
      setFocusTarget(editor && editor !== 'new' ? 'edit-' + editor.id : 'create')
      edit(undefined)
      report('')
    },
    lookup: () => run('Loading departments…', async signal => { await departments(signal) }),
    select(row: Case) {
      setFocusTarget('')
      select(row)
    },
    dismiss() {
      setFocusTarget('delete-' + selected?.id)
      select(undefined)
    },
    remove() {
      if (selected && !recovery && !failed) {
        return run('Deleting use case…', signal => commit({ kind: 'delete', original: selected }, signal))
      }
    },
    acknowledge() {
      if (!access.signal.aborted && !active.current && recovery?.observed &&
        barrier.current === recovery.intent && !failed) {
        delete barrier.current
        setRecovery(undefined)
        report('Review complete. The original request remains unconfirmed.')
        setFocusTarget('create')
      }
    },
  }
}
