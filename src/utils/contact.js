export function createContactMailto({ n, e, s, m }, language = "pt") {
  const body = `${language === "en" ? "Name: " : "Nome: "}${n}\nEmail: ${e}\n\n${m}`;
  return `mailto:michelfiquene1@gmail.com?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(body)}`;
}
