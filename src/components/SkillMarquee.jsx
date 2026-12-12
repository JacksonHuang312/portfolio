const skillTiles = [
  { label: 'Full-Stack Development', icon: '◇' },
  { label: 'React', icon: '✣' },
  { label: 'Next.js', icon: '▲' },
  { label: 'TypeScript', icon: 'TS' },
  { label: 'JavaScript', icon: 'JS' },
  { label: 'Node.js', icon: '⬡' },
  { label: 'Python', icon: '⌘' },
  { label: 'SQL', icon: '▤' },
  { label: 'PostgreSQL', icon: '▦' },
  { label: 'Firebase', icon: '◆' },
  { label: 'Socket.io', icon: '⇄' },
  { label: 'Tailwind CSS', icon: '≈' },
  { label: 'Machine Learning', icon: '◌' },
  { label: 'Data Analysis', icon: '▥' },
  { label: 'Git', icon: '⑂' },
]

export default function SkillMarquee() {
  return (
    <div className="skill-marquee" aria-label="Skills and areas of interest">
      <div className="skill-marquee__track">
        {[...skillTiles, ...skillTiles].map(({ label, icon }, index) => (
          <div className="skill-tile" key={`${label}-${index}`} aria-hidden={index >= skillTiles.length}>
            <span className="skill-tile__icon">{icon}</span>
            <span className="skill-tile__label">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}