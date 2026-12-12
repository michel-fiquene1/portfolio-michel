import { englishTranslations } from "../data/translations.js";

export function translate(text, language) {
  if (language !== "en" || typeof text !== "string") return text;
  const translated = englishTranslations[text.replace(/\s+/g, " ").trim()];
  if (!translated) return text;
  const [, before, , after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return before + translated + after;
}
