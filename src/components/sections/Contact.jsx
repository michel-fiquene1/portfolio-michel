import { useState } from "react";
import { createContactMailto } from "../../utils/contact.js";
import { useLanguage } from "../../context/LanguageContext.jsx";
import SectionTitle from "../ui/SectionTitle.jsx";
export default function Contact() {
  const { t, language } = useLanguage();
  const [status, setStatus] = useState("");
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus(
      language === "en"
        ? "Opening your email app. If nothing opens, write to michelfiquene1@gmail.com."
        : "Abrindo seu aplicativo de e-mail. Se nada abrir, escreva para michelfiquene1@gmail.com.",
    );
    window.location.href = createContactMailto(
      Object.fromEntries(data),
      language,
    );
  }
  return (
    <section id="contato">
      {"\n"}
      <SectionTitle label="Contato" title="Vamos conversar" />
      {"\n"}
      <div className="cg">
        {"\n"}
        <form className="fm rv" id="fm" onSubmit={handleSubmit}>
          {"\n"}
          <h3>{t("Vamos Conversar")}</h3>
          {"\n"}
          <p>{t("Tem uma oportunidade? Adoraria ouvir sobre ela.")}</p>
          {"\n"}
          <input
            name="n"
            placeholder={t("Seu nome")}
            aria-label={t("Seu nome")}
            required
            autoComplete="name"
          />
          {"\n"}
          <input
            name="e"
            type="email"
            placeholder={t("Seu e-mail")}
            aria-label={t("Seu e-mail")}
            required
            autoComplete="email"
          />
          {"\n"}
          <input
            name="s"
            placeholder={t("Assunto")}
            aria-label={t("Assunto")}
            required
          />
          {"\n"}
          <textarea
            name="m"
            placeholder={t("Sua mensagem")}
            aria-label={t("Sua mensagem")}
            required
          ></textarea>
          {"\n"}
          <button className="btn" type="submit">
            <svg className="i">
              <use href="#sd" />
            </svg>
            {t("Enviar mensagem")}
          </button>
          {"\n"}
          <div className="st" id="st" role="status">
            {status}
          </div>
          {"\n"}
        </form>
        {"\n"}
        <div className="ci rv">
          {"\n"}
          <h3>{t("Informações de Contato")}</h3>
          {"\n"}
          <p>
            {t(
              "Busco estágio, vaga CLT ou freelance em tecnologia e administração. Vamos conversar!",
            )}
          </p>
          {"\n"}
          <a className="ic" href="mailto:michelfiquene1@gmail.com">
            <span>
              <svg className="i">
                <use href="#ml" />
              </svg>
            </span>
            <div>
              <b>{t("E-mail")}</b>
              <small>{t("michelfiquene1@gmail.com")}</small>
            </div>
          </a>
          {"\n"}
          <a
            className="ic"
            href="https://wa.me/5598988610446"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>
              <svg className="i">
                <use href="#ph" />
              </svg>
            </span>
            <div>
              <b>{t("Telefone")}</b>
              <small>{t("+55 (98) 98861-0446")}</small>
            </div>
          </a>
          {"\n"}
          <div className="ic">
            <span>
              <svg className="i">
                <use href="#pn" />
              </svg>
            </span>
            <div>
              <b>{t("Endereço")}</b>
              <small>{t("São Luís, Maranhão")}</small>
            </div>
          </div>
          {"\n"}
          <div className="cn">{t("Conecte-se")}</div>
          {"\n"}
          <div className="row">
            {"\n"}
            <a
              className="ib"
              href="https://www.linkedin.com/in/michel-jorge-fiquene-196658417/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("LinkedIn")}
            >
              <svg className="i">
                <use href="#li" />
              </svg>
            </a>
            {"\n"}
            <a
              className="ib"
              href="https://github.com/michel-fiquene1"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("GitHub")}
            >
              <svg className="i">
                <use href="#gh" />
              </svg>
            </a>
            {"\n"}
            <a
              className="ib"
              href="mailto:michelfiquene1@gmail.com"
              aria-label={t("E-mail")}
            >
              <svg className="i">
                <use href="#ml" />
              </svg>
            </a>
            {"\n"}
            <a
              className="ib"
              href="https://wa.me/5598988610446"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("WhatsApp")}
            >
              <svg className="i">
                <use href="#wa" />
              </svg>
            </a>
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
