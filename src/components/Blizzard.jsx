import { useEffect, useRef, useState } from 'react'

// Easter egg: type the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) and a full whiteout
// blizzard hits the whole site. Snow buries the bottom half of the screen, then one
// huge gust blows it all away. Drawn on one full-screen canvas that ignores the mouse.
export const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

const STORM_MS = 10000 // how long snow keeps falling and piling up
const RAMP_MS = 1200 // how quickly it builds to a full whiteout
const BLOW_MS = 2600 // the final gust that blows it all away
const MAX_FLAKES = 1600
const COLUMN = 6 // px width of each column in the snow pile
const MAX_PILE = 0.6 // tallest the pile can get, as a share of the screen height

export default function Blizzard() {
  const canvasRef = useRef(null)
  const running = useRef(false)
  const [toast, setToast] = useState(false)

  useEffect(() => {
    let progress = 0

    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, [contenteditable="true"]')) return
      // Enter or Space on an on-screen key already counts through its click
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('[data-konami-pad]')) return
      press(e.key.length === 1 ? e.key.toLowerCase() : e.key)
    }

    // The key hint above the footer listens for this to light up its keys
    const press = (key) => {
      const missed = key !== CODE[progress] && progress > 0
      progress = key === CODE[progress] ? progress + 1 : key === CODE[0] ? 1 : 0
      window.dispatchEvent(new CustomEvent('konami:progress', { detail: { progress, missed } }))
      if (progress === CODE.length) {
        progress = 0
        startStorm()
      }
    }
    // Tapping the on-screen keys works too, so phones can play
    const onVirtualKey = (e) => press(e.detail)

    const startStorm = () => {
      setToast(true)
      window.setTimeout(() => setToast(false), 3200)
      if (running.current) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      running.current = true
      storm(canvasRef.current, () => {
        running.current = false
      })
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('konami:key', onVirtualKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('konami:key', onVirtualKey)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="blizzard" aria-hidden="true" />
      <div className={toast ? 'blizzard-toast blizzard-toast--show' : 'blizzard-toast'} role="status">
        {toast ? '❄ Blizzard mode' : ''}
      </div>
    </>
  )
}

function storm(canvas, onDone) {
  const ctx = canvas.getContext('2d')
  let width = 0
  let height = 0
  let pile = [] // snow depth per column, in px
  let look = [] // per-column randomness that gives the drift its shape and texture

  // Smooth random noise: a few sine waves with random phases, roughly in -1..1
  const waves = Array.from({ length: 4 }, (_, k) => ({
    f: [0.011, 0.027, 0.06, 0.13][k],
    a: [1, 0.55, 0.3, 0.18][k],
    p: Math.random() * Math.PI * 2,
  }))
  const noise = (x, salt = 0) => waves.reduce((sum, w) => sum + w.a * Math.sin(x * w.f + w.p + salt), 0) / 2.03

  // Only the two broadest waves, so hill shapes roll gently with no spikes
  const roll = (x, salt) => (Math.sin(x * 0.0065 + waves[0].p + salt) + 0.5 * Math.sin(x * 0.017 + waves[1].p + salt * 2)) / 1.5

  const makeLook = (i) => {
    const x = i * COLUMN
    return {
      dune: roll(x, 0), // front hills
      ripple: roll(x, 2.3), // back hills
      mid: roll(x, 4.1), // middle hills
      repose: 1.2 + 3.5 * (0.5 + 0.5 * noise(x * 0.7, 5)), // how steep the snow may stack here
      lump: 3 + Math.random() * 7, // size of the clump on the crest
      edge: noise(x * 1.7, 9), // how ragged the gust's leading edge is here
      passedAt: 0,
    }
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const columns = Math.ceil(width / COLUMN) + 2
    pile = Array.from({ length: columns }, (_, i) => pile[i] ?? 0)
    look = Array.from({ length: columns }, (_, i) => look[i] ?? makeLook(i))
  }
  resize()
  window.addEventListener('resize', resize)

  // White snow on the dark theme; icy blues on the light theme, where white would vanish.
  const dark = !!document.querySelector('.app--dark')
  const colors = dark ? ['#ffffff', '#ffffff', '#ffffff', '#caf0f8', '#90e0ef'] : ['#90e0ef', '#90e0ef', '#00b4d8', '#00b4d8', '#0077b6']
  // Flat, illustrated snow: a white front layer over a pale blue back layer
  const snowFront = dark ? '#ffffff' : '#ffffff'
  const snowFrontShade = dark ? '#e4f3fa' : '#e8f7fb'
  const snowBack = dark ? '#dcf0f8' : '#dff4fa'
  const snowBackShade = dark ? '#b9dcec' : '#bfe7f2'
  const haze = dark ? '255, 255, 255' : '144, 224, 239'

  const flakes = []
  const spray = [] // snow torn off the drift by the gust
  const start = performance.now()
  let last = start
  let front = -200 // x of the gust's leading edge
  let frontSpeed = 250

  const spawn = (fromTop) => {
    const big = Math.random() < 0.05
    flakes.push({
      x: Math.random() * (width + 400) - 300,
      y: fromTop ? -20 - Math.random() * 40 : Math.random() * height,
      r: big ? 6 + Math.random() * 5 : 0.8 + Math.random() * 2.4,
      big,
      speed: 160 + Math.random() * 220, // px per second
      sway: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3,
      angle: Math.random() * Math.PI,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.6 + Math.random() * 0.4,
    })
  }

  const drawFlake = (f) => {
    ctx.globalAlpha = f.alpha
    if (!f.big) {
      ctx.fillStyle = f.color
      if (f.r < 1.6) {
        ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2)
        return
      }
      ctx.beginPath()
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    // A proper six-armed snowflake for the big ones
    ctx.strokeStyle = f.color
    ctx.lineWidth = 1.8
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (let k = 0; k < 6; k++) {
      const a = f.angle + (Math.PI / 3) * k
      ctx.moveTo(f.x, f.y)
      ctx.lineTo(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r)
      const bx = f.x + Math.cos(a) * f.r * 0.6
      const by = f.y + Math.sin(a) * f.r * 0.6
      for (const side of [-1, 1]) {
        const ba = a + side * 0.8
        ctx.moveTo(bx, by)
        ctx.lineTo(bx + Math.cos(ba) * f.r * 0.35, by + Math.sin(ba) * f.r * 0.35)
      }
    }
    ctx.stroke()
  }

  // How tall the snow stands at column i: its depth, shaped into soft rolling hills
  // Layer 0 is the white front hills, 1 the tall pale-blue back hills, 2 the middle.
  const surface = (i, layer = 0) => {
    const d = pile[i] ?? 0
    if (d < 0.5) return 0
    const L = look[i]
    if (layer === 1) return d * (1.12 + 0.3 * L.ripple) + 8
    if (layer === 2) return d * (0.95 + 0.28 * L.mid) + 3
    return d * (0.78 + 0.3 * L.dune)
  }

  // Trace the top of a snow layer as a smooth curve through the column heights.
  // `join` continues the current path, which the filled shapes need.
  const traceTop = (layer = 0, offset = 0, join = false) => {
    const n = pile.length
    let px = 0
    let py = height - surface(0, layer) + offset
    if (join) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
    for (let i = 1; i < n; i++) {
      const x = i * COLUMN
      const y = height - surface(i, layer) + offset
      ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2)
      px = x
      py = y
    }
    ctx.lineTo(px, py)
  }

  const fillLayer = (layer, color, offset = 0) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, height)
    traceTop(layer, offset, true)
    ctx.lineTo((pile.length - 1) * COLUMN, height)
    ctx.closePath()
    ctx.fill()
  }

  // Three overlapping layers of flat-coloured hills, palest at the back
  const drawScene = () => {
    if (!pile.some((h) => h > 0.5)) return
    // Flakes leave their own see-through alpha behind; the pile is always solid
    ctx.globalAlpha = 1
    fillLayer(1, snowBackShade)
    fillLayer(2, snowBack)
    fillLayer(0, snowFront)
  }

  const addSnow = (col, amount) => {
    // Spread each landing over a few columns, unevenly, so it clumps
    for (let k = -3; k <= 3; k++) {
      const c = col + k
      if (c < 0 || c >= pile.length) continue
      const w = ((4 - Math.abs(k)) / 16) * (0.6 + Math.random() * 0.8)
      pile[c] = Math.min(height * MAX_PILE, pile[c] + amount * w)
    }
  }

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const elapsed = now - start
    const blowing = elapsed > STORM_MS
    const blowT = blowing ? (elapsed - STORM_MS) / BLOW_MS : 0 // 0..1 through the final gust

    // Snow ramps up fast, then holds at full whiteout until the gust
    const intensity = blowing ? 0 : Math.min(1, elapsed / RAMP_MS)
    const target = Math.floor(MAX_FLAKES * intensity)
    for (let n = 0; flakes.length < target && n < 120; n++) spawn(flakes.length > 300)

    // Gusty wind that swings back and forth, then one huge gust blows everything away
    let wind = 180 * Math.sin(elapsed / 1300) + 90 * Math.sin(elapsed / 470) + 60
    if (blowing) wind = 300 + 2600 * Math.min(1, blowT * 1.6)

    ctx.clearRect(0, 0, width, height)

    // A white haze that thickens with the storm and is torn away by the gust
    const hazeAlpha = blowing ? 0.32 * Math.max(0, 1 - blowT * 2) : 0.32 * intensity
    if (hazeAlpha > 0.01) {
      ctx.globalAlpha = 1
      ctx.fillStyle = `rgba(${haze}, ${hazeAlpha})`
      ctx.fillRect(0, 0, width, height)
    }

    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i]
      f.sway += dt * 2
      f.angle += f.spin * dt
      f.x += (wind * (f.r / 5 + 0.6) + Math.sin(f.sway) * 30) * dt
      f.y += f.speed * dt * (f.big ? 0.65 : 1) * (blowing ? 0.4 : 1)

      if (!blowing) {
        const col = Math.round(f.x / COLUMN)
        if (col >= 0 && col < pile.length && f.y >= height - surface(col)) {
          addSnow(col, f.big ? 4 : f.r * 9)
          flakes.splice(i, 1)
          continue
        }
      }
      if (f.x < -320 || f.x > width + 320 || f.y > height + 20) {
        flakes.splice(i, 1)
        continue
      }
      drawFlake(f)
    }

    // Snow settles into soft, rounded hills: cap how steep it may stack, then blur
    // it gently. (Skipped during the gust so the scoured edge stays ragged.)
    if (!blowing) {
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < pile.length - 1; i++) {
          const diff = pile[i] - pile[i + 1]
          const limit = 2
          if (Math.abs(diff) > limit) {
            const move = ((Math.abs(diff) - limit) / 2) * Math.sign(diff)
            pile[i] -= move
            pile[i + 1] += move
          }
        }
      }
    }
    {
      // Blur strongly while it builds; only lightly during the gust, so the
      // scoured edge stays uneven but rounded
      const keep = blowing ? 0.85 : 0.45
      const copy = pile.slice()
      for (let i = 2; i < pile.length - 2; i++) {
        const blur = (copy[i - 2] + 2 * copy[i - 1] + 3 * copy[i] + 2 * copy[i + 1] + copy[i + 2]) / 9
        pile[i] = pile[i] * keep + blur * (1 - keep)
      }
    }

    if (blowing) {
      // The gust sweeps across from the left and scours the drift away column by
      // column. Each column erodes at its own pace, so the edge stays ragged.
      frontSpeed += 1500 * dt
      front += frontSpeed * dt
      let sprayBudget = 140
      for (let i = 0; i < pile.length; i++) {
        if (pile[i] < 0.5) {
          pile[i] = 0
          continue
        }
        const x = i * COLUMN
        const L = look[i]
        const reached = x < front + L.edge * 90
        if (reached && !L.passedAt) L.passedAt = elapsed
        // Ahead of the front, the wind only skims the crest
        const since = reached ? (elapsed - L.passedAt) / 1000 : 0
        const rate = reached ? (250 + 1800 * since) * (0.6 + 0.4 * (L.edge + 1)) : x < front + 260 ? 40 : 0
        const lost = Math.min(pile[i], rate * dt)
        pile[i] -= lost
        // Torn-off snow becomes spray flying downwind from the surface
        const puffs = Math.min(sprayBudget, Math.round(lost / 5))
        for (let n = 0; n < puffs; n++) {
          sprayBudget--
          const s = surface(i)
          const chunk = Math.random() < 0.25
          spray.push({
            x: x + Math.random() * COLUMN,
            y: height - s * (0.75 + Math.random() * 0.25),
            vx: 700 + Math.random() * 1400,
            vy: -120 - Math.random() * 380,
            r: chunk ? 2.5 + Math.random() * 3 : 0.8 + Math.random() * 1.6,
            chunk,
            life: 0,
            max: 0.9 + Math.random() * 0.9,
          })
        }
      }
    }

    drawScene()

    for (let i = spray.length - 1; i >= 0; i--) {
      const s = spray[i]
      s.life += dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.vy += (s.chunk ? 700 : 260) * dt
      s.vx *= 1 - 0.4 * dt
      if (s.x > width + 40 || s.life > s.max) {
        spray.splice(i, 1)
        continue
      }
      ctx.globalAlpha = Math.max(0, 1 - s.life / s.max)
      ctx.fillStyle = s.chunk ? snowFront : snowFrontShade
      if (s.chunk) {
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(s.x, s.y, s.r * 3, s.r) // streaks, stretched by the wind
      }
    }
    ctx.globalAlpha = 1

    const cleared = !pile.some((h) => h > 0.5)
    const done = blowing && blowT >= 1 && cleared && flakes.length === 0 && spray.length === 0
    if (done || elapsed > STORM_MS + BLOW_MS + 4000) {
      ctx.clearRect(0, 0, width, height)
      window.removeEventListener('resize', resize)
      onDone()
      return
    }
    requestAnimationFrame(tick)
  }

  requestAnimationFrame(tick)
}
