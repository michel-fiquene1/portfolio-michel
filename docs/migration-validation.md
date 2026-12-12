# Validação da migração React

Verificação realizada em 12 de dezembro de 2026, a partir da versão local mais recente, incluindo o retrato tipográfico colorido. A migração preserva os estilos e as sete imagens originais; não introduz backend, banco de dados ou API de IA.

## Verificações reproduzíveis

```sh
npm install
npm run check
npm run build
npm run preview
```

- `npm run check`: 15 testes aprovados. Cobrem compilação do código, traduções, dados e recursos dos projetos, assistente, codificação do formulário e simulação do Rally.
- Rally: física, salto duplo, gravidade, abaixamento, pausa/retomada, reinício, derrota, vitória completa em desktop/mobile, tradução sem reinício, frequência do HUD e descarte dos frames.
- Build: Vite gera `dist/index.html`, CSS, JavaScript e as imagens públicas. Netlify utiliza `npm run build`, pasta `dist` e Node 22.
- Formatação: verificada com Prettier. Não existe uma configuração de ESLint neste projeto.

## Navegador e comparação visual

A versão anterior foi preservada localmente antes da migração. A comparação automatizada em navegador Edge/Chromium verificou as larguras de 320, 375, 390, 430, 768, 1024, 1366 e 1920 px. Em todas, os textos renderizados, os destinos dos links e as alturas das oito seções coincidiram com a referência. Não foi detectada rolagem horizontal.

Foram aprovadas 51 verificações funcionais no build de produção, incluindo:

- Português/inglês, temas claro/escuro e persistência após recarregar.
- Assistente: pergunta digitada, sugestões, resposta desconhecida, navegação, foco, Escape, desligamento, persistência e reativação.
- Menus e janela do assistente acessíveis nas larguras móveis e de tablet.
- Rally: início, salto, abaixamento por botão e teclado, liberação da tecla, pausa e pausa automática ao sair da seção.
- Retrato: pixels RGB da fotografia, controle de pausa e movimento reduzido.
- Hover dos circuitos, IDs únicos, âncoras válidas e rótulos dos campos.

Uma sessão nova do build final confirmou React em execução, sete imagens carregadas e ausência de erros de JavaScript ou mensagens de erro no console.

Capturas reais: [desktop](screenshots/desktop.png) e [celular](screenshots/mobile.png). Capturas completas de comparação e o checkpoint recuperável permanecem apenas na máquina de desenvolvimento, fora do repositório e do build.

## Links e limites da verificação

As demonstrações dos quatro projetos com site e os repositórios GitHub vinculados responderam HTTP 200. O LinkedIn retornou 999 para a consulta automatizada; seu endereço confirmado foi preservado. Esse bloqueio do serviço não comprova um link quebrado.

A conectividade de teste com Netlify utilizou uma rota alternativa do próprio balanceador Netlify, preservando hostname e validação TLS. Nenhum ajuste de DNS foi incluído no projeto.

As verificações de teclado, rótulos e movimento reduzido são direcionadas; não equivalem a uma certificação de acessibilidade ou teste em aparelhos físicos. A simulação mantém um comportamento anterior: um salto acionado antes do primeiro frame da corrida pode ser anulado no primeiro passo. O formulário continua abrindo o aplicativo de e-mail do visitante, sem envio automático pelo site.

## Revisão do código e segurança

Revisão independente comparou conteúdo, imagens, estilos, efeitos e configurações com a referência. Não foram identificadas credenciais, execução dinâmica com `eval`, HTML arbitrário injetado, ofuscação no código-fonte ou serviços externos novos. As informações profissionais de contato são intencionais. Dependências instaladas foram auditadas sem vulnerabilidades reportadas.

Listeners, timers, observadores e frames possuem limpeza ao desmontar; o retrato protege carregamentos assíncronos após descarte. O jogo mantém a simulação fora do estado React por frame e publica apenas alterações necessárias da interface.
