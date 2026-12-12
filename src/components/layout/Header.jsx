import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { Icon } from "../ui/Icon.jsx";
const sections = [
  ["inicio", "Início"],
  ["sobre", "Sobre"],
  ["habilidades", "Habilidades"],
  ["projetos", "Projetos"],
  ["experiencia", "Experiência"],
  ["certificacoes", "Certificações"],
  ["jogo", "Jogue um pouco"],
  ["contato", "Contato"],
];
export default function Header() {
  const { t, language, toggleLanguage } = useLanguage();
  const { toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("inicio");
  const menuRef = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        }),
      {
        rootMargin: "-45% 0px -50% 0px",
      },
    );
    document
      .querySelectorAll("section")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!open) return;
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        menuRef.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  return (
    <header>
      <div className="nav">
        <a className="logo" href="#inicio">
          <img src="assets/images/michel-logo.jpg" alt="Michel Fiquene" />
          <span>
            Michel<b>.</b>
          </span>
        </a>
        <nav id="nav" className={open ? "open" : ""} aria-label={t("Seções")}>
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "on" : undefined}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {t(label)}
            </a>
          ))}
        </nav>
        <button
          className="ib"
          id="th"
          aria-label={t("Alternar tema claro e escuro")}
          onClick={toggleTheme}
        >
          <Icon name="sn" />
        </button>
        <button
          className="ib lg"
          id="lg"
          aria-label={t("Mudar idioma")}
          onClick={toggleLanguage}
        >
          <Icon name="gl" />
          <span id="ll">{language === "pt" ? "EN" : "PT"}</span>
        </button>
        <a className="btn hd" href="#contato">
          {t("Vamos conversar")} <Icon name="ar" />
        </a>
        <button
          ref={menuRef}
          className="ib menu"
          id="mn"
          aria-label={t("Abrir menu")}
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <Icon name="cd" />
        </button>
      </div>
    </header>
  );
}
