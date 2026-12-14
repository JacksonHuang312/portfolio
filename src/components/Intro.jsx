import { useEffect, useState } from 'react'

// Intro screen: a frosted window with my name, which melts away from the middle
// to reveal the site. Plays once per browser session; click, tap or press any key
// to skip. Add ?intro to the URL to see it again.
const SEEN = 'intro-seen'
const HOLD_MS = 4200 // how long the name shows before the frost melts
const MELT_MS = 1200

const decide = () => {
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).has('intro')) return true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.location.hash.startsWith('#/work/')) return false
  try {
    return !sessionStorage.getItem(SEEN)
  } catch {
    return false
  }
}

// Decided once at load. It turns false as soon as the frost melts, so a hero that
// mounts later (say, after coming back from a case study) animates in right away
// instead of waiting for a reveal that already happened.
let playing = decide()
export const isIntroPlaying = () => playing

// Stays true until the melt has fully finished and the screen is gone, for things
// (like the ice background) that should only start once the intro is out of the way
let onScreen = playing
export const isIntroOnScreen = () => onScreen

const NAME = 'Jackson Huang'

export default function Intro() {
  const [stage, setStage] = useState(() => (playing ? 'show' : 'done'))

  useEffect(() => {
    if (stage !== 'show') return undefined
    try {
      sessionStorage.setItem(SEEN, '1')
    } catch {
      // Private browsing can block storage; the intro just plays again next time
    }
    const html = document.documentElement
    html.style.overflow = 'hidden'
    const melt = () => setStage('melt')
    const timer = window.setTimeout(melt, HOLD_MS)
    window.addEventListener('pointerdown', melt)
    window.addEventListener('keydown', melt)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pointerdown', melt)
      window.removeEventListener('keydown', melt)
    }
  }, [stage])

  useEffect(() => {
    if (stage !== 'melt') return undefined
    document.documentElement.style.overflow = ''
    playing = false
    window.dispatchEvent(new Event('intro:reveal'))
    const timer = window.setTimeout(() => {
      onScreen = false
      window.dispatchEvent(new Event('intro:done'))
      setStage('done')
    }, MELT_MS)
    return () => window.clearTimeout(timer)
  }, [stage])

  if (stage === 'done') return null

  return (
    <div className={`intro intro--${stage}`} aria-hidden="true">
      <div className="intro__content">
        <svg className="intro__flake" viewBox="-50 -50 100 100">
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M0 0V-42" />
              <path d="M0 -16L-9 -25M0 -16L9 -25" />
              <path d="M0 -29L-7 -36M0 -29L7 -36" />
            </g>
          ))}
        </svg>
        <p className="intro__name">
          {[...NAME].map((char, i) => (
            <span key={i} style={{ '--i': i }}>
              {char === ' ' ? ' ' : char}
            </span>
          ))}
        </p>
        <p className="intro__tagline">Engineering student · Full-stack developer</p>
      </div>
      <div className="intro__skip">
        <span className="intro__bar" style={{ '--hold': `${HOLD_MS}ms` }} />
        Click anywhere to skip
      </div>
    </div>
  )
}
