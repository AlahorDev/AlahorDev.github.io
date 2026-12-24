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

  // Logo de cada projeto: nome do repositório e arquivo da imagem (opcional)
  logos: {
    "Peregrino-DNS": "logos/Peregrino-DNS.png",
    "DigoPLAY": "logos/DigoPLAY.png",
    "LeveRAM": "logos/LeveRAM.png",
  },

  // Projetos com vitrine grande. Os outros aparecem na lista simples.
  // cena: "ceu" (falcão voando) "som" (logo com barras de música) ou "pena" (logo flutuando sobre a memória)
  vitrine: {
    "Peregrino-DNS": {
      titulo: "Peregrino DNS",
      cena: "ceu",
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
