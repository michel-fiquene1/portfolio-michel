import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { transformWithEsbuild } from "vite";
import { projects } from "../src/data/projects.js";
import { translate } from "../src/utils/translate.js";
import { createContactMailto } from "../src/utils/contact.js";
import { englishTranslations } from "../src/data/translations.js";
import { S, I, K } from "../src/data/assistant.js";

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) =>
    item.isDirectory() ? files(join(dir, item.name)) : [join(dir, item.name)],
  );
}

test("All React source compiles and contains no legacy HTML injection", async () => {
  for (const file of files("src").filter((file) => /\.[jm]?sx?$/.test(file))) {
    const source = readFileSync(file, "utf8");
    assert.doesNotMatch(
      source,
      /dangerouslySetInnerHTML|\beval\s*\(|new\s+Function\s*\(/,
      file,
    );
    await transformWithEsbuild(source, file, {
      loader: file.endsWith(".jsx") ? "jsx" : "js",
    });
  }
});

test("Project previews and destinations remain available as local assets and HTTPS links", () => {
  assert.equal(projects.length, 5);
  assert.equal(projects.filter((p) => p.featured).length, 1);
  for (const project of projects) {
    assert.ok(
      project.title && project.description && project.technologies.length,
    );
    if (project.image)
      assert.ok(
        existsSync(join("public", project.image.src)),
        project.image.src,
      );
    for (const link of project.links)
      assert.equal(new URL(link.href).protocol, "https:");
  }
  const duo = projects.find((p) => p.id === "duolab");
  assert.ok(
    duo.description.includes(
      "A aplicação reúne uma calculadora e um jogo de adivinhação.",
    ),
  );
  assert.equal(
    duo.links[0].href,
    "https://duolab-calculadora-e-jogo.netlify.app/",
  );
  assert.equal(
    duo.links[1].href,
    "https://github.com/michel-fiquene1/Calculadora-e-Jogo-de-Adivinhacao-Python",
  );
});

test("All dictionary entries translate, preserve whitespace and support unknown text", () => {
  assert.ok(Object.keys(englishTranslations).length >= 208);
  for (const [pt, en] of Object.entries(englishTranslations)) {
    assert.equal(translate(pt, "pt"), pt);
    assert.equal(translate(pt, "en"), en);
  }
  assert.equal(translate(" \n Vamos conversar  ", "en"), " \n Let's talk  ");
  assert.equal(translate("Michel Fiquene", "en"), "Michel Fiquene");
});

test("Assistant suggestion keys and both locale answer bases are complete", () => {
  assert.equal(S.pt.ch.length, K.length);
  assert.equal(S.en.ch.length, K.length);
  K.forEach((key) => assert.ok(I[key]));
  for (const answer of Object.values(I))
    assert.ok(answer.pt && answer.en && answer.k.length);
});

test("Contact preserves the complete message and escapes URL syntax", () => {
  const url = new URL(
    createContactMailto(
      {
        n: "Nome & Outra pessoa",
        e: "test@example.org",
        s: "Vaga #1 & estágio",
        m: "Olá\nReact + Vite?",
      },
      "pt",
    ),
  );
  assert.equal(url.pathname, "michelfiquene1@gmail.com");
  assert.equal(url.searchParams.get("subject"), "Vaga #1 & estágio");
  assert.equal(
    url.searchParams.get("body"),
    "Nome: Nome & Outra pessoa\nEmail: test@example.org\n\nOlá\nReact + Vite?",
  );
  assert.match(
    new URL(
      createContactMailto({ n: "Michel", e: "e", s: "s", m: "m" }, "en"),
    ).searchParams.get("body"),
    /^Name: Michel/,
  );
});

test("Static deployment contains only public assets and targets the Vite build", () => {
  const config = readFileSync("netlify.toml", "utf8");
  assert.match(config, /command = "npm run build"/);
  assert.match(config, /publish = "dist"/);
  assert.equal(
    existsSync("public/index.html"),
    false,
    "Legacy page must not bypass React",
  );
  for (const file of files("public"))
    assert.match(file, /\.(jpg|png|svg|ico|webp|woff2?)$/i, file);
});
