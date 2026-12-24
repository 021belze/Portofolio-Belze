import { useState } from 'react'
import { portfolioData } from '../data/portfolioData'
import { nextOpenId } from '../motion/rules'
import ProjectRow from './ProjectRow'

export default function Projects() {
  const [openId, setOpenId] = useState(null)

  return (
    <section id="project" className="px-gutter py-28">
      <h2 className="section-title">Project</h2>
      <ul className="border-b border-line">
        {portfolioData.projects.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            open={openId === project.id}
            onToggle={() => setOpenId((current) => nextOpenId(current, project.id))}
          />
        ))}
      </ul>
    </section>
  )
}
