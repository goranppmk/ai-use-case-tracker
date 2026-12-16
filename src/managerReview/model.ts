import { statuses, type Case, type Department } from '../useCases/model'

export type Collection = { rows: Case[], authors: Map<string, string>, departments: Department[] }
export type Review = Pick<Case, 'status' | 'manager_comment'>
export type Patch = Partial<Review>
export type PendingReview = {
  id: string
  patch: Patch
  fingerprint?: string
  original?: Patch
  state: 'sending' | 'unknown' | 'returned' | 'confirmed' | 'zero' | 'rejected' | 'limit'
}

export type ReviewMarker = PendingReview | {
  readonly state: PendingReview['state']
  fingerprint?: string
  id?: never
  patch?: never
  original?: never
}

export function reviewChanges(original: Case, status: string, comment: string): Patch {
  if (!statuses.includes(status) || comment.includes('\0')) throw new Error()
  const patch: Patch = {}
  if (status !== original.status) patch.status = status
  const next = comment.trim() ? comment : null
  if (comment !== (original.manager_comment ?? '') && next !== original.manager_comment) {
    patch.manager_comment = next
  }
  return patch
}

export function agrees(row: Review, patch: Patch) {
  return (patch.status === undefined || patch.status === row.status) &&
    (patch.manager_comment === undefined || patch.manager_comment === row.manager_comment)
}

export function filtered(data: Collection, department: string, status: string) {
  if ((department && !data.departments.some(d => d.id === department)) ||
    (status && !statuses.includes(status))) return null
  return data.rows.filter(row => (!department || row.department_id === department) &&
    (!status || row.status === status))
}
