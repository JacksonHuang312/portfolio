import { useMemo } from 'react'
import { buildLattice } from '../lib/lattice.js'

// The SVG is 10% larger than the card it sits in, so it can drift with the
// cursor without exposing an edge. Keep these in sync with `.lattice-svg`.
const W = 572
const H = 660

// The highlighted atoms cycle through these winter shapes, each drawn around (x, y).
// data-x / data-y hold the centre so the hero's cursor effect works for any shape.
const SHAPES = ['snowflake', 'sparkle', 'tree', 'crystal', 'snowball', 'snowflake', 'sparkle']

const r2 = (n) => Math.round(n * 100) / 100

// Six arms, each with a small V of branches two thirds of the way out.
function snowflakePath(x, y, r) {
  let d = ''
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI / 3) * k - Math.PI / 2
    const tipX = x + r * Math.cos(a)
    const tipY = y + r * Math.sin(a)
    d += `M${x} ${y}L${r2(tipX)} ${r2(tipY)}`
    const bx = x + r * 0.6 * Math.cos(a)
    const by = y + r * 0.6 * Math.sin(a)
    for (const side of [-1, 1]) {
      const ba = a + side * (Math.PI / 4)
      d += `M${r2(bx)} ${r2(by)}L${r2(bx + r * 0.32 * Math.cos(ba))} ${r2(by + r * 0.32 * Math.sin(ba))}`
    }
  }
  return d
}

// A flat-topped hexagon outline, like a single ice crystal.
function crystalPath(x, y, r) {
  return (
    Array.from({ length: 6 }, (_, k) => {
      const a = (Math.PI / 3) * k
      return `${k ? 'L' : 'M'}${r2(x + r * Math.cos(a))} ${r2(y + r * Math.sin(a))}`
    }).join('') + 'Z'
  )
}

function Atom({ x, y, shape }) {
  const props = { className: 'lattice__atom', 'data-x': x, 'data-y': y }
  const line = { ...props, className: 'lattice__atom lattice__atom--line' }

  switch (shape) {
    case 'snowflake':
      return <path {...line} d={snowflakePath(x, y, 10)} />
    case 'crystal':
      return <path {...line} d={crystalPath(x, y, 7.5)} />
    case 'sparkle':
      return (
        <path
          {...props}
          d={`M${x} ${y - 9}Q${x} ${y} ${x + 9} ${y}Q${x} ${y} ${x} ${y + 9}Q${x} ${y} ${x - 9} ${y}Q${x} ${y} ${x} ${y - 9}Z`}
        />
      )
    case 'tree':
      return (
        <path
          {...props}
          d={`M${x} ${y - 11}L${x + 6} ${y - 3}H${x - 6}ZM${x} ${y - 6}L${x + 8.5} ${y + 5}H${x - 8.5}ZM${x - 1.5} ${y + 5}h3v4h-3Z`}
        />
      )
    default:
      return <circle {...props} cx={x} cy={y} r="6.5" />
  }
}

// Seeded random so the snow lands in the same places on every render.
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

// Flakes fall with CSS (see `.lattice-snow` in styles.css). Each one starts partway
// through its fall via a negative delay, so the board is already snowing on load.
function useSnow(count) {
  return useMemo(() => {
    const rand = seeded(7)
    return Array.from({ length: count }, () => ({
      x: r2(rand() * W),
      y: r2(rand() * H),
      r: r2(1 + rand() * 2.2),
      opacity: r2(0.3 + rand() * 0.55),
      duration: r2(9 + rand() * 9),
      delay: r2(-rand() * 18),
      drift: r2((rand() - 0.5) * 60),
    }))
  }, [count])
}

export default function Lattice() {
  const { atoms } = useMemo(
    () => buildLattice({ width: W, height: H, size: 46, atomCount: 13, atomGap: 100, seed: 11 }),
    [],
  )

  const snow = useSnow(46)

  const dots = useMemo(() => {
    const columns = 14
    const rows = 16
    const gapX = W / (columns - 1)
    const gapY = H / (rows - 1)

    return Array.from({ length: columns * rows }, (_, index) => ({
      x: (index % columns) * gapX,
      y: Math.floor(index / columns) * gapY,
    }))
  }, [])

  return (
    <svg className="lattice-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <g className="lattice">
        {dots.map((dot, i) => (
          <circle key={i} className="lattice__dot" cx={dot.x} cy={dot.y} r="2.5" data-x={dot.x} data-y={dot.y} />
        ))}
        {atoms.map((a, i) => (
          <Atom key={i} x={a.x} y={a.y} shape={SHAPES[i % SHAPES.length]} />
        ))}
      </g>

      <g className="lattice-snow">
        {snow.map((f, i) => (
          <circle
            key={i}
            cx={f.x}
            cy="0"
            r={f.r}
            opacity={f.opacity}
            style={{
              '--y': `${f.y}px`,
              '--drift': `${f.drift}px`,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
            }}
          />
        ))}
      </g>

      {/* Two soft snowdrifts along the bottom edge */}
      <path
        className="lattice-drift lattice-drift--back"
        d={`M0 ${H - 70}C${W * 0.2} ${H - 110} ${W * 0.38} ${H - 60} ${W * 0.55} ${H - 85}S${W * 0.85} ${H - 115} ${W} ${H - 80}V${H}H0Z`}
      />
      <path
        className="lattice-drift"
        d={`M0 ${H - 45}C${W * 0.18} ${H - 65} ${W * 0.32} ${H - 30} ${W * 0.5} ${H - 50}S${W * 0.8} ${H - 70} ${W} ${H - 40}V${H}H0Z`}
      />
    </svg>
  )
}
