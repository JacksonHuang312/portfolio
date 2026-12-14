import { useEffect, useRef } from 'react'

// The page background is a fogged-up window. Behind the glass is a soft scene of
// blurry winter lights; the cursor wipes clear streaks through the fog, a few
// drops run down from the wipes, and the fog slowly breathes back over it all.
//
// Two fixed canvases sit behind the content: the scene, drawn once, and the fog
// on top of it. The fog is a frosted copy of the scene, and wiping just cuts
// holes in it, so nothing is redrawn while the cursor is still.

const SCALE = 0.5 // canvases run at half the CSS resolution; the fog is soft anyway
const BRUSH = 46 // wipe radius, in CSS px
const REGROW = 0.0045 // share of the fog restored each frame (at 60fps)
const REGROW_MS = 14000 // keep animating this long after the last wipe
const MAX_DROPS = 18

// A small seeded random, so the lights land in the same places on every resize
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

// Fades must end on the same colour at zero alpha: canvas gradients blend
// unpremultiplied, so fading to plain 'transparent' (black) greys the edges
const clear = (color) => {
  if (color.startsWith('rgba')) return color.replace(/[\d.]+\)$/, '0)')
  const n = parseInt(color.slice(1), 16)
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, 0)`
}

const themes = {
  light: {
    sky: ['#f4fafc', '#e3f5fa'],
    lights: ['#90e0ef', '#00b4d8', '#0077b6'],
    lightAlpha: [0.1, 0.22],
    stars: 0,
    frost: 'rgba(250, 253, 255, 0.62)',
    rim: 'rgba(255, 255, 255, 0.55)',
    grain: '255, 255, 255',
  },
  dark: {
    sky: ['#020332', '#04105a'],
    lights: ['#00b4d8', '#90e0ef', '#0077b6', '#caf0f8'],
    lightAlpha: [0.12, 0.3],
    stars: 90,
    frost: 'rgba(160, 215, 235, 0.13)',
    rim: 'rgba(202, 240, 248, 0.12)',
    grain: '202, 240, 248',
  },
}

function paintScene(ctx, w, h, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, t.sky[0])
  sky.addColorStop(1, t.sky[1])
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  const rand = seeded(7)
  const unit = Math.max(w, h)

  for (let i = 0; i < t.stars; i++) {
    ctx.globalAlpha = 0.25 + rand() * 0.5
    ctx.fillStyle = '#caf0f8'
    const r = rand() < 0.1 ? 1.2 : 0.6
    ctx.beginPath()
    ctx.arc(rand() * w, rand() * h * 0.8, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Out-of-focus lights, bunched a little toward the bottom like a far-off town
  for (let i = 0; i < 46; i++) {
    const x = rand() * w
    const y = h * (0.15 + 0.85 * Math.sqrt(rand()))
    const r = unit * (0.012 + rand() * rand() * 0.06)
    const color = t.lights[Math.floor(rand() * t.lights.length)]
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(0.6, color)
    g.addColorStop(1, clear(color))
    ctx.globalAlpha = t.lightAlpha[0] + rand() * (t.lightAlpha[1] - t.lightAlpha[0])
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

// The fogged look: the scene blurred hard, washed over, with fine frost grain and
// thicker frost around the edges of the window
function paintFrost(target, scene, t) {
  const { width: w, height: h } = target
  const ctx = target.getContext('2d')

  // Blur by shrinking and stretching back up, which works in every browser
  const small = document.createElement('canvas')
  small.width = Math.max(1, Math.round(w / 14))
  small.height = Math.max(1, Math.round(h / 14))
  const sctx = small.getContext('2d')
  sctx.imageSmoothingQuality = 'high'
  sctx.drawImage(scene, 0, 0, small.width, small.height)

  ctx.clearRect(0, 0, w, h)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, w, h)
  ctx.fillStyle = t.frost
  ctx.fillRect(0, 0, w, h)

  const rim = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.6)
  rim.addColorStop(0, clear(t.rim))
  rim.addColorStop(1, t.rim)
  ctx.fillStyle = rim
  ctx.fillRect(0, 0, w, h)

  const rand = seeded(11)
  const specks = Math.round((w * h) / 90)
  for (let i = 0; i < specks; i++) {
    ctx.fillStyle = `rgba(${t.grain}, ${0.05 + rand() * 0.18})`
    ctx.fillRect(rand() * w, rand() * h, 1, 1)
  }
}

export default function FoggedGlass({ isDark }) {
  const sceneRef = useRef(null)
  const fogRef = useRef(null)

  useEffect(() => {
    const sceneCanvas = sceneRef.current
    const fogCanvas = fogRef.current
    const sceneCtx = sceneCanvas.getContext('2d')
    const fog = fogCanvas.getContext('2d')
    const frosted = document.createElement('canvas')
    const theme = themes[isDark ? 'dark' : 'light']
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let h = 0
    let frame = null
    let last = performance.now()
    let lastWipe = -Infinity
    let pointer = null
    const drops = []

    const build = () => {
      w = Math.max(1, Math.round(window.innerWidth * SCALE))
      h = Math.max(1, Math.round(window.innerHeight * SCALE))
      for (const c of [sceneCanvas, fogCanvas, frosted]) {
        c.width = w
        c.height = h
      }
      paintScene(sceneCtx, w, h, theme)
      paintFrost(frosted, sceneCanvas, theme)
      fog.globalCompositeOperation = 'source-over'
      fog.globalAlpha = 1
      fog.drawImage(frosted, 0, 0)
    }

    // A soft round wipe, stamped along the path so fast strokes stay unbroken
    const stamp = (x, y, r) => {
      const g = fog.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, 'rgba(0,0,0,0.9)')
      g.addColorStop(0.55, 'rgba(0,0,0,0.6)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      fog.fillStyle = g
      fog.beginPath()
      fog.arc(x, y, r, 0, Math.PI * 2)
      fog.fill()
    }

    const wipe = (x0, y0, x1, y1) => {
      const r = BRUSH * SCALE
      fog.globalCompositeOperation = 'destination-out'
      fog.globalAlpha = 1
      const dist = Math.hypot(x1 - x0, y1 - y0)
      const steps = Math.max(1, Math.ceil(dist / (r * 0.3)))
      for (let i = 1; i <= steps; i++) {
        stamp(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, r)
      }
      fog.globalCompositeOperation = 'source-over'

      // Now and then the wiped water gathers into a drop that runs downward
      if (!reduced && drops.length < MAX_DROPS && Math.random() < Math.min(0.5, dist / 260)) {
        drops.push({
          x: x1 + (Math.random() - 0.5) * r,
          y: y1 + r * 0.6,
          r: 1.6 + Math.random() * 1.6,
          speed: 22 + Math.random() * 26,
          left: 25 + Math.random() * 70,
          wobble: Math.random() * Math.PI * 2,
          age: 0,
        })
      }
    }

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      // Fog breathes back in: blend a little of the frosted copy over everything
      fog.globalCompositeOperation = 'source-over'
      fog.globalAlpha = 1 - (1 - REGROW) ** (dt * 60)
      fog.drawImage(frosted, 0, 0)
      fog.globalAlpha = 1

      // Drops: slow, stop-start runs that clear a thin trail
      fog.globalCompositeOperation = 'destination-out'
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]
        d.wobble += dt * 3
        const surge = Math.max(0, Math.sin(d.wobble)) ** 2
        const step = d.speed * (0.2 + surge * 1.6) * dt
        d.y += step
        d.x += Math.sin(d.wobble * 0.7) * 0.15
        d.left -= step
        d.age += dt
        fog.fillStyle = 'rgba(0,0,0,0.85)'
        fog.beginPath()
        fog.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        fog.fill()
        if (d.left <= 0 || d.age > 4 || d.y > h + 4) drops.splice(i, 1)
      }
      fog.globalCompositeOperation = 'source-over'

      const busy = drops.length > 0 || now - lastWipe < REGROW_MS
      frame = busy && !document.hidden ? requestAnimationFrame(tick) : null
    }

    const wake = () => {
      if (!frame && !document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    const move = (e) => {
      const x = e.clientX * SCALE
      const y = e.clientY * SCALE
      if (pointer) wipe(pointer.x, pointer.y, x, y)
      pointer = { x, y }
      lastWipe = performance.now()
      wake()
    }
    const leave = () => {
      pointer = null
    }
    const onVisibility = () => {
      if (!document.hidden && performance.now() - lastWipe < REGROW_MS) wake()
    }

    let resizeTimer = null
    const resize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(build, 150)
    }

    build()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('blur', leave)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearTimeout(resizeTimer)
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [isDark])

  return (
    <div className="fogged-glass" aria-hidden="true">
      <canvas ref={sceneRef} />
      <canvas ref={fogRef} />
    </div>
  )
}
