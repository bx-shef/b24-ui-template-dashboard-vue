import { fromDate, toCalendarDate, today } from '@internationalized/date'
import type { Period, Range, Sale, Stat } from '../types'

export type Preset = { days?: number, months?: number, years?: number }

export function presetRange(duration: Preset, zone: string): Range {
  const end = today(zone)
  const start = end.subtract(duration).add({ days: 1 })
  return { start: start.toDate(zone), end: end.toDate(zone) }
}

const dayMs = 86400000
export const formatRevenue = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'BYN', maximumFractionDigits: 0
}).format

// Use calendar days in the picker's zone, including both ends of the range.
// UTC here is only a day index, so a DST transition cannot add or drop a day.
function dayIndex(value: Date, zone: string) {
  const date = toCalendarDate(fromDate(value, zone))
  return date.toDate('UTC').getTime() / dayMs
}

export function reportLength(range: Range, zone: string) {
  return dayIndex(range.end, zone) - dayIndex(range.start, zone) + 1
}

const dayLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const monthLabel = new Intl.DateTimeFormat('ru-RU', { month: 'short', year: 'numeric', timeZone: 'UTC' })

// Each date owns its demo orders, even when the surrounding period changes.
function dailySales(day: number) {
  const sales: Sale[] = []
  const count = 8 + Math.abs(day * 17 % 9)
  for (let i = 0; i < count; i++) {
    const id = day * 100 + i
    const sample = Math.abs(id * 7919 % 10007)
    sales.push({
      id: String(id),
      date: new Date(day * dayMs + (8 + i) * 3600000).toISOString(),
      status: sample % 11 === 0 ? 'failed' : sample % 7 === 0 ? 'refunded' : 'paid',
      email: `client${sample % 80 + 1}@example.com`,
      amount: 100 + sample % 901
    })
  }
  return sales
}

function summarize(start: number, length: number) {
  const totals = { customers: 0, conversions: 0, revenue: 0, orders: 0 }
  const days = []
  let latest: Sale[] = []
  for (let offset = 0; offset < length; offset++) {
    const day = start + offset
    const orders = dailySales(day)
    const paid = orders.filter(order => order.status === 'paid')
    const amount = paid.reduce((sum, sale) => sum + sale.amount, 0)
    totals.customers += 25 + Math.abs(day * 37 % 41)
    totals.conversions += paid.length
    totals.orders += orders.length
    totals.revenue += amount
    days.push({ day, amount })
    latest = orders
  }
  return { totals, days, sales: latest.slice(-5).reverse() }
}

export function demoReport(range: Range, zone: string) {
  const start = dayIndex(range.start, zone)
  const length = reportLength(range, zone)
  const { totals, days, sales } = summarize(start, length)
  const previous = summarize(start - length, length).totals

  function metric(key: keyof typeof totals, title: string, icon: string): Stat {
    const variation = previous[key] ? Math.round(100 * (totals[key] / previous[key] - 1)) : 0
    return { title, icon, value: key === 'revenue' ? formatRevenue(totals[key]) : totals[key], variation }
  }

  const stats = [
    metric('customers', 'Клиенты', 'i-bx24-outline-group'),
    metric('conversions', 'Конверсии', 'i-bx24-outline-graphs-pie'),
    metric('revenue', 'Выручка', 'i-bx24-outline-money'),
    metric('orders', 'Заказы', 'i-bx24-outline-shopping-cart')
  ]
  return { stats, days, sales }
}

export function groupRevenue(days: { day: number, amount: number }[], period: Period) {
  const points: { date: string, amount: number }[] = []
  for (const { day, amount } of days) {
    const date = new Date(day * dayMs)
    const first = period === 'weekly' ? date.getUTCDay() === 1 : date.getUTCDate() === 1
    const last = points.at(-1)
    if (!last || period === 'daily' || first) {
      const formatter = period === 'monthly' ? monthLabel : dayLabel
      points.push({ date: formatter.format(date), amount })
    } else {
      last.amount += amount
    }
  }
  return points
}
