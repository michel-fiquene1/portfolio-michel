import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { mountPortrait } from "../../engines/portrait.js";
import "../../styles/hero.css";
const WP = [
  "Estudante de Análise e Desenvolvimento de Sistemas",
  "Python e Desenvolvimento Web",
  "Administração e Negócios",
];
const WE = [
  "Systems Analysis and Development student",
  "Python and Web Development",
  "Business Administration",
];
export default function Hero() {
  const { language, t } = useLanguage();
  const heroRef = useRef(null);
  const translateRef = useRef(t);
  translateRef.current = t;
  const [role, setRole] = useState("");
  useEffect(
    () => mountPortrait(heroRef.current, (text) => translateRef.current(text)),
    [],
  );
  useEffect(() => {
    const words = language === "en" ? WE : WP;
    const reduced = window.matchMedia("(prefers-reduced-motion:reduce)");
    let timer;
    let disposed = false;
    let wi = 0;
    let ci = 0;
    let deleting = false;
    function tick() {
      if (disposed) return;
      const word = words[wi];
      ci += deleting ? -1 : 1;
      setRole(word.slice(0, ci));
      let delay = deleting ? 25 : 55;
      if (!deleting && ci === word.length) {
        deleting = true;
        delay = 1600;
      } else if (deleting && ci === 0) {
        deleting = false;
        wi = (wi + 1) % words.length;
        delay = 400;
      }
      timer = window.setTimeout(tick, delay);
    }
    function restart() {
      window.clearTimeout(timer);
      wi = 0;
      ci = 0;
      deleting = false;
      if (reduced.matches) setRole(words[0]);
      else tick();
    }
    restart();
    reduced.addEventListener("change", restart);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      reduced.removeEventListener("change", restart);
    };
  }, [language]);
  return (
    <section id="inicio" ref={heroRef}>
      <div className="hero-copy">
        <span className="badge">
          <i />
          {t("Aberto a oportunidades")}
        </span>
        <p className="hi">{t("Olá, eu sou")}</p>
        <h1>
          Michel <span>Fiquene</span>
        </h1>
        <div className="role" id="role" aria-live="off">
          {role}
        </div>
        <div className="row">
          <a className="btn" href="#contato">
            {t("Vamos conversar")}{" "}
            <svg className="i">
              <use href="#ar" />
            </svg>
          </a>
          <a
            className="ib"
            href="https://www.linkedin.com/in/michel-jorge-fiquene-196658417/"
            target="_blank"
            rel="noopener"
            aria-label="LinkedIn"
          >
            <svg className="i">
              <use href="#li" />
            </svg>
          </a>
          <a
            className="ib"
            href="https://github.com/michel-fiquene1"
            target="_blank"
            rel="noopener"
            aria-label="GitHub"
          >
            <svg className="i">
              <use href="#gh" />
            </svg>
          </a>
          <a
            className="ib"
            href="mailto:michelfiquene1@gmail.com"
            aria-label={t("E-mail")}
          >
            <svg className="i">
              <use href="#ml" />
            </svg>
          </a>
          <a
            className="ib"
            href="https://wa.me/5598988610446"
            target="_blank"
            rel="noopener"
            aria-label="WhatsApp"
          >
            <svg className="i">
              <use href="#wa" />
            </svg>
          </a>
        </div>
      </div>
      <div className="ph hero-portrait">
        <img
          src="assets/images/michel-perfil.jpg"
          alt={t("Foto de Michel Fiquene")}
        />
      </div>
      <div className="scroll">SCROLL</div>
    </section>
  );
}
