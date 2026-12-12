import { useLanguage } from "../../context/LanguageContext.jsx";
import { certifications } from "../../data/certifications.js";
import { skills } from "../../data/skills.js";
import SectionTitle from "../ui/SectionTitle.jsx";
import CircuitCard from "../ui/CircuitCard.jsx";
export default function Certifications() {
  const { t } = useLanguage();
  return (
    <section id="certificacoes">
      <SectionTitle label="Certificações" title="Cursos e certificados" />
      <div className="ce">
        {certifications.map((item, i) => (
          <CircuitCard
            key={item.title}
            index={skills.length + i}
            className="rv"
            mark={item.mark}
          >
            <small>{t(item.issuer)}</small>
            <b>{t(item.title)}</b>
          </CircuitCard>
        ))}
      </div>
    </section>
  );
}
