import { useEffect, useRef } from 'react'
import { isIntroOnScreen } from './Intro.jsx'

// The whole page background freezes over into a faint sheet of ice. Hundreds of
// small crystals, packed edge to edge, branch at the 60 degree angles real ice
// grows at, freezing in from the window frame toward the middle. Branches lean
// toward the cursor and grow faster near it, a click freezes a fresh patch, and
// scrolling melts the ice so a new sheet forms over the next view.
//
// Drawn on one canvas fixed behind the content that is never cleared while ice
// grows: each frame only adds the newest bit of every growing branch.

const ARM = Math.PI / 3 // ice branches at 60 degrees
const CELL = 72 // px between crystal seeds; smaller packs the ice tighter
const MAX_BRANCHES = 7000
const LEAN_RADIUS = 200 // px within which branches curl toward the cursor
const FREEZE_MS = 2600 // how long the freeze takes to reach the middle of the screen
const MELT_PER_PX = 0.0016 // how much ice each px of scrolling melts
const REGROW_AFTER_MS = 450 // quiet time after scrolling before new ice forms
const SETTLE_MS = 1000 // scrolls this soon after load are the browser restoring the position

// One colour per theme; each finer generation of branch is fainter and thinner
const themes = {
  light: { ice: '#0077b6', alpha: 0.075, wash: ['rgba(144, 224, 239, 0.10)', 'rgba(202, 240, 248, 0.22)'] },
  dark: { ice: '#caf0f8', alpha: 0.085, wash: ['rgba(0, 119, 182, 0.10)', 'rgba(144, 224, 239, 0.06)'] },
}
const GEN_ALPHA = [0.85, 0.85, 0.7, 0.55]
const GEN_WIDTH = [0.9, 0.7, 0.55, 0.45]

const rand = (a, b) => a + Math.random() * (b - a)
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function IceCrystals({ isDark }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const theme = themes[isDark ? 'dark' : 'light']
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canHover = window.matchMedia('(hover: hover)').matches

    canvas.style.background = `linear-gradient(160deg, ${theme.wash[0]}, ${theme.wash[1]})`

    let w = 0
    let h = 0
    let frame = null
    let last = performance.now()
    let pointer = null
    let melt = 0 // ice still waiting to melt, 0..1
    let melted = false
    let regrowPending = false
    let scrollTimer = null
    let lastScrollY = window.scrollY
    let startedAt = Infinity // set once the ice starts; nothing reacts before then
    let branches = []

    // A crystal: a few arms from one point, 60 degrees apart. `wait` holds it
    // back so the freeze can sweep across the screen.
    const seed = (x, y, { arms = Math.random() < 0.4 ? 6 : 3, size = rand(26, 50), wait = 0 } = {}) => {
      const facing = rand(0, Math.PI * 2)
      for (let k = 0; k < arms; k++) {
        if (branches.length >= MAX_BRANCHES) return
        branches.push({
          x,
          y,
          angle: facing + k * (arms === 6 ? ARM : ARM * 2) + rand(-0.1, 0.1),
          len: size * rand(0.75, 1.2),
          gen: 0,
          speed: rand(32, 55),
          sinceSplit: 0,
          splitEvery: rand(5, 9),
          wait,
        })
      }
    }

    // Cover the screen: one crystal per cell of a jittered grid, freezing in
    // from the nearest edge
    const seedSheet = () => {
      const cols = Math.ceil(w / CELL) + 1
      const rows = Math.ceil(h / CELL) + 1
      const reach = Math.min(w, h) / 2
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c + rand(-0.4, 0.4)) * CELL
          const y = (r + rand(-0.4, 0.4)) * CELL
          const fromEdge = Math.max(0, Math.min(x, y, w - x, h - y))
          seed(x, y, { wait: reduced ? 0 : (fromEdge / reach) * FREEZE_MS + rand(0, 300) })
        }
      }
    }

    const grow = (dt) => {
      // Batch every new bit of line by generation, so thousands of growing
      // branches cost four strokes a frame
      const paths = GEN_ALPHA.map(() => new Path2D())
      for (let i = branches.length - 1; i >= 0; i--) {
        const b = branches[i]
        if (b.wait > 0) {
          b.wait -= dt * 1000
          continue
        }
        let speed = b.speed

        // Near the cursor, branches curl toward it and hurry up
        if (pointer) {
          const dx = pointer.x - b.x
          const dy = pointer.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < LEAN_RADIUS) {
            const pull = 1 - dist / LEAN_RADIUS
            const turn = wrap(Math.atan2(dy, dx) - b.angle)
            b.angle += Math.max(-1, Math.min(1, turn)) * pull * 1.6 * dt
            speed *= 1 + pull * 2
          }
        }

        const step = Math.min(b.len, speed * dt)
        const nx = b.x + Math.cos(b.angle) * step
        const ny = b.y + Math.sin(b.angle) * step
        paths[b.gen].moveTo(b.x, b.y)
        paths[b.gen].lineTo(nx, ny)
        b.x = nx
        b.y = ny
        b.len -= step
        b.sinceSplit += step

        // Side branches sprout in pairs at 60 degrees, each shorter than the last
        if (b.gen < 3 && b.sinceSplit > b.splitEvery && b.len > 4) {
          b.sinceSplit = 0
          for (const side of [-1, 1]) {
            if (branches.length >= MAX_BRANCHES || Math.random() < 0.2) continue
            branches.push({
              x: b.x,
              y: b.y,
              angle: b.angle + side * ARM + rand(-0.06, 0.06),
              len: b.len * rand(0.45, 0.75),
              gen: b.gen + 1,
              speed: b.speed * 0.85,
              sinceSplit: 0,
              splitEvery: b.splitEvery * 0.7,
              wait: 0,
            })
          }
        }

        if (b.len <= 0.01) branches.splice(i, 1)
      }

      ctx.strokeStyle = theme.ice
      ctx.lineCap = 'round'
      paths.forEach((path, gen) => {
        ctx.globalAlpha = theme.alpha * GEN_ALPHA[gen]
        ctx.lineWidth = GEN_WIDTH[gen]
        ctx.stroke(path)
      })
      ctx.globalAlpha = 1
    }

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (melt > 0) {
        // Melting: fade everything already drawn, and stop what's growing
        const amount = Math.min(melt, 2.4 * dt)
        melt -= amount
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = `rgba(0,0,0,${Math.min(1, amount * 1.6)})`
        ctx.fillRect(0, 0, w, h)
        ctx.globalCompositeOperation = 'source-over'
        branches = []
      } else {
        if (regrowPending) {
          regrowPending = false
          seedSheet()
        }
        grow(dt)
      }

      frame = (branches.length || melt > 0 || regrowPending) && !document.hidden ? requestAnimationFrame(tick) : null
    }

    const wake = () => {
      if (!frame && !document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    // With reduced motion, the ice simply appears fully formed
    const growNow = () => {
      for (let n = 0; branches.length && n < 4000; n++) grow(1 / 20)
    }

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      branches = []
      melt = 0
      regrowPending = false
      seedSheet()
      if (reduced) growNow()
      else wake()
    }

    const move = (e) => {
      pointer = { x: e.clientX, y: e.clientY }
    }
    const leave = () => {
      pointer = null
    }
    // A click freezes a fresh patch of ice around the spot
    const click = (e) => {
      if (e.button !== 0 || startedAt === Infinity) return
      for (let k = 0; k < 5; k++) {
        const a = rand(0, Math.PI * 2)
        const d = k ? rand(15, 45) : 0
        seed(e.clientX + Math.cos(a) * d, e.clientY + Math.sin(a) * d, { wait: k * 90 })
      }
      if (reduced) growNow()
      else wake()
    }
    const scroll = () => {
      const moved = Math.abs(window.scrollY - lastScrollY)
      lastScrollY = window.scrollY
      // On refresh the browser jumps back to where you were. That isn't you
      // scrolling, so it shouldn't melt the ice that has only just started forming.
      if (reduced || !moved || !(performance.now() - startedAt >= SETTLE_MS)) return
      melt = Math.min(1, melt + moved * MELT_PER_PX)
      melted = true
      wake()
      clearTimeout(scrollTimer)
      scrollTimer = setTimeout(() => {
        if (!melted) return
        melted = false
        melt = 1 // finish clearing, then freeze the new view
        regrowPending = true
        wake()
      }, REGROW_AFTER_MS)
    }
    const onVisibility = () => {
      if (!document.hidden && (branches.length || melt > 0 || regrowPending)) wake()
    }

    let resizeTimer = null
    const resize = () => {
      if (startedAt === Infinity) return
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(build, 200)
    }

    // Start once the launch screen is gone, and after a paint, so the ice never
    // competes with the intro or the page's first render
    let startFrame = null
    const start = () => {
      startFrame = requestAnimationFrame(() => {
        startedAt = performance.now()
        lastScrollY = window.scrollY
        build()
      })
    }
    if (isIntroOnScreen()) window.addEventListener('intro:done', start, { once: true })
    else start()
    if (canHover) {
      window.addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', leave)
    }
    window.addEventListener('pointerdown', click, { passive: true })
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('intro:done', start)
      cancelAnimationFrame(startFrame)
      clearTimeout(resizeTimer)
      clearTimeout(scrollTimer)
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', click)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [isDark])

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />
}
