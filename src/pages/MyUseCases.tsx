import { useLayoutEffect, useRef } from 'react'
import type { Access } from '../auth/state'
import CaseForm from '../useCases/CaseForm'
import { useWorkspace } from '../useCases/useWorkspace'

export default function MyUseCases({ access }: { access: Access }) {
  const w = useWorkspace(access)
  const { rows, choices, selected, editor, recovery, busy } = w
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const element = dialog.current
    if (!selected || !element || access.signal.aborted) return
    element.showModal()
    const close = () => element.close()
    access.signal.addEventListener('abort', close)
    return () => {
      access.signal.removeEventListener('abort', close)
      close()
    }
  }, [selected, access])
  const names = new Map(choices?.map(d => [d.id, d.name]))
  return <>
    <h1>My use cases</h1>
    <a href="/account">My account</a>
    <div role="status">{[w.message, busy].filter(Boolean).join(' ')}</div>
    {w.failed && <p role="alert">Could not load the complete list. Refresh before making changes.</p>}
    {choices && !choices.length && <div role="alert">
      Departments unavailable. Saving is paused.
      <button className="secondary" disabled={!!busy} onClick={w.lookup}>Reload departments</button>
    </div>}
    {recovery && <div id="recovery" tabIndex={-1} role="alert">
      <p>The request is unconfirmed. A matching result cannot prove which request caused it.</p>
      {recovery.observed ? <>
        <p>{recovery.intent.kind === 'delete' ? 'The selected case is absent.' :
          recovery.intent.kind === 'update' ? 'The requested changes are visible.' :
          'Review the possible new entries below.'}</p>
        <button disabled={!!busy} onClick={w.acknowledge}>I reviewed the results</button>
      </> : <p>Changes may still be pending. Refresh to check again. Writes are paused.</p>}
    </div>}
    {editor ? <CaseForm editor={editor} choices={choices ?? []} busy={!!busy} save={w.save} cancel={w.cancel} /> :
      <div className="actions">
        <button id="create" disabled={w.blocked} onClick={w.create}>Create use case</button>
        <button id="refresh" className="secondary" disabled={!!busy} onClick={w.reload}>Refresh</button>
      </div>}
    {!w.failed && rows?.length === 0 && <p>No use cases yet.</p>}
    {!w.failed && rows?.map(row => <article key={row.id}>
      {recovery?.candidates.includes(row.id) && <strong>Possible new entry</strong>}
      <h2>{row.title}</h2>
      <div className="role">{row.status}</div>
      <dl>
        <dt>AI tool</dt><dd>{row.ai_tool}</dd>
        <dt>Hours saved per week</dt><dd>{row.hours_saved_per_week}</dd>
        <dt>Department</dt><dd>{names.get(row.department_id) ?? 'Unavailable'}</dd>
        <dt>Problem it solves</dt><dd>{row.problem}</dd>
        <dt>Manager comment</dt><dd>{row.manager_comment?.trim() ? row.manager_comment : 'No manager comment'}</dd>
      </dl>
      {!editor && <div className="actions">
        <button disabled={w.blocked} className="secondary" id={'edit-' + row.id}
          onClick={() => w.start(row)}>Edit</button>
        <button disabled={w.blocked} className="danger" id={'delete-' + row.id}
          onClick={() => w.select(row)}>Delete</button>
      </div>}
    </article>)}
    {selected && <dialog ref={dialog} aria-labelledby="delete-title" onCancel={event => {
      event.preventDefault()
      if (!busy) w.dismiss()
    }}>
      <h2 id="delete-title">Delete “{selected.title}”?</h2>
      <p>This action cannot be undone.</p>
      <div role="status">{busy}</div>
      <div className="actions">
        <button className="secondary" disabled={!!busy} onClick={w.dismiss}>Cancel</button>
        <button className="danger" disabled={!!busy} onClick={w.remove}>Confirm deletion</button>
      </div>
    </dialog>}
  </>
}
