import { ArrowUpRight, GitHub } from './Icons.jsx'
import Frost, { frostProps } from './Frost.jsx'
import { projects } from '../data/projects.js'

// Wind spinning a fan that's wired to a load.
export function TriboGraphic() {
  const blade = 'M170 88C150 78 148 50 164 38C180 50 182 74 170 88Z'
  return (
    <svg className="tribo-graphic" viewBox="0 0 320 200" role="img" aria-label="Wind blowing onto a fan that generates electricity">
      <g className="tribo-graphic__air" fill="none" strokeWidth="2.5" strokeLinecap="round">
        <path d="M18 62c14-10 28 10 42 0s20-6 30-2" />
        <path d="M10 100c16-10 32 10 48 0s24-6 40-2" />
        <path d="M18 138c14-10 28 10 42 0s20-6 30-2" />
      </g>
      <g className="tribo-graphic__wire" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M170 92v76M148 168h44" />
        <path d="M180 158h96v-37" />
      </g>
      <g className="tribo-graphic__fan">
        {[0, 120, 240].map((angle) => (
          <path key={angle} d={blade} transform={`rotate(${angle} 170 88)`} />
        ))}
      </g>
      <circle className="tribo-graphic__hub" cx="170" cy="88" r="7" />
      <circle className="tribo-graphic__load" cx="276" cy="100" r="21" />
      <path className="tribo-graphic__bolt" d="M279 86l-11 17h8l-3 11 11-17h-8z" />
    </svg>
  )
}

export default function Projects() {
  return (
    <section className="projects-page" id="projects" aria-labelledby="projects-title">
      <div className="projects-page__inner">
        <div className="projects-page__intro">
          <h1 id="projects-title">Projects</h1>
        </div>

        <div className="project-list">
          {projects.map((project) => {
            const hasMedia = Boolean(project.image || project.video || project.graphic)
            return (
            <article
              className={`project-card frosty${hasMedia ? ' project-card--media' : ''}`}
              key={project.number}
              {...frostProps}
            >
              <Frost />
              {hasMedia && (
                <div className="project-card__media">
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
                    <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" />
                  )}
                </div>
              )}
              <div className="project-card__number">{project.number}</div>
              <div className="project-card__body">
                <p className="project-card__type">{project.type}</p>
                <h2>
                  <a className="project-card__title-link" href={`#/work/${project.slug}`}>{project.title}</a>
                </h2>
                <p className="project-card__description">{project.description}</p>
                <div className="project-card__tags">
                  {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
                <div className="project-card__links">
                  <a className="project-card__visit project-card__case" href={`#/work/${project.slug}`}>
                    About <span aria-hidden="true">→</span>
                  </a>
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
            </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
