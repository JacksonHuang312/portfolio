import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Skills from './components/Skills.jsx'
import Projects from './components/Projects.jsx'
import Experience from './components/Experience.jsx'
import About from './components/About.jsx'
import SkillMarquee from './components/SkillMarquee.jsx'
import Footer from './components/Footer.jsx'
import FoggedGlass from './components/FoggedGlass.jsx'
import Blizzard from './components/Blizzard.jsx'
import KonamiHint from './components/KonamiHint.jsx'
import CaseStudy from './components/CaseStudy.jsx'
import Intro from './components/Intro.jsx'
import { projects } from './data/projects.js'

// Case studies live at #/work/<slug>; everything else is the home page
const projectFromHash = () => {
  const match = window.location.hash.match(/^#\/work\/([\w-]+)/)
  return match ? projects.find((p) => p.slug === match[1]) ?? null : null
}

export default function App() {
  const [caseProject, setCaseProject] = useState(projectFromHash)
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark')

  const handleThemeChange = (nextIsDark) => {
    if (!document.startViewTransition) {
      setIsDark(nextIsDark)
      return
    }

    document.startViewTransition(() => setIsDark(nextIsDark))
  }

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  useEffect(() => {
    let wasCase = Boolean(projectFromHash())
    const onHash = () => {
      const project = projectFromHash()
      setCaseProject(project)
      if (project) {
        window.scrollTo({ top: 0, behavior: 'instant' })
      } else {
        // Coming back from a case study: land on the section the link names,
        // or on the projects list
        const id = window.location.hash.slice(1) || (wasCase ? 'projects' : '')
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
      }
      wasCase = Boolean(project)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Scroll to in-page sections without putting the #hash in the URL
  useEffect(() => {
    const handleClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = e.target.closest('a[href^="#"]')
      if (!link) return
      const target = document.getElementById(link.getAttribute('href').slice(1))
      if (!target) return

      e.preventDefault()
      target.scrollIntoView()
      if (target.id === 'main') {
        target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      }
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  return (
    <div className={isDark ? 'app app--dark' : 'app'}>
      <FoggedGlass isDark={isDark} />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header isDark={isDark} onThemeChange={handleThemeChange} />
      <main id="main">
        {caseProject ? (
          <CaseStudy project={caseProject} />
        ) : (
          <>
            <Hero />
            <Experience />
            <Projects />
            <Skills />
            <SkillMarquee />
            <About />
            <KonamiHint />
          </>
        )}
      </main>
      <Footer />
      <Blizzard />
      <Intro />
    </div>
  )
}
