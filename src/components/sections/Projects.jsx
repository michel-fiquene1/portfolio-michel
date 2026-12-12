import { projects } from "../../data/projects.js";
import SectionTitle from "../ui/SectionTitle.jsx";
import ProjectCard from "../ui/ProjectCard.jsx";
export default function Projects() {
  return (
    <section id="projetos">
      <SectionTitle label="Projetos" title="O que já construí" />
      {projects
        .filter((p) => p.featured)
        .map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      <div className="pg">
        {projects
          .filter((p) => !p.featured)
          .map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
      </div>
    </section>
  );
}
