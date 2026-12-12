import { useLanguage } from "../../context/LanguageContext.jsx";
import { Icon } from "./Icon.jsx";
import Tags from "./Tags.jsx";
export default function ProjectCard({ project }) {
  const { t } = useLanguage();
  const preview = project.image && (
    <a
      className="project-preview"
      href={project.preview.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t(project.preview.label)}
    >
      <img {...project.image} alt={t(project.image.alt)} />
    </a>
  );
  const content = (
    <>
      <span className="tag">{t(project.tag)}</span>
      <h3>{t(project.title)}</h3>
      <p>{t(project.description)}</p>
      <Tags items={project.technologies} />
      {project.links.map((link, i) => (
        <span
          key={link.href}
          style={{
            display: "contents",
          }}
        >
          <a
            className={`lk${link.demo ? " project-demo" : ""}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t(link.label)} <Icon name="ar" />
          </a>
          {i < project.links.length - 1 ? "\n" : null}
        </span>
      ))}
    </>
  );
  return (
    <article className={`${project.featured ? "pf" : "p"} rv`}>
      {project.featured ? (
        <>
          <div className="win">
            <div>
              <i />
              <i />
              <i />
            </div>
            {preview}
          </div>
          <div>{content}</div>
        </>
      ) : (
        <>
          {preview}
          {content}
        </>
      )}
    </article>
  );
}
