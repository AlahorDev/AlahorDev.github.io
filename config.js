// Tudo que você precisa mudar no site fica aqui.
window.SITE = {
  // Seu nome ou o nome do canal
  nome: "Alahor Lab",

  // Só o usuário, sem o link. Exemplo: "torvalds"
  // Enquanto estiver vazio, o site mostra projetos de exemplo.
  github: "AlahorDev",

  // Link completo do canal. Exemplo: "https://www.youtube.com/@seucanal"
  youtube: "https://www.youtube.com/@AlahorLab",

  // Nomes dos repositórios que devem aparecer primeiro (opcional)
  destaques: ["Peregrino-DNS", "DigoPLAY", "LeveRAM"],

  // Botões de compartilhar. O Facebook não aceita mensagem pronta, só o link.
  compartilhar: {
    link: "https://alahordev.github.io/",
    mensagem: "Olha que legal esse site do Alahor Lab: programas grátis para Windows, com o código aberto para quem quiser aprender.",
  },

  // Categorias da lista. Um projeto novo entra em "Programas" sozinho.
  // Para ele aparecer em "Jogos", ponha o tópico "jogo" no GitHub ou o nome do repositório aqui embaixo.
  categorias: ["Programas", "Jogos"],
  jogos: ["porto-dos-sinos-de-vento", "Treta-de-Palito"],

  // Projetos que rodam aqui no site e não têm repositório: "jogar" é a pasta deles.
  locais: [{ name: "Treta-de-Palito", jogar: "treta/" }],

  // Logo de cada projeto: nome do repositório e arquivo da imagem (opcional)
  logos: {
    "Peregrino-DNS": "logos/Peregrino-DNS.png",
    "DigoPLAY": "logos/DigoPLAY.png",
    "LeveRAM": "logos/LeveRAM.png",
    "porto-dos-sinos-de-vento": "logos/porto-dos-sinos-de-vento.png",
    "Treta-de-Palito": "logos/Treta-de-Palito.png",
  },

  // Projetos com vitrine grande. Os outros aparecem na lista simples.
  // cena: "ceu" (falcão voando) "som" (logo com barras de música), "pena" (logo flutuando sobre a memória) ou "foto" (a imagem em "foto")
  // jogar: pasta do jogo aqui no site, para quem tem repositório (opcional). O "porto/" é uma cópia: ao mudar o jogo no GitHub, copie o index.html de novo.
  // tela: foto da janela do programa, que aparece dentro da cena (opcional)
  vitrine: {
    "Peregrino-DNS": {
      titulo: "Peregrino DNS",
      cena: "ceu",
      tela: "imagens/tela-peregrino.webp",
      resumo: "Descubra o DNS mais rápido para a sua internet e troque com um clique.",
      faz: [
        "Testa os servidores ao vivo e deixa o mais rápido no topo",
        "Bloqueia vírus, anúncios ou sites adultos, se você quiser",
        "Guarda o DNS original para você voltar quando quiser",
        "Mede download, upload e ping",
      ],
      feitoCom: "Python",
      requisito: "Windows 10 ou 11",
      video: "AxnUJPZCFcE",
    },
    "DigoPLAY": {
      titulo: "DigoPLAY",
      cena: "som",
      tela: "imagens/tela-digoplay.webp",
      resumo: "Um player pequeno que fica perto do relógio e toca YouTube e as músicas do seu computador.",
      faz: [
        "Continua tocando com a janela escondida",
        "Abre vídeos e playlists no player oficial do YouTube",
        "Toca pastas de música do computador",
        "Fica fixo por cima das outras janelas, se você quiser",
      ],
      feitoCom: "Rust",
      requisito: "Windows 10 ou 11",
      video: "7wkTnCmDEoI",
    },
    "LeveRAM": {
      titulo: "LeveRAM",
      cena: "pena",
      tela: "imagens/tela-leveram.webp",
      resumo: "Libera a memória RAM do Windows com um clique e cuida dela enquanto você joga.",
      faz: [
        "Reconhece jogos da Steam, Epic, Riot, Xbox e outros",
        "Limpa o cache quando o jogo abre e só age na partida se faltar memória",
        "Mostra a memória antes, depois e 30 segundos após a limpeza",
        "Abre direto, sem instalar",
      ],
      feitoCom: "C#",
      requisito: "Windows 10 ou 11",
    },
    "porto-dos-sinos-de-vento": {
      titulo: "Porto dos Sinos de Vento",
      jogar: "porto/",
      cena: "foto",
      foto: "imagens/porto-dos-sinos.jpg",
      resumo: "Um pequeno porto em 3D para passear direto no navegador.",
      faz: [
        "Dia e noite, com lampiões que acendem quando escurece",
        "Moradores com rotina, que abrem portas e entram em casa",
        "Um bichinho no ombro que aceita carinho",
        "Vento que balança árvores, bandeirinhas e cabelo",
      ],
      feitoCom: "JavaScript",
      requisito: "Computador ou celular",
    },
    "Treta-de-Palito": {
      titulo: "Treta de Palito",
      cena: "foto",
      foto: "imagens/treta-de-palito.jpg",
      resumo: "Briga de bonecos de palito molengas, direto no navegador.",
      faz: [
        "Luta contra até 3 bots ou com um amigo no mesmo teclado",
        "Tem espada, marreta, bazuca e arma de portal",
        "Seis arenas, com lava, espinhos e laser",
        "Nove provocações para zoar quem perdeu",
      ],
      feitoCom: "JavaScript",
      requisito: "Computador com teclado",
    },
  },

  // Vídeos mostrados no fim da página. O id é o que vem depois de "watch?v=" no link.
  videos: [
    { id: "7wkTnCmDEoI", titulo: "DigoPLAY 2.0: player de música grátis para Windows, agora em Rust!" },
    { id: "JIVacfwMILs", titulo: "DigoPLAY v1.0.9: ilha no topo da tela, Minha Lista e sininho de novidades" },
    { id: "Hd3Y-uNz9J0", titulo: "Criei um player de música pro Windows usando IA (e é grátis)" },
    { id: "AxnUJPZCFcE", titulo: "Criei um programa que deixa sua internet mais rápida | Peregrino DNS" },
  ],

  // Nomes dos repositórios que não devem aparecer (opcional)
  esconder: ["AlahorDev.github.io"],
};
