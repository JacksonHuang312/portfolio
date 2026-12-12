// Frost for cards: a faint touch in the corners at rest, creeping in from the
// edges on hover, with the cursor melting a clear patch like breath on a cold
// window. Give the card the `frosty` class, spread `frostProps` on it, and put
// <Frost /> inside it. Styles live under "Frost" in styles.css.
const thaw = (e) => {
  if (e.pointerType !== 'mouse') return
  const box = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - box.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - box.top}px`)
}

const unthaw = (e) => {
  e.currentTarget.style.removeProperty('--mx')
  e.currentTarget.style.removeProperty('--my')
}

export const frostProps = { onPointerMove: thaw, onPointerLeave: unthaw }

export default function Frost() {
  return <span className="frost" aria-hidden="true" />
}
