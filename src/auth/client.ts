import { createClient, type Session } from '@supabase/supabase-js'
import { repository } from '../useCases/repository'
import { approvedKey, digest, origin } from './config'
import type { Credentials } from './validation'
import { cooldown, recordLimit } from './cooldown'

export const configurationError = new Error('Authentication unavailable')
export const unavailable = 'We could not verify your account. Check your connection and try again.'

async function sessionTag(token: string) {
  // For logout correlation only. Authorization always requires a server lookup.
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const { session_id } = JSON.parse(atob(part))
  if (typeof session_id !== 'string' || !session_id) throw new Error()
  return digest(session_id)
}

export function checkedURL(input: RequestInfo | URL) {
  const url = new URL(input instanceof Request ? input.url : input)
  if (url.origin !== origin || url.username || url.password) throw configurationError
  return url
}

function connect(key: string) {
  const bindings = new WeakMap<AbortSignal, { bearer: string, verify: () => Promise<void> }>()
  let rejected = false
  let logoutTarget = ''
  let revoked = false
  const sdk = createClient(origin, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    global: {
      fetch: async (input, init) => {
        const url = checkedURL(input)
        if (rejected) throw configurationError
        if (/^\/rest\/v1\/(use_cases|departments)$/.test(url.pathname)) {
          const expected = init?.signal && bindings.get(init.signal)
          if (!expected || init?.signal?.aborted) throw new Error()
          if (new Headers(init?.headers).get('Authorization') !== expected.bearer) {
            await expected.verify()
            throw new Error()
          }
        }
        const logout = url.pathname === '/auth/v1/logout'
        if (logout) {
          const token = new Headers(init?.headers).get('Authorization')?.split(' ')[1]
          if (!token || !logoutTarget || await sessionTag(token) !== logoutTarget) throw new Error()
        }
        const signal = AbortSignal.timeout(12000)
        const response = await fetch(input, {
          ...init, redirect: 'error', referrerPolicy: 'no-referrer',
          signal: init?.signal ? AbortSignal.any([signal, init.signal]) : signal,
        })
        if (logout) revoked = response.ok
        if (response.status === 429 && (url.pathname === '/auth/v1/signup' ||
          (url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password'))) {
          recordLimit(response)
        }
        if (response.status === 401) {
          const result = await response.clone().json().catch(() => null)
          if (/invalid api key/i.test(result?.message ?? '')) rejected = true
        }
        return response
      },
    },
  })
  function checkKey() {
    if (rejected) throw configurationError
  }
  async function current() {
    const { data, error } = await sdk.auth.getSession()
    checkKey()
    if (error?.code === 'refresh_token_not_found' || error?.code === 'refresh_token_already_used'
      || error?.code === 'session_not_found' || error?.code === 'session_expired') return null
    if (error) throw error
    return data.session
  }

  return {
    cases(session: Session, scope: AbortSignal, verify: () => Promise<void>) {
      return repository(sdk, session.user.id, verify, signal => {
        const bound = AbortSignal.any([scope, signal, AbortSignal.timeout(20000)])
        bindings.set(bound, { bearer: 'Bearer ' + session.access_token, verify })
        return bound
      })
    },
    subscribe(change: () => void) {
      const { data } = sdk.auth.onAuthStateChange(() => { change() })
      return () => data.subscription.unsubscribe()
    },
    current,
    tag: (session: Session) => sessionTag(session.access_token),
    async profile(session: Session) {
      const user = await sdk.auth.getUser(session.access_token)
      checkKey()
      if (user.error || !user.data.user || user.data.user.id !== session.user.id) throw new Error()
      const id = user.data.user.id
      const { data, error } = await sdk.from('profiles').select('id,role').eq('id', id).single()
      checkKey()
      if (error || data?.id !== id || (data.role !== 'employee' && data.role !== 'manager')) {
        throw new Error()
      }
      return data.role as 'employee' | 'manager'
    },
    async submit({ email, password, registration }: Credentials) {
      const blocked = cooldown()
      if (blocked) return blocked
      const result = registration
        ? await sdk.auth.signUp({ email, password, options: { data: registration } })
        : await sdk.auth.signInWithPassword({ email, password })
      checkKey()
      const { error, data } = result
      if (error?.status === 429) return cooldown() ??
        'Too many attempts. The wait time is unknown. Please try again later.'
      if (error?.code === 'invalid_credentials') return 'Check your email and password and try again.'
      if (error && (!error.status || error.status >= 500)) throw new Error()
      if (registration && !error && !data.session && data.user?.identities?.length) {
        return 'Registration returned no session. Please log in to continue.'
      }
      if (error || !data.session) return registration
        ? 'Could not confirm registration. Check your details and department, or try logging in.'
        : 'Check your email and password and try again.'
      return null
    },
    async logout(target: string) {
      logoutTarget = target
      revoked = false
      try {
        const { error } = await sdk.auth.signOut({ scope: 'local' })
        return !error && revoked
      } finally {
        logoutTarget = ''
      }
    },
  }
}

export type Client = ReturnType<typeof connect>
let singleton: Promise<Client> | undefined
export function client() {
  return singleton ??= approvedKey(import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY).then(key => {
    if (!key) throw configurationError
    return connect(key)
  })
}
