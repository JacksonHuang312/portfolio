import { useEffect, useState } from 'react'
import { CODE } from './Blizzard.jsx'

const LABELS = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', b: 'B', a: 'A' }
const NAMES = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', b: 'B', a: 'A' }

// A little easter egg teaser above the footer. Click it to reveal the Konami code;
// each key lights up as you type it, and tapping the keys works too.
export default function KonamiHint() {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [missed, setMissed] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const onProgress = (e) => {
      const { progress: next, missed: miss } = e.detail
      if (next === CODE.length) {
        setProgress(CODE.length)
        setDone(true)
        window.setTimeout(() => {
          setProgress(0)
          setDone(false)
        }, 2400)
        return
      }
      setProgress(next)
      if (miss) setMissed((n) => n + 1)
    }
    window.addEventListener('konami:progress', onProgress)
    return () => window.removeEventListener('konami:progress', onProgress)
  }, [])

  // While it's open, the arrow keys play the code instead of scrolling the page
  useEffect(() => {
    if (!open) return undefined
    const stopScroll = (e) => {
      if (e.key.startsWith('Arrow') && !e.target.closest?.('input, textarea, [contenteditable="true"]')) e.preventDefault()
    }
    window.addEventListener('keydown', stopScroll)
    return () => window.removeEventListener('keydown', stopScroll)
  }, [open])

  const tap = (key) => window.dispatchEvent(new CustomEvent('konami:key', { detail: key }))

  return (
    <section className="konami" aria-label="Easter egg">
      {!open ? (
        <button type="button" className="konami__tease" onClick={() => setOpen(true)}>
          <span className="konami__flake" aria-hidden="true">❄</span>
          Psst… click here
        </button>
      ) : (
        <div className="konami__open">
          <p className="konami__label">
            {done ? 'Brace yourself ❄' : 'Type this on your keyboard, or tap the keys'}
          </p>
          <div
            key={missed}
            className={missed ? 'konami__keys konami__keys--miss' : 'konami__keys'}
            data-konami-pad
            role="group"
            aria-label={`Konami code, ${progress} of ${CODE.length} keys entered`}
          >
            {CODE.map((key, i) => (
              <button
                key={i}
                type="button"
                className={i < progress ? 'konami__key konami__key--lit' : 'konami__key'}
                onClick={() => tap(key)}
                aria-label={NAMES[key]}
              >
                {LABELS[key]}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
