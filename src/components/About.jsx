import { aboutIntro, aboutTopics } from '../data/about.js'
import Frost, { frostProps } from './Frost.jsx'

export default function About() {
  return (
    <section className="content-section" id="about" aria-labelledby="about-title">
      <div className="content-section__inner">
        <div className="section-intro">
          <h2 id="about-title">About me</h2>
        </div>

        <div className="about-intro">
          {aboutIntro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>

        <div className="about-grid">
          {aboutTopics.map((topic) => (
            <div className="skill-group frosty" key={topic.title} {...frostProps}>
              <Frost />
              <h3>{topic.title}</h3>
              {topic.body && <p className="about-card__body">{topic.body}</p>}
              {topic.tags && (
                <div className="tag-row">
                  {topic.tags.map((tag) => <span className="tag-pill" key={tag}>{tag}</span>)}
                </div>
              )}
              {topic.items && (
                <ul className="about-list">
                  {topic.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
              {topic.spotify && (
                <iframe
                  className="about-spotify"
                  title="Spotify playlist"
                  src={topic.spotify.embed}
                  height="152"
                  loading="lazy"
                  allow="encrypted-media; clipboard-write"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
