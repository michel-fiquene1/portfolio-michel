# Michel Fiquene — Portfólio profissional

[Português](README.md) · [English](README.en.md)

Portfólio profissional de Michel Fiquene, estudante de Análise e Desenvolvimento de Sistemas e Administração. Reúne projetos de tecnologia, experiência, habilidades, certificações e contatos em uma aplicação React com Vite, preservando a identidade visual e as experiências interativas do portfólio original.

**[Visitar o portfólio](https://portifolio-profissional-michel.netlify.app/)** · **[Explorar o código](https://github.com/michel-fiquene1/portfolio-michel)**

## Capturas da aplicação

As imagens abaixo mostram a aplicação em desktop e celular.

![Portfólio de Michel Fiquene em desktop](docs/screenshots/desktop.png)

![Portfólio de Michel Fiquene em celular](docs/screenshots/mobile.png)

## Funcionalidades

- Navegação por apresentação, sobre, habilidades, projetos, experiência, certificações, Michel Rally e contato.
- Retrato tecnológico em Canvas construído com caracteres a partir da fotografia original, com animação de entrada, interação com o cursor e controle de pausa.
- Projetos com capturas e links para demonstrações e código: Gestor Financeiro, MM Negócios, CaisGuard Fusion, Checklist de Tarefas e DuoLab.
- Temas claro e escuro e interface em português e inglês, com preferências preservadas no navegador.
- Assistente virtual local com personagem, perguntas sugeridas, identificação de palavras-chave, respostas nos dois idiomas e atalhos para as seções.
- Michel Rally em Canvas 2D, com vidas, insights, obstáculos, dificuldade progressiva, salto, abaixamento, pausa, reinício e informações profissionais durante o percurso.
- Layout responsivo, menu móvel, foco por teclado, textos alternativos e adaptação à preferência por movimento reduzido.
- Contato por e-mail, LinkedIn e WhatsApp. O formulário prepara uma mensagem por `mailto:` e abre o aplicativo de e-mail do visitante.

O assistente utiliza uma base local de respostas; não depende de uma API de IA ou serviço pago. O formulário não envia mensagens por um backend: o visitante precisa concluir o envio no seu aplicativo de e-mail.

## Tecnologias

| Tecnologia | Responsabilidade |
| --- | --- |
| React 19 e React DOM | Componentes, JSX, estado, eventos, Context API e ciclo de vida |
| Vite 7 e plugin React | Desenvolvimento local, transformação de JSX e build de produção |
| JavaScript e CSS | Lógica da interface, estilos, temas, animações e responsividade |
| Canvas 2D e SVG | Retrato interativo, Michel Rally, personagem e ícones |
| Node.js e npm | Ferramentas de desenvolvimento, dependências e verificações |
| Netlify | Hospedagem da saída estática gerada pelo Vite |

A fonte Space Grotesk é carregada pelo Google Fonts, com fontes alternativas definidas no CSS. Fotografias e capturas dos projetos ficam em `public/assets/images/`.

## Arquitetura

As seções são componentes React independentes. Listas de projetos, experiências, habilidades e certificações utilizam dados separados da apresentação. Componentes compartilhados reúnem elementos recorrentes da interface.

```text
portfolio-michel/
├── public/
│   └── assets/images/       # Fotografias e capturas originais
├── src/
│   ├── components/
│   │   ├── layout/          # Cabeçalho, navegação e rodapé
│   │   ├── sections/        # Hero, About, Skills, Projects e demais seções
│   │   ├── ui/              # Elementos compartilhados
│   │   ├── assistant/       # Interface e interações do assistente
│   │   └── game/            # Interface React do Michel Rally
│   ├── context/            # Preferências de tema e idioma
│   ├── data/               # Conteúdo profissional, traduções e respostas
│   ├── hooks/              # Comportamentos reutilizáveis da página
│   ├── utils/              # Funções de tradução e preparação do contato
│   ├── engines/            # Renderização do retrato e do jogo em Canvas
│   ├── styles/             # Estilos preservados e efeitos da Hero
│   ├── App.jsx             # Composição da aplicação
│   └── main.jsx            # Inicialização do React
├── tests/                  # Verificações executadas por npm run check
├── docs/screenshots/       # Capturas reais desktop e mobile
├── index.html              # Entrada do Vite e metadados
├── package.json
├── package-lock.json
├── vite.config.js
├── netlify.toml
└── README.md
```

### Componentes e estado

Os componentes principais são `Header`, `Footer`, `Hero`, `About`, `Skills`, `Projects`, `Experience`, `Certifications`, `Contact`, `Assistant` e `MichelRally`. A interface compartilha `SectionTitle`, `ProjectCard`, `CircuitCard`, `Tags` e `Icon`.

| Área | Implementação |
| --- | --- |
| Layout e seções | Componentes JSX organizam a navegação e o conteúdo, com props e renderização de listas onde os elementos se repetem. |
| Tema | `ThemeContext` compartilha o tema e sua alternância; a preferência fica em `localStorage`, com inicialização antes da renderização para evitar o tema incorreto no carregamento. |
| Idioma | `LanguageContext` compartilha o idioma e a tradução de textos, metadados e rótulos. Os dados PT/EN são locais. |
| Assistente | `Assistant` controla abertura, mensagens, entrada e desligamento com estado React; palavras-chave e respostas ficam em `src/data/`. |
| Michel Rally | `MichelRally` controla a interface e recebe o estado relevante do motor. A física e o desenho do Canvas ficam em `src/engines/rally.js`. |
| Hero | `Hero` mantém o texto animado e integra o motor do retrato por refs e efeitos, usando a fotografia original como fonte. |

O estado de animação por frame permanece nos motores de Canvas. Os efeitos gerenciam listeners, timers, observadores e `requestAnimationFrame`, com descarte ao desmontar os componentes. O jogo pausa quando a página perde visibilidade ou sua seção deixa a área visível.

As chaves locais `th` (tema), `lg` (idioma) e `bo` (assistente desligado) preservam as preferências da versão anterior no mesmo domínio.

## Instalação e desenvolvimento

Requisito: **Node.js 22 ou superior**, com npm. Para a linha 22, utilize **22.12 ou superior**, compatível com o Vite 7.

```sh
git clone https://github.com/michel-fiquene1/portfolio-michel.git
cd portfolio-michel
npm install
npm run dev
```

Abra o endereço local exibido pelo Vite no terminal. Encerre o servidor com `Ctrl+C`.

| Comando | Uso |
| --- | --- |
| `npm install` | Instala as dependências do projeto |
| `npm run dev` | Inicia o servidor de desenvolvimento do Vite |
| `npm run check` | Executa as verificações configuradas com o runner de testes do Node |
| `npm run build` | Gera a aplicação de produção em `dist/` |
| `npm run preview` | Serve localmente o build de `dist/` para inspeção |

Para conferir a versão de produção:

```sh
npm run check
npm run build
npm run preview
```

`preview` é uma ferramenta de inspeção local; a hospedagem utiliza os arquivos de `dist/`.

## Validação

Além das verificações e do build, a revisão de uma alteração deve cobrir os temas, os dois idiomas, a persistência das preferências, o menu por teclado e toque, o assistente, os controles do jogo e o retrato interativo. Compare com as capturas de referência ao alterar estilos ou animações.

As larguras de referência para revisão responsiva são 320, 375, 390, 430, 768, 1024, 1366 e 1920 px. Verifique rolagem horizontal, sobreposições, imagens, legibilidade e acesso aos controles. A aprovação do build isoladamente não comprova a experiência visual ou funcional. Links externos e aplicativos de e-mail também dependem de serviços ou configurações do visitante.

## Publicação no Netlify

O endereço público permanece [portifolio-profissional-michel.netlify.app](https://portifolio-profissional-michel.netlify.app/). O repositório canônico é [michel-fiquene1/portfolio-michel](https://github.com/michel-fiquene1/portfolio-michel).

Configuração de produção:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

O ambiente de build precisa de uma versão do Node compatível com as dependências. A integração com a branch de produção `main` deve usar o site existente no Netlify. Não é necessário criar outro site ou mudar o endereço público. A navegação utiliza âncoras da própria página.

Publique a saída `dist/`, que contém os recursos processados pelo Vite. `public/` contém recursos de origem e não é mais o diretório final de publicação. Consulte a [documentação de configuração do Netlify](https://docs.netlify.com/build/configure-builds/file-based-configuration/) ao ajustar o ambiente.

## Manutenção

- Atualize conteúdo e traduções em `src/data/`, componentes em `src/components/` e estilos em `src/styles/`.
- Mantenha fotografias e capturas em `public/assets/images/`, preservando os caminhos utilizados pelos componentes.
- Execute `npm run check` e `npm run build` e revise as interações afetadas antes de enviar mudanças.
- Não inclua credenciais em código, recursos públicos ou variáveis `VITE_*`: variáveis expostas ao cliente fazem parte do bundle entregue aos visitantes.
- Backups locais, dependências, builds e evidências temporárias devem permanecer fora do versionamento conforme `.gitignore`.

## Autor e contatos

**Michel Fiquene** — tecnologia, desenvolvimento web e negócios, em São Luís, Maranhão.

- [GitHub](https://github.com/michel-fiquene1)
- [LinkedIn](https://www.linkedin.com/in/michel-jorge-fiquene-196658417/)
- [E-mail: michelfiquene1@gmail.com](mailto:michelfiquene1@gmail.com)
- [WhatsApp profissional](https://wa.me/5598988610446)

Textos, fotografias e demais materiais autorais integram o portfólio de Michel Fiquene. Este repositório não concede licença de reutilização desses materiais.
