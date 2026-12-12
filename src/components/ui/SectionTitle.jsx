import { useLanguage } from "../../context/LanguageContext.jsx";
export default function SectionTitle({ label, title }) {
  const { t } = useLanguage();
  return (
    <div className="ttl rv">
      <small>{t(label)}</small>
      <h2>{t(title)}</h2>
    </div>
  );
}
