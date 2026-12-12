import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { createRally } from "../../engines/rally.js";
const initialSnapshot = {
  state: "ready",
  duck: false,
  lives: 3,
  insights: 0,
  level: 1,
  percent: 0,
  supported: true,
  messageText:
    "Pronto para acelerar? Você tem 3 vidas. O cenário vai revelar informações sobre o Michel enquanto você joga.",
  messageValues: {},
};
export default function MichelRally() {
  const { language, t } = useLanguage();
  const translateRef = useRef(t);
  translateRef.current = t;
  const canvasRef = useRef(null),
    sectionRef = useRef(null),
    engineRef = useRef(null);
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const active = snapshot.state === "running";
  const format = (text, values) =>
    t(text).replace(/\{(\w+)\}/g, (_, key) => t(String(values[key])));
  useEffect(() => {
    const canvas = canvasRef.current,
      section = sectionRef.current;
    const engine = createRally(
      canvas,
      (text) => translateRef.current(text),
      setSnapshot,
    );
    engineRef.current = engine;
    const onKeyDown = (event) => {
      if (event.target.matches("input,textarea,a")) return;
      if (event.code === "ArrowDown" || event.code === "KeyS") {
        event.preventDefault();
        engine.setDuck(true);
      } else if (event.code === "KeyP") {
        event.preventDefault();
        engine.pause();
      } else if (
        (event.code === "Space" || event.code === "ArrowUp") &&
        !event.repeat &&
        !event.target.matches("button")
      ) {
        event.preventDefault();
        engine.jump();
      }
    };
    const onKeyUp = (event) => {
      if (event.code === "ArrowDown" || event.code === "KeyS") {
        event.preventDefault();
        engine.setDuck(false);
      }
    };
    const onBlur = () => engine.pauseIfRunning();
    const onVisibility = () => {
      if (document.hidden) engine.pauseIfRunning();
    };
    section.addEventListener("keydown", onKeyDown);
    section.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    const intersection =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (!entries[0].isIntersecting) engine.pauseIfRunning();
            },
            {
              threshold: 0.04,
            },
          )
        : null;
    intersection?.observe(section);
    const resize =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(engine.resize)
        : null;
    if (resize) resize.observe(canvas);
    else window.addEventListener("resize", engine.resize);
    window.addEventListener("orientationchange", engine.resize);
    return () => {
      engine.dispose();
      engineRef.current = null;
      section.removeEventListener("keydown", onKeyDown);
      section.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      intersection?.disconnect();
      resize?.disconnect();
      window.removeEventListener("resize", engine.resize);
      window.removeEventListener("orientationchange", engine.resize);
    };
  }, []);
  useEffect(() => {
    engineRef.current?.refreshLanguage();
  }, [language]);
  const handleJumpPointer = (event) => {
    event.preventDefault();
    engineRef.current?.jump();
  };
  const handleCanvasPointer = (event) => {
    if (event.pointerType === "mouse") {
      event.currentTarget.focus({
        preventScroll: true,
      });
      engineRef.current?.jump();
    }
  };
  return (
    <section ref={sectionRef} id="jogo" aria-labelledby="gameTitle">
      <div className="ttl">
        <small>{t("Experiência interativa")}</small>
        <h2 id="gameTitle">{t("Michel Rally · jogue e me conheça")}</h2>
        <p
          style={{
            color: "var(--mut)",
          }}
        >
          {t(
            "Um minigame mais criativo: um carro esportivo com pegada off-road atravessa os desafios da jornada enquanto o cenário revela, de forma sutil, informações sobre mim, meus projetos e meu portfólio.",
          )}
        </p>
      </div>
      <div className="game-shell">
        <div className="game-top">
          <div>
            <strong>{t("MICHEL RALLY / PORTFÓLIO MODE")}</strong>
            <small>
              {t(
                "As placas do caminho contam quem é o Michel enquanto você joga.",
              )}
            </small>
          </div>
          <span className="game-stats" id="gameStats" data-nt="">
            {format(
              "{lives} vidas · {insights} insights · fase {level} · {percent}%",
              snapshot,
            )}
          </span>
        </div>
        <div
          className="game-progress"
          role="progressbar"
          aria-label={t("Progresso da partida")}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={snapshot.percent}
          id="gameMeter"
        >
          <div
            id="gameProgress"
            style={{
              width: `${snapshot.percent}%`,
            }}
          ></div>
        </div>
        <div className="game-copy">
          <p>
            <b>{t("Ideia do jogo:")}</b>
            {t(
              " você acelera por uma estrada futurista, vendo no fundo pistas sobre o Michel: formação, stack, projetos, foco profissional e contato. Os obstáculos representam problemas clássicos de quem programa e constrói projetos.",
            )}
          </p>
        </div>
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointer}
          id="gameCanvas"
          width="960"
          height="360"
          tabIndex="0"
          role="img"
          aria-label={t(
            "Minijogo do portfólio. Use espaço ou seta para cima para pular. Use seta para baixo ou S para abaixar o carro. No celular, use os botões abaixo.",
          )}
        >
          {t("Seu navegador precisa oferecer suporte a Canvas para jogar.")}
        </canvas>
        <div className="game-actions">
          <button
            id="gameStart"
            data-nt=""
            type="button"
            disabled={!snapshot.supported}
            onClick={() => engineRef.current?.start()}
          >
            {t(snapshot.state === "ready" ? "Começar" : "Reiniciar")}
          </button>
          <button
            id="gamePause"
            data-nt=""
            type="button"
            disabled={!["running", "paused"].includes(snapshot.state)}
            onClick={() => engineRef.current?.pause()}
          >
            {t(snapshot.state === "paused" ? "Continuar" : "Pausar")}
          </button>
          <button
            id="gameJump"
            data-nt=""
            type="button"
            disabled={!active}
            onPointerDown={handleJumpPointer}
            onClick={(event) => {
              if (event.detail === 0) engineRef.current?.jump();
            }}
          >
            {t("Pular ↑")}
          </button>
          <button
            id="gameDuck"
            data-nt=""
            type="button"
            disabled={!active}
            aria-pressed={snapshot.duck}
            onClick={() => engineRef.current?.toggleDuck()}
          >
            {t(snapshot.duck ? "Abaixado ↓" : "Abaixar ↓")}
          </button>
        </div>
        <div className="game-help">
          <p>
            <b>{t("Como jogar:")}</b>
            {t(
              " Espaço / ↑ pula. Segure ↓ / S para abaixar. No celular, toque em ",
            )}
            <b>{t("Abaixar")}</b>
            {t(
              " para ativar e desativar. P pausa. O carro acelera com o tempo e os obstáculos ficam mais variados.",
            )}
          </p>
        </div>
        <div className="game-legend">
          <div>
            <b>{t("Bug inesperado")}</b>
            <small>
              {t(
                "Quando algo foge do previsto no código. O carro precisa pular.",
              )}
            </small>
          </div>
          <div>
            <b>{t("Código legado")}</b>
            <small>
              {t("Partes antigas e difíceis de manter. Também exige salto.")}
            </small>
          </div>
          <div>
            <b>{t("Reunião surpresa")}</b>
            <small>
              {t(
                "Interrupções no fluxo. Abaixe o carro para passar por baixo.",
              )}
            </small>
          </div>
          <div>
            <b>{t("Deploy quebrado")}</b>
            <small>
              {t(
                "Problemas na entrega em produção. Fique atento e abaixe na hora certa.",
              )}
            </small>
          </div>
        </div>
        <div id="gameMessage" data-nt="" role="status" aria-live="polite">
          {format(snapshot.messageText, snapshot.messageValues)}
        </div>
        <a
          id="gameFinish"
          className="btn"
          href="#contato"
          hidden={snapshot.state !== "won"}
        >
          {t("Curtiu? Vamos conversar →")}
        </a>
      </div>
    </section>
  );
}
