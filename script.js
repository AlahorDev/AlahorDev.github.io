const site = window.SITE;
const $ = (id) => document.getElementById(id);
const CORES = ["#74cdf4", "#ff9248"]; // as duas cores da fibra, alternadas
const UMA_HORA = 60 * 60 * 1000;

const EXEMPLOS = [
  { name: "projeto-exemplo-1", description: "Aqui aparece a descrição que você escreveu no GitHub.", language: "Python" },
  { name: "projeto-exemplo-2", description: "Cada projeto público novo entra nesta lista sozinho.", language: "JavaScript" },
  { name: "projeto-exemplo-3", description: "Quem vem do vídeo pode ver o código ou baixar direto.", language: "C#" },
].map((p) => ({ ...p, exemplo: true, topics: [] }));

let projetos = [];

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}

function botao(texto, url, nome, leve) {
  const a = criar("a", leve ? "botao leve" : "botao", texto);
  if (url) a.href = url;
  a.setAttribute("aria-label", `${texto}: ${nome}`);
  return a;
}

const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function linkDeVideo(id, classe, texto) {
  const a = criar("a", classe, texto);
  a.href = `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
  a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const quadro = criar("iframe");
    quadro.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    quadro.title = "Vídeo do YouTube";
    quadro.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    quadro.referrerPolicy = "strict-origin-when-cross-origin";
    $("tela").replaceChildren(quadro);
    $("cinema").showModal();
  });
  return a;
}

function montarCena(tipo, logo, foto, tela) {
  const cena = criar("div", `cena ${tipo}`);
  cena.setAttribute("aria-hidden", "true");
  if (tipo === "foto") {
    const img = criar("img");
    img.src = foto;
    img.alt = "";
    img.loading = "lazy";
    cena.append(img);
  } else if (tipo === "ceu") {
    cena.append(criar("span", "falcao"));
  } else if (tipo === "pena") {
    const pena = criar("img");
    pena.src = logo;
    pena.alt = "";
    const memoria = criar("div", "memoria");
    for (let i = 0; i < 40; i++) {
      const bloco = criar("span");
      bloco.style.animationDelay = `${(i % 10) * 0.13 + Math.floor(i / 10) * 0.07 - 6}s`;
      memoria.append(bloco);
    }
    cena.append(memoria, pena);
  } else {
    if (logo) {
      const img = criar("img");
      img.src = logo;
      img.alt = "";
      cena.append(img);
    }
    const barras = criar("div", "barras");
    for (let i = 0; i < 28; i++) {
      const barra = criar("span");
      barra.style.height = `${25 + Math.abs(Math.sin(i * 1.3) * 45 + Math.sin(i * 0.45) * 30)}%`;
      barra.style.animationDuration = `${0.7 + (i * 7 % 5) * 0.16}s`;
      barra.style.animationDelay = `${-(i * 3 % 7) * 0.21}s`;
      barras.append(barra);
    }
    cena.append(barras);
  }
  if (tela) {
    const img = criar("img", "tela");
    img.src = tela;
    img.alt = "";
    img.loading = "lazy";
    cena.append(img);
  }
  return cena;
}

// O cartão inclina para o lado do mouse. A área que ouve o mouse fica parada, para a borda não tremer.
function inclinar(area, cartao, graus) {
  area.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const caixa = area.getBoundingClientRect();
    const x = (e.clientX - caixa.left) / caixa.width;
    const y = (e.clientY - caixa.top) / caixa.height;
    cartao.style.setProperty("--mx", `${e.clientX - caixa.left - cartao.offsetLeft}px`);
    cartao.style.setProperty("--my", `${e.clientY - caixa.top - cartao.offsetTop}px`);
    cartao.style.setProperty("--ry", `${(x * 2 - 1) * graus}deg`);
    cartao.style.setProperty("--rx", `${(1 - y * 2) * graus}deg`);
  });
  area.addEventListener("pointerleave", () => {
    cartao.style.removeProperty("--rx");
    cartao.style.removeProperty("--ry");
  });
}

let aberto = ""; // só um projeto fica aberto por vez, para a página não ficar comprida
const recolhidas = new Set(); // categorias fechadas

function botaoDeAbrir(texto) {
  const b = criar("button", "abrir", texto);
  b.type = "button";
  b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  return b;
}

function pintarProjeto(li, abrir) {
  li.classList.toggle("fechado", !abrir);
  li.querySelector(".abrir").setAttribute("aria-expanded", String(abrir));
}

function alternarProjeto(li, abrir) {
  const antes = li.getBoundingClientRect().top;
  const outro = aberto && aberto !== li.id && $(aberto);
  if (outro) pintarProjeto(outro, false);
  pintarProjeto(li, abrir);
  aberto = abrir ? li.id : "";
  // Se o que fechou estava acima, mantém o projeto clicado no mesmo lugar da tela
  scrollBy({ top: li.getBoundingClientRect().top - antes, behavior: "instant" });
  acompanhar();
}

function montar(p, posicao) {
  const v = site.vitrine[p.name];
  const li = criar("li", v ? "projeto vitrine" : "projeto");
  li.style.setProperty("--cor", CORES[posicao % CORES.length]);

  const info = criar("div");
  const nome = criar("div", "nome");
  if (site.logos[p.name]) {
    const logo = criar("img");
    logo.src = site.logos[p.name];
    logo.alt = ""; // o nome do projeto já vem ao lado
    logo.width = logo.height = 56;
    nome.append(logo);
  } else {
    const inicial = criar("span", "inicial", p.name.charAt(0).toUpperCase());
    inicial.setAttribute("aria-hidden", "true");
    nome.append(inicial);
  }
  const titulo = criar("h4");
  const abrir = botaoDeAbrir(v?.titulo || p.name);
  titulo.append(abrir);
  nome.append(titulo);
  info.append(nome);
  info.append(criar("p", "descricao", maiuscula(v?.resumo || p.description || "Veja os detalhes na página do projeto.")));

  if (v) {
    const faz = criar("ul", "faz");
    faz.append(...v.faz.map((texto) => criar("li", "", texto)));
    info.append(faz);
  }

  const dados = criar("p", "dados");
  const linguagem = v?.feitoCom || p.language;
  if (linguagem) dados.append(criar("span", "linguagem", linguagem));
  if (v) dados.append(criar("span", "", v.requisito));
  if (p.instalador) {
    const mb = p.instalador.tamanho / 1048576;
    const tamanho = mb < 1 ? `${Math.ceil(mb * 1024)} KB` : `${Math.round(mb)} MB`;
    dados.append(criar("span", "", `Versão ${p.instalador.versao.replace(/^v/i, "")}, ${tamanho}`));
  }
  if (p.stargazers_count) {
    dados.append(criar("span", "", `${p.stargazers_count} ${p.stargazers_count === 1 ? "estrela" : "estrelas"}`));
  }
  if (p.pushed_at) {
    const data = new Date(p.pushed_at).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    dados.append(criar("span", "", `Atualizado em ${data}`));
  }
  info.append(dados);

  const acoes = criar("div", "acoes");
  const zip = p.exemplo ? "" : `${p.html_url}/archive/refs/heads/${encodeURI(p.default_branch)}.zip`;
  const baixar = p.instalador
    ? botao("Baixar para Windows", p.instalador.url, p.name)
    : botao("Baixar código", zip, p.name);
  if (p.reserva) {
    baixar.textContent = "Baixar para Windows";
    baixar.href = `${p.html_url}/releases/latest`;
  }
  const jogar = p.jogar || v?.jogar;
  acoes.append(jogar ? botao("Jogar agora", jogar, v?.titulo || p.name) : baixar);
  if (!p.jogar) acoes.append(botao("Ver código", p.html_url, p.name, true));
  if (/^https?:\/\//i.test(p.homepage || "")) acoes.append(botao("Abrir site", p.homepage, p.name, true));

  const cartao = criar("div", "cartao");
  inclinar(li, cartao, 3);

  const galho = criar("span", "galho");
  galho.setAttribute("aria-hidden", "true");
  const tronco = criar("span", "tronco"); // o fio que desce da categoria
  tronco.setAttribute("aria-hidden", "true");
  if (v) {
    if (v.video) acoes.append(linkDeVideo(v.video, "botao leve", "Assistir ao vídeo"));
    info.append(acoes);
    cartao.append(info, montarCena(v.cena, site.logos[p.name], v.foto, v.tela));
  } else {
    cartao.append(info, acoes);
  }
  li.append(tronco, galho, cartao);
  li.id = p.name; // permite mandar um link direto, como #LeveRAM
  pintarProjeto(li, aberto === p.name);
  abrir.addEventListener("click", (e) => {
    e.stopPropagation();
    alternarProjeto(li, li.classList.contains("fechado"));
  });
  // Fechado, a linha inteira serve de botão
  li.addEventListener("click", () => { if (li.classList.contains("fechado")) alternarProjeto(li, true); });
  return li;
}

const normalizar = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function categoriaDe(p) {
  const jogo = site.jogos.includes(p.name) || (p.topics || []).some((t) => /^(jogos?|games?)$/.test(t));
  return jogo ? "Jogos" : "Programas";
}

// Uma categoria com os projetos dela, ligados por um fio só
function montarGrupo(nome, i, doGrupo) {
  const grupo = criar("section", "grupo");
  grupo.style.setProperty("--cor-grupo", CORES[i % CORES.length]);
  const titulo = criar("h3", "", doGrupo.length ? "" : nome);
  titulo.id = `categoria-${i}`;
  grupo.setAttribute("aria-labelledby", titulo.id);
  const cabeca = criar("div", "rotulo");
  const raiz = criar("span", "galho raiz");
  raiz.setAttribute("aria-hidden", "true");
  cabeca.append(raiz, titulo);
  grupo.append(cabeca);
  if (doGrupo.length) {
    const lista = criar("ul", "lista");
    lista.append(...doGrupo.map((p) => montar(p, projetos.indexOf(p))));
    lista.id = `lista-${i}`;
    const abrir = botaoDeAbrir(nome);
    abrir.insertBefore(criar("span", "quantos", String(doGrupo.length)), abrir.lastChild);
    abrir.setAttribute("aria-controls", lista.id);
    const aplicar = () => {
      lista.hidden = recolhidas.has(nome);
      abrir.setAttribute("aria-expanded", String(!lista.hidden));
    };
    abrir.addEventListener("click", () => {
      if (!recolhidas.delete(nome)) recolhidas.add(nome);
      aplicar();
    });
    aplicar();
    titulo.append(abrir);
    grupo.append(lista);
  } else {
    const a = criar("a", "", "Acompanhe o canal");
    a.href = site.youtube;
    const aviso = criar("p", "vazio");
    aviso.append(`Ainda não tem ${nome.toLowerCase()} por aqui. `, a, " para ver os próximos lançamentos.");
    grupo.append(aviso);
  }
  return grupo;
}

function mostrar() {
  const termo = normalizar($("busca").value.trim());
  const achados = projetos.filter((p) =>
    normalizar([p.name, p.description, p.language, ...(p.topics || [])].filter(Boolean).join(" ")).includes(termo));
  document.querySelector(".busca").hidden = projetos.length < 5; // busca só ajuda em lista grande
  $("lista").replaceChildren(...site.categorias
    .map((nome, i) => [nome, i, achados.filter((p) => categoriaDe(p) === nome)])
    .filter(([, , doGrupo]) => doGrupo.length || (!termo && projetos.length)) // na busca, só as que têm resultado
    .map((g) => montarGrupo(...g)));
  if (!projetos.length) $("estado").textContent = "Ainda não há projetos públicos por aqui.";
  else if (!achados.length) $("estado").textContent = "Nenhum projeto encontrado. Tente outra palavra.";
  else $("estado").textContent = `${achados.length} ${achados.length === 1 ? "projeto" : "projetos"}`;
  $("estado").classList.toggle("so-leitor", achados.length > 0); // a categoria já mostra a quantidade
  acompanhar();
}

// Tudo começa fechado, para caber na tela. Um link como #LeveRAM já abre o projeto dele.
function abrirIniciais() {
  mostrar();
  irParaOLink();
}

function irParaOLink() {
  const nome = decodeURIComponent(location.hash.slice(1));
  const li = projetos.some((p) => p.name === nome) && $(nome);
  if (!li) return;
  if (li.closest("ul").hidden) li.closest(".grupo").querySelector("h3 .abrir").click();
  alternarProjeto(li, true);
  li.scrollIntoView();
}


// Acende o conector de cada projeto quando a rolagem chega nele.
function acompanhar() {
  document.querySelector(".topo").classList.toggle("rolou", scrollY > 24);
  for (const li of $("lista").querySelectorAll(".rotulo, .projeto")) {
    li.classList.toggle("aceso", li.getBoundingClientRect().top + 48 < innerHeight * 0.6);
  }
}

function montarVideos() {
  $("lista-videos").append(...site.videos.map(({ id, titulo }) => {
    const li = criar("li");
    const a = linkDeVideo(id, "video");
    const capa = criar("img");
    capa.src = `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
    capa.alt = "";
    capa.loading = "lazy";
    const quadro = criar("span", "quadro");
    quadro.append(capa);
    inclinar(a, quadro, 9);
    a.append(quadro, criar("span", "", titulo));
    li.append(a);
    return li;
  }));
}

async function pedir(caminho) {
  const r = await fetch(`https://api.github.com${caminho}`);
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status}`);
  return r.json();
}

// Procura um instalador .exe na última versão publicada do projeto.
async function buscarInstalador(repo) {
  try {
    const versao = await pedir(`/repos/${repo.full_name}/releases/latest`);
    const exes = versao.assets.filter((a) => /\.exe$/i.test(a.name));
    const exe = exes.find((a) => /setup|instal/i.test(a.name)) || exes[0];
    return exe && { url: exe.browser_download_url, tamanho: exe.size, versao: versao.tag_name };
  } catch {
    return undefined; // sem versão publicada: o botão baixa o código
  }
}

// O GitHub limita consultas por visitante, então guardamos a resposta por uma hora.
async function buscarNoGitHub() {
  const chave = `projetos-v3:${site.github}`;
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(chave)); } catch {}
  if (salvo && Date.now() - salvo.quando < UMA_HORA) return salvo;
  try {
    const usuario = `/users/${encodeURIComponent(site.github)}`;
    const perfil = await pedir(usuario);
    const repos = [];
    for (let pagina = 1; ; pagina++) {
      const parte = await pedir(`${usuario}/repos?per_page=100&sort=pushed&page=${pagina}`);
      repos.push(...parte);
      if (parte.length < 100) break;
    }
    // Só os 20 primeiros, para não passar do limite de consultas do GitHub
    await Promise.all(organizar(repos).slice(0, 20).map(async (repo) => {
      repo.instalador = await buscarInstalador(repo);
    }));
    const novo = { quando: Date.now(), avatar: perfil.avatar_url, repos };
    try { localStorage.setItem(chave, JSON.stringify(novo)); } catch {}
    return novo;
  } catch (erro) {
    if (salvo) return salvo;
    throw erro;
  }
}

function organizar(repos) {
  const posicao = (p) => {
    const i = site.destaques.indexOf(p.name);
    return i < 0 ? Infinity : i;
  };
  return repos
    .filter((p) => !p.fork && !p.archived && !site.esconder.includes(p.name))
    .sort((a, b) => (posicao(a) === posicao(b) ? 0 : posicao(a) - posicao(b)));
}

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Navegadores dentro de aplicativos costumam bloquear o jeito acima
    const campo = criar("textarea", "so-leitor");
    campo.value = texto;
    campo.readOnly = true;
    document.body.append(campo);
    const foco = document.activeElement;
    campo.select();
    const deu = document.execCommand("copy");
    campo.remove();
    foco?.focus({ preventScroll: true });
    return deu;
  }
}

function montarCompartilhar() {
  const { link, mensagem } = site.compartilhar;
  $("no-whatsapp").href = `https://wa.me/?text=${encodeURIComponent(`${mensagem}\n${link}`)}`;
  $("no-facebook").href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
  let espera = 0;
  $("copiar").addEventListener("click", async () => {
    const copiou = await copiar(link);
    const aviso = copiou ? "Link copiado!" : "Não copiou";
    $("copiar").textContent = aviso;
    $("copiado").textContent = aviso;
    clearTimeout(espera);
    espera = setTimeout(() => { $("copiar").textContent = "Copiar link"; $("copiado").textContent = ""; }, 4000);
  });
}

// O pedido se escreve e vira programa quando a pessoa chega nele, uma vez só
function ligarOficina() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const oficina = $("oficina");
  const pedido = oficina.querySelector(".pedido");
  const texto = pedido.textContent;
  pedido.replaceChildren(criar("span", "so-leitor", texto), ...texto.split(" ").flatMap((palavra, i) => {
    const s = criar("span", "", palavra);
    s.setAttribute("aria-hidden", "true");
    s.style.setProperty("--i", i);
    return [s, " "];
  }));
  oficina.classList.add("espera");
  new IntersectionObserver(([e], olho) => {
    if (!e.isIntersecting) return;
    oficina.classList.replace("espera", "ligada");
    olho.disconnect();
  }, { threshold: 0.35 }).observe(oficina);
}

async function iniciar() {
  document.title = `${site.nome} | Projetos de código aberto`;
  document.querySelectorAll("[data-nome]").forEach((el) => { el.textContent = site.nome; });
  const links = { youtube: site.youtube, inscrever: site.youtube && `${site.youtube}?sub_confirmation=1`, github: site.github && `https://github.com/${site.github}` };
  document.querySelectorAll("[data-link]").forEach((a) => {
    const url = links[a.dataset.link];
    if (url) a.href = url;
    else a.hidden = Boolean(site.github);
  });
  $("busca").addEventListener("input", mostrar);
  montarVideos();
  montarCompartilhar();
  ligarOficina();
  $("fechar").addEventListener("click", () => $("cinema").close());
  $("cinema").addEventListener("close", () => $("tela").replaceChildren());
  let pedido = 0;
  const aoRolar = () => {
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(acompanhar);
  };
  addEventListener("scroll", aoRolar, { passive: true });
  addEventListener("resize", aoRolar);
  addEventListener("hashchange", irParaOLink);

  if (!site.github) {
    $("previa").hidden = false;
    projetos = EXEMPLOS;
    return abrirIniciais();
  }
  try {
    const { avatar, repos } = await buscarNoGitHub();
    $("avatar").src = avatar;
    $("avatar").hidden = false;
    projetos = [...organizar(repos), ...site.locais];
    abrirIniciais();
  } catch {
    // Sem resposta do GitHub: mostra as vitrines, que já estão no config.js
    projetos = Object.keys(site.vitrine).filter((name) => !site.locais.some((p) => p.name === name)).map((name) => ({
      name, html_url: `${links.github}/${name}`, default_branch: "main", reserva: true,
    })).concat(site.locais);
    abrirIniciais();
    const a = criar("a", "", "Veja todos no GitHub.");
    a.href = links.github;
    $("estado").replaceChildren("Não deu para carregar a lista completa agora. ", a);
  }
}

iniciar();
