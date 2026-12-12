import { useLanguage } from "../../context/LanguageContext.jsx";
import SectionTitle from "../ui/SectionTitle.jsx";
export default function About() {
  const { t } = useLanguage();
  return (
    <section id="sobre">
      {"\n"}
      <SectionTitle label="Sobre mim" title="Quem sou eu" />
      {"\n"}
      <div className="about">
        {"\n"}
        <div className="ph rv">
          <img
            src="assets/images/michel-sobre.jpg"
            alt={t("Michel Fiquene sorrindo, de braços cruzados")}
          />
        </div>
        {"\n"}
        <div className="rv">
          {"\n"}
          <h3>
            {t("Olá! Eu sou ")}
            <span>{t("Michel Fiquene")}</span>
          </h3>
          {"\n"}
          <p
            className="ac"
            style={{
              margin: "0 0 14px",
            }}
          >
            {t("Tecnologia e Negócios")}
          </p>
          {"\n"}
          <p>
            {t(
              "Estudante de Análise e Desenvolvimento de Sistemas e de Administração, com base em Python e desenvolvimento web (HTML, CSS e JavaScript) e foco em full stack, back-end, cibersegurança e Power BI/dashboards. Uno conhecimento técnico à visão de negócios construída em vendas e empreendedorismo, e uso IA para automatizar tarefas. Busco estágio, CLT ou freelance em tecnologia e administração.",
            )}
          </p>
          {"\n"}
          <div className="cards">
            {"\n"}
            <div className="c">
              <small>{t("Formação")}</small>
              <span>{t("ADS, Universidade Ceuma (previsão 2028)")}</span>
            </div>
            {"\n"}
            <div className="c">
              <small>{t("Formação")}</small>
              <span>{t("Administração, Gran Faculdade (previsão 2029)")}</span>
            </div>
            {"\n"}
            <div className="c">
              <small>{t("Residência")}</small>
              <span>{t("São Luís, MA")}</span>
            </div>
            {"\n"}
            <div className="c">
              <small>{t("Idiomas")}</small>
              <span>
                {t(
                  "Português (nativo), Inglês (intermediário), Espanhol (básico a intermediário)",
                )}
              </span>
            </div>
            {"\n"}
            <div className="c">
              <small>{t("E-mail")}</small>
              <a href="mailto:michelfiquene1@gmail.com">
                {t("michelfiquene1@gmail.com")}
              </a>
            </div>
            {"\n"}
            <div className="c">
              <small>{t("LinkedIn")}</small>
              <a
                href="https://www.linkedin.com/in/michel-jorge-fiquene-196658417/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("michel-jorge-fiquene")}
              </a>
            </div>
            {"\n"}
            <div className="c">
              <small>{t("GitHub")}</small>
              <a
                href="https://github.com/michel-fiquene1"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("michel-fiquene1")}
              </a>
            </div>
            {"\n"}
            <div className="c">
              <small>{t("Disponibilidade")}</small>
              <span>{t("Remoto, híbrido ou presencial (manhã)")}</span>
            </div>
            {"\n"}
          </div>
          {"\n"}
        </div>
        {"\n"}
      </div>
      {"\n"}
    </section>
  );
}
