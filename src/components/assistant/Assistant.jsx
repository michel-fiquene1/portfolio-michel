import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { S, I, K } from "../../data/assistant.js";
function Character() {
  return (
    <svg viewBox="0 0 64 112" aria-hidden="true">
      <ellipse cx="32" cy="108" rx="18" ry="3" fill="rgba(0,0,0,.28)" />
      <g className="lA">
        <rect x="21" y="64" width="9" height="38" rx="3" fill="#2f3647" />
        <rect x="19" y="99" width="13" height="7" rx="3" fill="#15171f" />
      </g>
      <g className="lB">
        <rect x="34" y="64" width="9" height="38" rx="3" fill="#2f3647" />
        <rect x="32" y="99" width="13" height="7" rx="3" fill="#15171f" />
      </g>
      <rect x="15" y="36" width="34" height="34" rx="9" fill="#1c2d5a" />
      <rect x="30" y="38" width="4" height="13" rx="1" fill="#34497f" />
      <rect x="31.5" y="38" width="1" height="13" fill="#cfd8f2" />
      <rect x="23" y="32" width="18" height="7" rx="3.5" fill="#15244a" />
      <rect x="28" y="29" width="8" height="6" fill="#f3c9a6" />
      <rect x="47" y="40" width="8" height="21" rx="4" fill="#1c2d5a" />
      <circle cx="51" cy="63" r="4" fill="#f3c9a6" />
      <path d="M33 72h26l3 4H31z" fill="#aeb6c8" />
      <rect
        x="36"
        y="56"
        width="22"
        height="16"
        rx="2.5"
        fill="#1b2234"
        stroke="#aeb6c8"
        strokeWidth="1.5"
      />
      <rect x="39" y="60" width="9" height="2" rx="1" fill="#9b87ff" />
      <rect x="39" y="64" width="14" height="2" rx="1" fill="#ffb020" />
      <rect x="39" y="68" width="6" height="2" rx="1" fill="#6ee7b7" />
      <g>
        <circle cx="32" cy="20" r="13" fill="#f5cfae" />
        <circle cx="19" cy="21" r="3" fill="#f5cfae" />
        <circle cx="45" cy="21" r="3" fill="#f5cfae" />
        <path
          d="M18 19C16 5 33 1 43 8c5 4 5 11 3 15-2-6-7-9-13-9-6 0-11 3-15 5z"
          fill="#3b2a22"
        />
        <path d="M30 12c7-2 14 1 16 9-4-4-9-6-16-5z" fill="#4b362b" />
        <circle cx="27" cy="21" r="3.3" fill="#fff" />
        <circle cx="37" cy="21" r="3.3" fill="#fff" />
        <circle className="pp" cx="27" cy="21" r="1.7" fill="#2a1d18" />
        <circle className="pp" cx="37" cy="21" r="1.7" fill="#2a1d18" />
        <path
          d="M24 15.5q3-2 6-.5M34 15q3-1.500 6 .5"
          stroke="#3b2a22"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M27.500 27q4.500 4.500 9 0"
          stroke="#9b4a3a"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <g className="a1">
        <rect x="9" y="40" width="9" height="26" rx="4.500" fill="#1c2d5a" />
        <circle cx="13.500" cy="67" r="4.200" fill="#f3c9a6" />
        <g className="gun">
          <rect
            x="11.500"
            y="70"
            width="4.500"
            height="9"
            rx="1.500"
            fill="#2b2f3a"
          />
          <rect x="11.500" y="77" width="4.500" height="2.500" fill="#ffb020" />
        </g>
      </g>
    </svg>
  );
}
export default function Assistant() {
  const { language } = useLanguage();
  const locale = language === "en" ? "en" : "pt";
  const s = S[locale];
  const [open, setOpen] = useState(false);
  const [off, setOff] = useState(() => {
    try {
      return localStorage.getItem("bo") === "1";
    } catch {
      return false;
    }
  });
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => [
    {
      text: s.hi,
      kind: "b",
    },
  ]);
  const inputRef = useRef(null),
    characterRef = useRef(null),
    reopenRef = useRef(null),
    messagesRef = useRef(null);
  const timers = useRef(new Set());
  const returnFocus = useRef(false);
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    setMessages([
      {
        text: S[locale].hi,
        kind: "b",
      },
    ]);
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current.clear();
    };
  }, [locale]);
  useEffect(() => {
    if (messagesRef.current)
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (returnFocus.current) {
      (off ? reopenRef.current : characterRef.current)?.focus();
      returnFocus.current = false;
    }
  }, [open, off]);
  useEffect(() => {
    function escape(event) {
      if (event.key === "Escape" && open) {
        returnFocus.current = true;
        setOpen(false);
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  function close() {
    returnFocus.current = true;
    setOpen(false);
  }
  function persistOff(value) {
    setOff(value);
    try {
      localStorage.setItem("bo", value ? "1" : "0");
    } catch {
      /* Storage unavailable. */
    }
  }
  function ask(question, key) {
    setMessages((current) => [
      ...current,
      {
        text: question,
        kind: "u",
      },
    ]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      let selected = key,
        best = 0;
      if (!selected) {
        const normalized =
          " " +
          question
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "") +
          " ";
        Object.keys(I).forEach((id) => {
          let score = 0;
          I[id].k.forEach((word) => {
            if (
              normalized.indexOf(word.length < 3 ? " " + word + " " : word) > -1
            )
              score++;
          });
          if (score > best) {
            best = score;
            selected = id;
          }
        });
      }
      const answer = selected ? I[selected] : null;
      setMessages((current) => [
        ...current,
        {
          text: answer ? answer[locale] : S[locale].nf,
          kind: "b",
          section: answer?.g,
        },
      ]);
    }, 450);
    timers.current.add(timer);
  }
  function send() {
    const question = input.trim();
    if (question) {
      setInput("");
      ask(question);
    }
  }
  function goTo(section) {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion:reduce)",
    ).matches;
    document.getElementById(section)?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
    });
  }
  return (
    <div data-nt="">
      <div
        className="bot"
        id="bot"
        style={{
          display: off ? "none" : "",
        }}
      >
        <div className="bb" id="bb" role="status" />
        <button
          className="bk"
          id="bk"
          type="button"
          ref={characterRef}
          aria-label={s.n}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <Character />
        </button>
      </div>
      <div
        className={`cp${off ? " compact" : ""}${open ? " open" : ""}`}
        id="cp"
        role="dialog"
        aria-modal="false"
        aria-label={s.n}
      >
        <div className="ch">
          <b id="cn">{s.n}</b>
          <button
            id="co"
            type="button"
            onClick={() => {
              persistOff(true);
              close();
            }}
          >
            {s.off}
          </button>
          <button
            id="cx"
            type="button"
            aria-label={locale === "en" ? "Close" : "Fechar"}
            onClick={close}
          >
            ×
          </button>
        </div>
        <div className="ms" id="ms" aria-live="polite" ref={messagesRef}>
          {messages.map((message, index) => (
            <div className={`m ${message.kind}`} key={index}>
              {message.text}
              {message.section && (
                <button
                  className="gb"
                  type="button"
                  onClick={() => goTo(message.section)}
                >
                  {s.go}
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="chips" id="cc">
          {s.ch.map((label, index) => (
            <button
              type="button"
              key={K[index]}
              onClick={() => ask(label, K[index])}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="cf">
          <input
            id="ci"
            autoComplete="off"
            ref={inputRef}
            value={input}
            placeholder={s.ph}
            aria-label={s.ph}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") send();
            }}
          />
          <button id="cs" type="button" onClick={send}>
            ➤
          </button>
        </div>
      </div>
      <button
        className="bon"
        id="bon"
        type="button"
        ref={reopenRef}
        style={{
          display: off ? "block" : "none",
        }}
        aria-expanded={open}
        onClick={() => {
          persistOff(false);
          setOpen(true);
        }}
      >
        {s.on}
      </button>
    </div>
  );
}
