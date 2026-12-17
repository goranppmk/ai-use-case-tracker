import { statuses, tools } from '../useCases/model'
import type { Collection } from './model'

// The repository supplies normalized, non-negative decimal strings.
export function summarize({ rows, departments }: Pick<Collection, 'rows' | 'departments'>) {
  let scale = 0
  for (const row of rows) {
    if (row.status === 'In use') {
      const fraction = row.hours_saved_per_week.split('.')[1]
      scale = Math.max(scale, fraction?.length ?? 0)
    }
  }

  function format(units: bigint) {
    if (!scale || !units) return units.toString()
    const digits = units.toString().padStart(scale + 1, '0')
    const point = digits.length - scale
    let end = digits.length
    while (end > point && digits[end - 1] === '0') end--
    return digits.slice(0, point) + (end > point ? '.' + digits.slice(point, end) : '')
  }

  const byStatus = new Map(statuses.map(name => [name, 0]))
  const byTool = new Map(tools.map(name => [name, { name, count: 0, units: 0n }]))
  const byDepartment = new Map(departments.map(({ id }) => [id, 0n]))
  let total = 0n
  for (const row of rows) {
    const count = byStatus.get(row.status)
    const tool = byTool.get(row.ai_tool)
    const department = byDepartment.get(row.department_id)
    if (count === undefined || !tool || department === undefined) throw new Error()
    byStatus.set(row.status, count + 1)
    tool.count++
    if (row.status !== 'In use') continue

    const [whole, fraction = ''] = row.hours_saved_per_week.split('.')
    const units = BigInt(whole + fraction.padEnd(scale, '0'))
    total += units
    tool.units += units
    byDepartment.set(row.department_id, department + units)
  }

  return {
    empty: rows.length === 0,
    total: format(total),
    statuses: Array.from(byStatus, ([name, count]) => ({ name, count })),
    departments: departments.map(({ id, name }) => ({ id, name, hours: format(byDepartment.get(id)!) })),
    // Stable sorting keeps the shared tool order for ties.
    tools: [...byTool.values()].sort((a, b) => b.count - a.count)
      .map(({ name, count, units }) => ({ name, count, hours: format(units) })),
  }
}
