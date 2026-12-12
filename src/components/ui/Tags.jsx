import { useLanguage } from "../../context/LanguageContext.jsx";
export default function Tags({ items }) {
  const { t } = useLanguage();
  return (
    <div className="tg">
      {items.map((item) => (
        <span key={item}>{t(item)}</span>
      ))}
    </div>
  );
}
