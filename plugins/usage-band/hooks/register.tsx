import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Limit } from '../types'

const limits = atom({ plugin: 'usage-band', key: 'limits' } as const, [] as Limit[])

const NAMES: Record<string, string> = {
  five_hour: 'خمس ساعات',
  seven_day: 'أسبوعي',
  spend_limit: 'الإنفاق',
}

const WIDTH = 20

function color(p: number): string {
  if (p >= 90) return 'red'
  if (p >= 70) return 'yellow'
  return 'green'
}

function untilReset(iso: string | undefined, now: number): string {
  if (!iso) return ''
  const ms = Date.parse(iso) - now
  if (!Number.isFinite(ms) || ms <= 0) return ''
  const mins = Math.round(ms / 60000)
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  const text = d > 0 ? `${d}ي ${h}س` : h > 0 ? `${h}س ${m}د` : `${m}د`
  return `يتجدد بعد ${text}`
}

async function save($: EngineInterface, next: readonly Limit[]): Promise<void> {
  await update($, limits, () => next.map(l => ({ kind: l.kind, percentUsed: l.percentUsed, resetsAt: l.resetsAt })))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const usage = await $.session.usage()
    await save($, usage.rateLimits)
    return result
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await save($, e.rateLimits)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const list = await read($, limits)
    if (e.props.hasSurvey) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    if (list.length === 0) {
      return <Text dimColor>شريط الاستهلاك: بانتظار بيانات الحدود…</Text>
    }
    const now = await $.clock.now()

    return (
      <Box flexDirection="column">
        {list.map(l => {
          const p = Math.max(0, Math.min(100, l.percentUsed))
          const filled = Math.round((p / 100) * WIDTH)
          return (
            <Box key={l.kind} flexDirection="row" gap={1}>
              <Text dimColor>{NAMES[l.kind] ?? l.kind}</Text>
              <Box flexDirection="row">
                <Box width={filled} height={1} backgroundColor={color(p)} />
                <Box width={WIDTH - filled} height={1} backgroundColor="gray" />
              </Box>
              <Text bold color={color(p)}>{`${l.percentUsed}%`}</Text>
              <Text dimColor>{untilReset(l.resetsAt, now)}</Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
