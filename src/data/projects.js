export const projects = [
  {
    id: "finance",
    featured: true,
    tag: "Python",
    title: "Gestor Financeiro",
    description:
      "Registra despesas, classifica por categoria (lazer, casa, alimentação e outras) e gera, ao fim do mês, um relatório com o total gasto e o valor por categoria.",
    technologies: ["Python", "Organização de dados", "Relatórios"],
    image: {
      src: "assets/images/gestor-financeiro.png",
      alt: "Tela inicial do Gestor Financeiro",
      loading: "lazy",
      decoding: "async",
    },
    preview: {
      href: "https://gestor-financeiro-michel.netlify.app/",
      label: "Tela inicial do Gestor Financeiro",
    },
    links: [
      {
        href: "https://gestor-financeiro-michel.netlify.app/",
        label: "Acessar projeto",
        demo: true,
      },
      {
        href: "https://github.com/michel-fiquene1/gestor-financeiro",
        label: "Ver no GitHub",
        demo: false,
      },
    ],
  },
  {
    id: "mm",
    featured: false,
    tag: "Projeto comercial",
    title: "MM Negócios — Catálogo da Loja",
    description:
      "Site institucional com catálogo de produtos, criado e vendido para uma empresa de vendas e revendas. Desenvolvido sob encomenda para apresentar a loja, divulgar seus produtos e facilitar o contato com clientes.",
    technologies: ["Lovable", "Catálogo digital", "Projeto vendido"],
    image: {
      src: "assets/images/mm-negocios.png",
      alt: "Tela inicial do catálogo MM Negócios",
      loading: "lazy",
      decoding: "async",
    },
    preview: {
      href: "https://mm-negocios-catalogo.lovable.app/",
      label: "Tela inicial do catálogo MM Negócios",
    },
    links: [
      {
        href: "https://mm-negocios-catalogo.lovable.app/",
        label: "Acessar projeto",
        demo: true,
      },
    ],
  },
  {
    id: "caisguard",
    featured: false,
    tag: "Hackathon · IA",
    title: "CaisGuard Fusion",
    description:
      "Proposta da equipe CodePulse no Porto Inova Itaqui para o desafio de resíduos perigosos e vazamentos: integrar o sistema existente com IA e um protótipo que detecta vazamentos e anomalias e envia relatório com local, setor e grau de risco.",
    technologies: ["IA", "Detecção de anomalias", "Protótipo"],
    links: [],
  },
  {
    id: "checklist",
    featured: false,
    tag: "Web",
    title: "Checklist de Tarefas",
    description:
      "Aplicação web em que a pessoa cadastra tarefas, marca como concluídas e vê a lista atualizada na própria página. Projeto acadêmico.",
    technologies: ["HTML", "CSS", "JavaScript"],
    image: {
      src: "assets/images/checklist-tarefas.png",
      alt: "Tela inicial do Checklist de Tarefas",
      loading: "lazy",
      decoding: "async",
    },
    preview: {
      href: "https://checklist-de-tarefas-todolist.netlify.app/",
      label: "Tela inicial do Checklist de Tarefas",
    },
    links: [
      {
        href: "https://checklist-de-tarefas-todolist.netlify.app/",
        label: "Acessar projeto",
        demo: true,
      },
      {
        href: "https://github.com/michel-fiquene1/CHECKLIST-de-TAREFAS----TO-DO-LIST",
        label: "Ver no GitHub",
        demo: false,
      },
    ],
  },
  {
    id: "duolab",
    featured: false,
    tag: "Fundamentos",
    title: "DuoLab — Calculadora e Jogo de Adivinhação",
    description:
      "Dois projetos originalmente desenvolvidos em Python no terminal, transformados em uma aplicação web com HTML, CSS e JavaScript, oferecendo uma interface visual moderna, interativa e responsiva. A aplicação reúne uma calculadora e um jogo de adivinhação.",
    technologies: [
      "Python (projetos originais)",
      "HTML5",
      "CSS3",
      "JavaScript",
    ],
    image: {
      src: "assets/images/duolab.png",
      alt: "Tela inicial do DuoLab, com calculadora e jogo de adivinhação",
      width: "1366",
      height: "850",
      loading: "lazy",
      decoding: "async",
    },
    preview: {
      href: "https://duolab-calculadora-e-jogo.netlify.app/",
      label: "Tela inicial do DuoLab, com calculadora e jogo de adivinhação",
    },
    links: [
      {
        href: "https://duolab-calculadora-e-jogo.netlify.app/",
        label: "Ver projeto",
        demo: true,
      },
      {
        href: "https://github.com/michel-fiquene1/Calculadora-e-Jogo-de-Adivinhacao-Python",
        label: "GitHub",
        demo: false,
      },
    ],
  },
];
