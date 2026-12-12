import { useLanguage } from "../../context/LanguageContext.jsx";
import { skills } from "../../data/skills.js";
import SectionTitle from "../ui/SectionTitle.jsx";
import Tags from "../ui/Tags.jsx";
import CircuitCard from "../ui/CircuitCard.jsx";
export default function Skills() {
  const { t } = useLanguage();
  return (
    <section id="habilidades">
      <SectionTitle label="Habilidades" title="O que eu uso e estudo" />
      <div className="sk">
        {skills.map((skill, i) => (
          <CircuitCard key={skill.title} index={i} className="k rv">
            <h3>{t(skill.title)}</h3>
            <Tags items={skill.items} />
          </CircuitCard>
        ))}
      </div>
    </section>
  );
}
