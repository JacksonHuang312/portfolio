import { useEffect } from 'react'
import { ArrowUpRight, GitHub } from './Icons.jsx'
import { TriboGraphic } from './Projects.jsx'
import { projects } from '../data/projects.js'

// One project's own page, shown at #/work/<slug>
export default function CaseStudy({ project }) {
  const { caseStudy } = project
  const index = projects.indexOf(project)
  const prev = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]

  useEffect(() => {
    const before = document.title
    document.title = `${project.title} - Jackson Huang`
    return () => {
      document.title = before
    }
  }, [project])

  return (
    <article className="case" aria-labelledby="case-title">
      <div className="case__inner">
        <a className="case__back" href="#projects">
          <span aria-hidden="true">←</span> All projects
        </a>

        <header className="case__header">
          <p className="case__eyebrow">
            <span>{project.number}</span> {project.type}
          </p>
          <h1 id="case-title">{project.title}</h1>
          <p className="case__summary">{caseStudy.summary}</p>
        </header>

        <div className="case__meta">
          <div>
            <h2 className="case__meta-label">Built with</h2>
            <div className="project-card__tags">
              {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
          </div>
          {(project.link || project.repo) && (
            <div>
              <h2 className="case__meta-label">Links</h2>
              <div className="project-card__links">
                {project.link && (
                  <a className="project-card__visit" href={project.link} target="_blank" rel="noreferrer">
                    Visit project <ArrowUpRight />
                  </a>
                )}
                {project.repo && (
                  <a className="project-card__visit" href={project.repo} target="_blank" rel="noreferrer">
                    <GitHub /> View code
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <figure className={project.graphic ? 'case__media case__media--graphic' : 'case__media'}>
          {project.graphic === 'tribo' ? (
            <TriboGraphic />
          ) : project.video ? (
            <video
              src={project.video}
              poster={project.image}
              ref={(el) => {
                if (el) el.muted = true
              }}
              aria-label={`${project.title} demo`}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img src={project.image} alt={`${project.title} screenshot`} />
          )}
        </figure>

        <div className="case__body">
          {caseStudy.sections.map((section) => (
            <section className="case__section" key={section.heading}>
              <h2>{section.heading}</h2>
              <div>
                {section.body?.map((text) => <p key={text}>{text}</p>)}
                {section.list && (
                  <ul className={section.list.some((item) => item.lead) ? 'case__list case__list--leads' : 'case__list'}>
                    {section.list.map((item) =>
                      item.lead ? (
                        <li key={item.lead}>
                          <strong>{item.lead}</strong> {item.text}
                        </li>
                      ) : (
                        <li key={item}>{item}</li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <nav className="case__pager" aria-label="More projects">
          <a href={`#/work/${prev.slug}`}>
            <span className="case__pager-label">← Previous</span>
            <span className="case__pager-title">{prev.title}</span>
          </a>
          <a className="case__pager--next" href={`#/work/${next.slug}`}>
            <span className="case__pager-label">Next →</span>
            <span className="case__pager-title">{next.title}</span>
          </a>
        </nav>
      </div>
    </article>
  )
}
