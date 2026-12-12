import { useLanguage } from "../../context/LanguageContext.jsx";
import { experience } from "../../data/experience.js";
import SectionTitle from "../ui/SectionTitle.jsx";
export default function Experience() {
  const { t } = useLanguage();
  return (
    <section id="experiencia">
      <SectionTitle label="Experiência" title="Minha trajetória" />
      <div className="tl">
        {experience.map((item) => (
          <div className="t rv" key={item.title}>
            <time>{t(item.date)}</time>
            <h3>{t(item.title)}</h3>
            <p>{t(item.description)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
