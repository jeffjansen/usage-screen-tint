import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import { makeColors } from './make-colors.js'

// Tint stops along the 5-hour window. The color glides between stops,
// so the screen shifts a little with every point of usage.
const STOPS: [number, string][] = [
  [0, '#ffffff'], // white
  [49, '#ffffff'], // white
  [50, '#f59e0b'], // amber
  [79, '#eab308'], // gold
  [80, '#dc2626'], // crimson
  [100, '#f97362'], // coral
]

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')
const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => {
  const x = rgb(a)
  const y = rgb(b)
  return '#' + x.map((v, i) => hex(v + (y[i] - v) * t)).join('')
}

function tintFor(pct: number): string {
  const p = Math.max(0, Math.min(100, pct))
  for (let i = 1; i < STOPS.length; i++) {
    const [p0, c0] = STOPS[i - 1]
    const [p1, c1] = STOPS[i]
    if (p <= p1) {
      return mix(c0, c1, p1 === p0 ? 1 : (p - p0) / (p1 - p0))
    }
  }
  return STOPS[STOPS.length - 1][1]
}

// Under 50%: a plain white screen, in light mode whatever the app is set to.
function whiteLook() {
  const { theme, problems } = makeColors({
    label: 'Usage tint: white',
    only: 'light',
    light: {
      gray: {
        anchors: {
          'surface-0': '#ffffff',
          'surface-1': '#ffffff',
          'surface-2': '#ffffff',
          'text-primary': '#1c1d1f',
          'text-secondary': '#45474b',
          'text-muted': '#5f6166',
        },
      },
    },
  })
  return {
    problems,
    look: { colors: theme, backdrop: { color: '#ffffff' }, overrideColorScheme: 'light' as const },
  }
}

function lookFor(pct: number) {
  if (pct < 50) return whiteLook()
  const tint = tintFor(pct)
  const { theme, problems } = makeColors({
    label: `Usage tint ${Math.round(pct)}%`,
    roles: { accent: tint },
    light: {
      gray: {
        anchors: {
          'surface-0': mix('#f4f4f2', tint, 0.08),
          'surface-1': mix('#f8f8f6', tint, 0.05),
          'surface-2': mix('#fcfcfb', tint, 0.03),
          'text-primary': '#1c1d1f',
          'text-secondary': '#45474b',
          'text-muted': '#5f6166',
        },
      },
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': mix('#17181a', tint, 0.1),
          'surface-1': mix('#1d1f21', tint, 0.09),
          'surface-2': mix('#232527', tint, 0.08),
          'surface-3': mix('#292b2e', tint, 0.07),
          'text-primary': '#eeeeec',
          'text-secondary': '#c9c9c6',
          'text-muted': '#a6a6a2',
        },
      },
    },
  })
  return {
    problems,
    look: {
      colors: theme,
      // A subtle wash of the tint from the top corner, fading to the page.
      backdrop: {
        gradient: {
          shape: 'radial' as const,
          stops: [
            { at: 0, color: mix('#808080', tint, 0.35) },
            { at: 1, color: 'surface-0' },
          ],
        },
      },
    },
  }
}

const fiveHour = (limits: SessionRateLimit[]) => limits.find(l => l.kind === 'five_hour')?.percentUsed

let shown: number | undefined

async function apply($: EngineInterface, pct: number) {
  const step = Math.round(pct)
  if (step === shown) return
  shown = step
  const { look, problems } = lookFor(step)
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) $.ui.toast(unpainted)
  await $.theme.set(look)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    shown = undefined
    const usage = await $.session.usage()
    await apply($, fiveHour(usage.rateLimits) ?? 0)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const pct = fiveHour(e.rateLimits)
    if (pct !== undefined) await apply($, pct)
    return next(e)
  })
}
