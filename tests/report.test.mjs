import assert from 'node:assert/strict'
import test from 'node:test'
import { demoReport, formatRevenue, groupRevenue, presetRange, reportLength } from '../src/utils/report.ts'

for (const zone of ['Europe/Minsk', 'America/New_York', 'Pacific/Honolulu']) {
  test('Inclusive presets and stable daily totals in ' + zone, () => {
    for (const days of [7, 14, 30]) {
      assert.equal(reportLength(presetRange({ days }, zone), zone), days)
    }
    // Leap day, month boundary and the US daylight-saving transition.
    const range = { start: new Date('2024-02-28T12:00Z'), end: new Date('2024-03-11T12:00Z') }
    const report = demoReport(range, zone)
    assert.equal(report.days.length, 13)
    assert.deepEqual(report, demoReport(range, zone))
    assert.deepEqual(report.days.slice(-1), demoReport({ start: range.end, end: range.end }, zone).days)
    for (const [period, count] of [['daily', 13], ['weekly', 3], ['monthly', 2]]) {
      const points = groupRevenue(report.days, period)
      assert.equal(points.length, count)
      const total = points.reduce((sum, point) => sum + point.amount, 0)
      assert.equal(formatRevenue(total), report.stats.find(stat => stat.title === 'Выручка').value)
    }
  })
}
