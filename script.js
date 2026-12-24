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

function montarCena(tipo, logo) {
  const cena = criar("div", `cena ${tipo}`);
  cena.setAttribute("aria-hidden", "true");
  if (tipo === "ceu") {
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
  return cena;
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
  }
  nome.append(criar("h3", "", v?.titulo || p.name));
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
  acoes.append(baixar, botao("Ver código", p.html_url, p.name, true));
  if (/^https?:\/\//i.test(p.homepage || "")) acoes.append(botao("Abrir site", p.homepage, p.name, true));

  li.addEventListener("pointermove", (e) => {
    const caixa = li.getBoundingClientRect();
    li.style.setProperty("--mx", `${e.clientX - caixa.left - 66}px`);
    li.style.setProperty("--my", `${e.clientY - caixa.top - 6}px`);
  });

  const galho = criar("span", "galho");
  galho.setAttribute("aria-hidden", "true");
  if (v) {
    if (v.video) acoes.append(linkDeVideo(v.video, "botao leve", "Assistir ao vídeo"));
    info.append(acoes);
    li.append(galho, info, montarCena(v.cena, site.logos[p.name]));
  } else {
    li.append(galho, info, acoes);
  }
  return li;
}

const normalizar = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function mostrar() {
  const termo = normalizar($("busca").value.trim());
  const achados = projetos.filter((p) =>
    normalizar([p.name, p.description, p.language, ...(p.topics || [])].filter(Boolean).join(" ")).includes(termo));
  document.querySelector(".busca").hidden = projetos.length < 5; // busca só ajuda em lista grande
  $("lista").replaceChildren(...achados.map(montar));
  if (!projetos.length) $("estado").textContent = "Ainda não há projetos públicos por aqui.";
  else if (!achados.length) $("estado").textContent = "Nenhum projeto encontrado. Tente outra palavra.";
  else $("estado").textContent = `${achados.length} ${achados.length === 1 ? "projeto" : "projetos"}`;
  acompanhar();
}

// Acende o conector de cada projeto quando a rolagem chega nele.
function acompanhar() {
  for (const li of $("lista").children) {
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
    a.append(capa, criar("span", "", titulo));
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
  $("fechar").addEventListener("click", () => $("cinema").close());
  $("cinema").addEventListener("close", () => $("tela").replaceChildren());
  let pedido = 0;
  const aoRolar = () => {
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(acompanhar);
  };
  addEventListener("scroll", aoRolar, { passive: true });
  addEventListener("resize", aoRolar);

  if (!site.github) {
    $("previa").hidden = false;
    projetos = EXEMPLOS;
    return mostrar();
  }
  try {
    const { avatar, repos } = await buscarNoGitHub();
    $("avatar").src = avatar;
    $("avatar").hidden = false;
    projetos = organizar(repos);
    mostrar();
  } catch {
    // Sem resposta do GitHub: mostra as vitrines, que já estão no config.js
    projetos = Object.keys(site.vitrine).map((name) => ({
      name, html_url: `${links.github}/${name}`, default_branch: "main", reserva: true,
    }));
    mostrar();
    const a = criar("a", "", "Veja todos no GitHub.");
    a.href = links.github;
    $("estado").replaceChildren("Não deu para carregar a lista completa agora. ", a);
  }
}

iniciar();
