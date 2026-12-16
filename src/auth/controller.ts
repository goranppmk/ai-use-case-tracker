import { client, configurationError, unavailable, type Client } from './client'
import { pendingKey, pendingLogout, storageFailure, type Access, type ReviewAccess, type State } from './state'
import type { Credentials } from './validation'

const waitMessage = 'This request is taking too long. Reload to check your session before trying again.'
const uncertain = 'Sign-out could not be confirmed. Your account is hidden on this device.'
const unmatched: State = {
  phase: 'unconfirmed', recovery: 'reload',
  message: 'The original session cannot be matched. Access is blocked. Contact the project owner to resolve sign-out, then reload.',
}
const config: State = {
  phase: 'unavailable', recovery: 'config',
  message: 'Authentication is unavailable. Please contact the project owner.',
}

export function controller(render: (state: State) => void) {
  let api: Client
  let unsubscribe: (() => void) | undefined
  let scope: AbortController | undefined
  // A verified generation can expire without ending the underlying session.
  let owner = ''
  let barrier: Access['barrier'] = {}
  let reviewBarrier: ReviewAccess['barrier'] = {}
  function concealReviews() {
    const pending = reviewBarrier.current
    if (!pending?.id) return
    // Detach the old capability. A late response may only settle this marker.
    delete reviewBarrier.current
    pending.id = ''
    pending.patch = {}
    delete pending.original
    reviewBarrier = { current: {
      fingerprint: pending.fingerprint,
      get state() { return pending.state },
    } }
  }
  function clearReviews() {
    delete reviewBarrier.current
    reviewBarrier = {}
  }
  function clearBarrier() {
    clearReviews()
    delete barrier.current
    barrier = {}
    owner = ''
  }
  let generation = 0
  let stopped = false
  let busy = false
  let target = ''
  let timer: number
  let scheduled: number
  let expiry: number
  let last: State = { phase: 'initializing' }

  function show(state: State) {
    if (stopped) return
    last = state
    render(state)
  }

  function invalidate() {
    if (scope) {
      scope.abort()
      scope = undefined
      document.querySelector<HTMLElement>('[data-private]')?.setAttribute('hidden', '')
    }
    window.clearTimeout(timer)
    window.clearTimeout(expiry)
    window.clearTimeout(scheduled)
    return ++generation
  }

  function begin(phase: State['phase']) {
    const id = invalidate()
    show({ phase })
    timer = window.setTimeout(() => {
      if (id !== generation) return
      invalidate()
      // Keep a timed-out mutation locked until a new document reconciles the SDK.
      show({ phase: phase === 'loggingOut' ? 'unconfirmed' : 'unavailable',
        message: waitMessage, recovery: 'reload' })
    }, 20000)
    return id
  }

  function fail(error: unknown) {
    show(error === configurationError ? config : { phase: 'unavailable', message: unavailable })
  }

  function marker() {
    try { return pendingLogout() }
    catch {
      invalidate()
      show(storageFailure)
      return undefined
    }
  }

  async function verify() {
    if (busy || stopped || !api) return
    const id = begin('verifying')
    // Retain the last correlation tag through read failures, never the role.
    const pending = marker()
    if (pending === undefined) return
    try {
      const session = await api.current()
      if (id !== generation) return
      if (pending === 'unknown' && session) return show(unmatched)
      const tag = session ? await api.tag(session) : ''
      if (id !== generation) return
      if (!session || tag !== target || owner !== session.user.id) clearBarrier()
      target = tag
      if (pending) {
        show(session && pending !== tag ? unmatched : {
          phase: 'unconfirmed', message: uncertain, recovery: session ? 'retry' : 'fresh',
        })
        return
      }
      if (!session) {
        show({ phase: 'signedOut' })
        return
      }
      const role = await api.profile(session)
      if (id !== generation) return
      if (role !== 'manager') concealReviews()
      const latest = await api.current()
      if (id !== generation) return
      if (latest?.access_token !== session.access_token || marker() !== null) {
        if (id === generation) change()
        return
      }
      const remaining = (session.expires_at ?? 0) * 1000 - Date.now()
      if (remaining <= 0) throw new Error()
      expiry = window.setTimeout(change, Math.min(remaining, 2147483647))
      owner = session.user.id
      scope = new AbortController()
      const signal = scope.signal
      const recheck = async () => {
        if (signal.aborted) throw new Error()
        try {
          if ((await api.current())?.access_token !== session.access_token || signal.aborted ||
            marker() !== null) throw new Error()
          const currentRole = await api.profile(session, signal)
          signal.throwIfAborted()
          if (currentRole !== role) {
            concealReviews()
            change()
            throw new Error()
          }
          if ((await api.current())?.access_token !== session.access_token ||
            marker() !== null || signal.aborted) throw new Error()
        } catch {
          if (!signal.aborted) {
            invalidate()
            fail(undefined)
          }
          throw new Error()
        }
      }
      const cases = api.cases(session, signal, recheck)
      const review = role === 'manager' ? {
        api: api.reviews(session, signal, recheck), signal, barrier: reviewBarrier,
      } : undefined
      show({ phase: role, access: { generation: id, signal, cases, barrier, review } })
    } catch (error) {
      if (id !== generation) return
      if (scope) invalidate()
      if (pending === 'unknown') show(unmatched)
      else if (pending) show({ phase: 'unconfirmed', message: uncertain, recovery: 'reload' })
      else fail(error)
    } finally {
      if (id === generation) window.clearTimeout(timer)
    }
  }

  // Never run SDK calls within its auth event callback.
  function change() {
    if (stopped || busy || !api) return
    invalidate()
    show({ phase: 'verifying' })
    scheduled = window.setTimeout(verify, 0)
  }

  async function start() {
    const id = begin('initializing')
    if (marker() === undefined) return
    try {
      const connection = await client()
      if (id !== generation) return
      api = connection
      unsubscribe = api.subscribe(change)
      change()
    } catch {
      if (id === generation) {
        invalidate()
        show(config)
      }
    }
  }

  async function submit(input: Credentials) {
    if (busy || stopped || last.phase !== 'signedOut' || marker() !== null) return
    busy = true
    const id = begin('authenticating')
    try {
      const message = await api.submit(input)
      if (id !== generation) return
      if (message) {
        if (await api.current()) throw new Error()
        if (id === generation) show({ phase: 'signedOut', message })
      } else if (input.registration) {
        const session = await api.current()
        if (!session || await api.profile(session) !== 'employee') throw new Error()
      }
      if (id === generation && !message) {
        busy = false
        change()
      }
    } catch (error) {
      if (id !== generation) return
      if (error === configurationError) show(config)
      else show({ phase: 'unavailable', recovery: 'reload', message: input.registration
        ? 'Registration could not be confirmed. Reload to check your session, then try logging in.'
        : 'Login could not be confirmed. Check your connection and reload.' })
    } finally {
      if (id === generation) {
        busy = false
        window.clearTimeout(timer)
      }
    }
  }

  async function logout() {
    if (busy || stopped || !api) return
    busy = true
    clearBarrier()
    const lastRecovery = last.recovery
    const id = begin('loggingOut')
    const original = target
    document.querySelector<HTMLElement>('[data-private]')?.setAttribute('hidden', '')
    try {
      const pending = marker()
      if (pending === undefined) {
        if (original) await api.logout(original)
        return
      }
      if (!pending) {
        // An unknown target blocks restoration but can never authorize revocation.
        try { localStorage.setItem(pendingKey, original || 'unknown') }
        catch {
          show(storageFailure)
          if (original) await api.logout(original).catch(() => false)
          return
        }
      }
      if (!original && !pending) return show(unmatched)
      const session = await api.current()
      if (id !== generation) return
      if (!session && pending && lastRecovery === 'fresh') {
        if (marker() !== pending) throw new Error()
        localStorage.removeItem(pendingKey)
        location.replace('/login')
        return
      }
      if (!session || !original || await api.tag(session) !== original ||
        marker() !== original || id !== generation) throw new Error()
      const revoke = async () => {
        const active = await api.current()
        if (!active || await api.tag(active) !== original || id !== generation ||
          marker() !== original) return false
        return api.logout(original)
      }
      const revoked = navigator.locks
        ? await navigator.locks.request(pendingKey + ':mutation', { ifAvailable: true },
          lock => lock ? revoke() : false)
        : await revoke()
      if (!revoked || await api.current() || id !== generation ||
        marker() !== original) throw new Error()
      localStorage.removeItem(pendingKey)
      location.replace('/login')
    } catch {
      if (id === generation) {
        show({ phase: 'unconfirmed', message: uncertain, recovery: 'reload' })
      }
    } finally {
      window.clearTimeout(timer)
      busy = false
    }
  }

  // Serialize mutations across cooperating tabs. Never queue stale actions.
  async function exclusive(action: () => Promise<void>) {
    if (busy || stopped) return
    if (!navigator.locks) return action()
    try {
      await navigator.locks.request(pendingKey + ':mutation', { ifAvailable: true }, async lock => {
        if (lock) await action()
        else if (!busy && !stopped) {
          invalidate()
          show({ phase: 'unavailable', recovery: 'reload',
            message: 'Another tab is updating your session. Reload when it finishes.' })
        }
      })
    } catch {
      if (!stopped) {
        invalidate()
        show(storageFailure)
      }
    }
  }

  function conceal() {
    document.querySelector<HTMLElement>('[data-private]')?.setAttribute('hidden', '')
    if (!busy && api) {
      invalidate()
      show({ phase: 'verifying' })
    }
  }
  function visibility() {
    if (document.hidden) conceal()
    else change()
  }
  function storage(event: StorageEvent) {
    if (!event.key || event.key === pendingKey || event.key.startsWith('sb-')) change()
  }
  function restore(event: PageTransitionEvent) {
    if (event.persisted) {
      conceal()
      if (barrier.current || reviewBarrier.current) change()
      else location.reload()
    }
  }
  return {
    submit: (input: Credentials) => exclusive(() => submit(input)),
    logout, retry: change,
    mount() {
      window.addEventListener('pagehide', conceal)
      window.addEventListener('pageshow', restore)
      window.addEventListener('storage', storage)
      document.addEventListener('visibilitychange', visibility)
      void start()
      return () => {
        stopped = true
        clearBarrier()
        invalidate()
        unsubscribe?.()
        window.removeEventListener('pagehide', conceal)
        window.removeEventListener('pageshow', restore)
        window.removeEventListener('storage', storage)
        document.removeEventListener('visibilitychange', visibility)
      }
    },
  }
}
