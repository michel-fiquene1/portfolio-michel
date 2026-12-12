import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { translate } from "../utils/translate.js";
const LanguageContext = createContext(null);
const title = "Michel Fiquene | Portfólio";
const description =
  "Portfólio de Michel Fiquene, estudante de Análise e Desenvolvimento de Sistemas e Administração. Python, desenvolvimento web e negócios.";
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem("lg") === "en" ? "en" : "pt";
    } catch {
      return "pt";
    }
  });
  const t = useCallback((text) => translate(text, language), [language]);
  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "pt-BR";
    document.title = t(title);
    document.querySelector('meta[name="description"]').content = t(description);
    try {
      localStorage.setItem("lg", language);
    } catch {
      /* Storage may be unavailable. */
    }
  }, [language, t]);
  const value = useMemo(
    () => ({
      language,
      t,
      toggleLanguage: () =>
        setLanguage((current) => (current === "pt" ? "en" : "pt")),
    }),
    [language, t],
  );
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
export const useLanguage = () => useContext(LanguageContext);
