export type Role = 'employee' | 'manager'
export type Phase = 'initializing' | 'signedOut' | 'authenticating' | 'verifying' | Role
  | 'unavailable' | 'loggingOut' | 'unconfirmed'

// Comparison data only. Never persist or queue a request for replay.
export type PendingCase = { inFlight: boolean } & (
  | { kind: 'create', baseline: Set<string>, values: Partial<import('../useCases/model').Fields> }
  | { kind: 'update', id: string, values: Partial<import('../useCases/model').Fields> }
  | { kind: 'delete', id: string }
)
export type ReviewAccess = {
  api: ReturnType<import('./client').Client['reviews']>
  barrier: { current?: import('../managerReview/model').ReviewMarker }
  signal: AbortSignal
}
export type Access = {
  review?: ReviewAccess
  barrier: { current?: PendingCase }
  generation: number
  signal: AbortSignal
  cases: ReturnType<import('./client').Client['cases']>
}
export type State = {
  access?: Access
  phase: Phase
  message?: string
  recovery?: 'reload' | 'retry' | 'fresh' | 'config' | 'storage'
}
export const pendingKey = 'tracker:ljeazwtczjdmlegroeha:pending-logout'
export function pendingLogout() {
  const probe = pendingKey + ':check'
  localStorage.setItem(probe, 'ok')
  if (localStorage.getItem(probe) !== 'ok') throw new Error()
  localStorage.removeItem(probe)
  return localStorage.getItem(pendingKey)
}
export const storageFailure: State = {
  phase: 'unavailable', recovery: 'storage',
  message: 'Browser storage is unavailable. Enable storage and reload. Sign-out and reload protection cannot be confirmed.',
}
export function verified(phase: Phase): phase is Role {
  return phase === 'employee' || phase === 'manager'
}
