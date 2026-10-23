import { aboutIntro, aboutTopics, workoutSplit } from '../data/about.js'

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
            <div className="skill-group" key={topic.title}>
              <h3>{topic.title}</h3>
              {topic.body && <p className="about-card__body">{topic.body}</p>}
              {topic.tags && (
                <div className="tag-row">
                  {topic.tags.map((tag) => <span className="tag-pill" key={tag}>{tag}</span>)}
                </div>
              )}
              {topic.steps && (
                <ul className="about-steps">
                  {topic.steps.map((step) => (
                    <li key={step.time}>
                      <span className="about-steps__time">{step.time}</span>
                      <span>{step.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="skill-group workout">
          <h3>Workout split</h3>
          <ul className="workout__days">
            {workoutSplit.map(({ day, focus, detail }) => (
              <li className={focus === 'Rest' ? 'workout__day workout__day--rest' : 'workout__day'} key={day}>
                <span className="workout__name">{day}</span>
                <strong>{focus}</strong>
                <span className="workout__detail">{detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
