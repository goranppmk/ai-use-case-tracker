import { createContext, useContext, useEffect, useReducer, useRef, type ReactNode } from 'react'
import { controller } from './controller'
import type { State } from './state'
import type { Credentials } from './validation'

type Auth = State & { submit: (input: Credentials) => void, logout: () => void, retry: () => void }
const Context = createContext<Auth | null>(null)
export function useAuth() {
  const auth = useContext(Context)
  if (!auth) throw new Error('Missing AuthProvider')
  return auth
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer((_: State, next: State) => next, { phase: 'initializing' })
  const active = useRef<ReturnType<typeof controller> | null>(null)
  useEffect(() => {
    active.current = controller(dispatch)
    return active.current.mount()
  }, [])
  return <Context.Provider value={{
    ...state, submit: input => active.current?.submit(input),
    logout: () => active.current?.logout(), retry: () => active.current?.retry(),
  }}>{children}</Context.Provider>
}
