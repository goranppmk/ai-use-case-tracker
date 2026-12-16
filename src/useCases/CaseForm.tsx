import { useEffect, useRef, useState } from 'react'
import { blank, errors, fields, tools, type Case, type Department, type Fields } from './model'

const labels = {
  title: 'Title', problem: 'Problem it solves', ai_tool: 'AI tool',
  department_id: 'Department', hours_saved_per_week: 'Hours saved per week',
}

type Props = {
  editor: Case | 'new'
  choices: Department[]
  busy: boolean
  save: (input: Fields) => void
  cancel: () => void
}

export default function CaseForm({ editor, choices, busy, save, cancel }: Props) {
  const [draft, setDraft] = useState(() => editor === 'new' ? blank : fields(editor))
  const [attempted, setAttempted] = useState(false)
  const [pasteError, setPasteError] = useState<Partial<Fields>>({})
  const form = useRef<HTMLFormElement>(null)
  const issues = { ...errors(draft, choices), ...pasteError }
  const selected = choices.some(d => d.id === draft.department_id)
  useEffect(() => { form.current?.querySelector('input')?.focus() }, [])

  return <form ref={form} autoComplete="off" noValidate onSubmit={event => {
    event.preventDefault()
    if (busy) return
    setAttempted(true)
    const first = Object.keys(issues)[0]
    if (first) document.getElementById(first)?.focus()
    else save(draft)
  }}>
    <fieldset disabled={busy}>
      <legend>{editor === 'new' ? 'New use case' : 'Edit use case'}</legend>
      {(Object.keys(labels) as (keyof Fields)[]).map(key => {
        const error = (attempted || (key === 'department_id' && draft.department_id)) && issues[key]
        const props = {
          id: key, required: true, value: draft[key],
          'aria-invalid': !!error, 'aria-describedby': error ? key + '-error' : undefined,
          onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
            const remaining = { ...pasteError }
            delete remaining[key]
            setPasteError(remaining)
            setDraft({ ...draft, [key]: event.target.value })
          },
        }
        return <div key={key}>
          <label htmlFor={key}>{labels[key]}</label>
          {key === 'problem' ? <textarea {...props} rows={4} /> :
            key === 'department_id' || key === 'ai_tool' ?
              <select {...props} value={key === 'department_id' && !selected ? '' : props.value}>
                <option value="">Select an option</option>
                {key === 'ai_tool' ? tools.map(tool => <option key={tool}>{tool}</option>) :
                  choices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select> :
              <input {...props} inputMode={key === 'title' ? 'text' : 'decimal'}
                onPaste={event => {
                  // Single-line inputs silently remove newlines before onChange.
                  const pasted = event.clipboardData.getData('text')
                  if (/[\r\n]/.test(pasted)) {
                    event.preventDefault()
                    setAttempted(true)
                    setPasteError({ ...pasteError, [key]: 'Paste a single line or type a new value.' })
                  }
                }} />}
          {error && <div className="error" id={key + '-error'} role="alert">{error}</div>}
        </div>
      })}
      <div className="actions">
        <button type="button" className="secondary" onClick={cancel}>Cancel</button>
        <button disabled={!choices.length || (!!draft.department_id && !selected)}>Save</button>
      </div>
    </fieldset>
  </form>
}
