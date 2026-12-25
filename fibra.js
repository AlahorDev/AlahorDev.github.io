// Fibra ótica: um cabo só atravessa a página inteira, entra no núcleo de IA e se abre em leque no topo.
// O cabo parado é desenhado uma vez; as luzes e o leque são animados por cima.
(() => {
  const parada = document.getElementById("cabo");
  const viva = document.getElementById("fibra");
  const palco = document.getElementById("palco");
  const area = document.getElementById("inicio");
  // Desenho por software: sem os riscos que a placa de vídeo deixa nas curvas longas
  const cp = parada.getContext("2d", { willReadFrequently: true });
  const ctx = viva.getContext("2d");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  const AZUL = [116, 205, 244];
  const LARANJA = [255, 146, 72];
  const LEQUE = 44; // pontos de cada fio no leque
  const FOLGA = 260; // quanto a tela animada passa da janela, para cima e para baixo
  const cor = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const sorte = Math.random;

  // Sorteado uma vez só, para o desenho não mudar quando a página muda de tamanho
  const SORTEIO = Array.from({ length: 120 }, () => ({
    cor: sorte() < 0.3 ? LARANJA : AZUL,
    alfa: 0.13 + sorte() * 0.17,
    queda: sorte(),
    desvio: sorte() - 0.5,
    tamanho: 0.5 + 0.55 * Math.sqrt(sorte()),
    fase: sorte() * 6.28,
    ritmo: 230 + sorte() * 120,
    luzes: Array.from({ length: 12 }, sorte),
  }));

  function criarBrilho(c) {
    const b = document.createElement("canvas");
    b.width = b.height = 64;
    const g = b.getContext("2d");
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.12, cor(c, 0.9));
    r.addColorStop(0.4, cor(c, 0.22));
    r.addColorStop(1, cor(c, 0));
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    return b;
  }
  const brilhos = new Map([[AZUL, criarBrilho(AZUL)], [LARANJA, criarBrilho(LARANJA)]]);

  let largura = 0;
  let pagina = 0;
  let janela = 0; // altura da tela animada
  let deslocamento = 0; // onde ela está na página
  let escala = 1;
  let rota = []; // pontos do meio do cabo: x, y, normal, meia largura e distância
  let comprimento = 0;
  let fios = [];
  let poeira = [];
  let fimDoLeque = 0;
  let saidas = []; // de onde sai a luz neon de cada projeto
  let tintas = new Map();
  let antes = 0;
  let rodando = false;
  // Núcleo: uma rede de neurônios em 3D, onde a fibra entra e de onde o leque sai
  const nucleo = { x: 0, y: 0, raio: 0, giro: 0, inclina: 0 };
  const NEURONIOS = Array.from({ length: 150 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 150;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const fundo = i % 5 ? 1 : 0.62; // alguns ficam por dentro
    return { x: Math.cos(a) * r * fundo, y: y * fundo, z: Math.sin(a) * r * fundo, cor: i % 4 === 1 ? LARANJA : AZUL, aceso: 0, sx: 0, sy: 0, p: 0, vizinhos: [] };
  });
  const LIGACOES = [];
  NEURONIOS.forEach((a, i) => {
    NEURONIOS.map((b, j) => [Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), j])
      .sort((m, n) => m[0] - n[0]).slice(1, 5).forEach(([, j]) => {
        if (a.vizinhos.includes(j)) return;
        a.vizinhos.push(j);
        NEURONIOS[j].vizinhos.push(i);
        LIGACOES.push([a, NEURONIOS[j]]);
      });
  });
  // Pensamentos: luzes que pulam de um neurônio para o vizinho
  const PENSAMENTOS = Array.from({ length: 26 }, (_, i) => ({ de: i * 5, para: NEURONIOS[i * 5].vizinhos[0], t: sorte() }));
  const mouse = { x: 0, y: 0, forca: 0, alvo: 0 };

  function curva(a, b, c, d, t) {
    const s = 1 - t;
    return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d;
  }

  // Caminho do rodapé até o pé do leque, com cantos redondos
  function tracarRota(cantos, raio, pivo) {
    const pts = [[...cantos[0]]];
    for (let i = 1; i < cantos.length - 1; i++) {
      const [ax, ay] = cantos[i - 1];
      const [bx, by] = cantos[i];
      const [cx, cy] = cantos[i + 1];
      const e = [Math.sign(ax - bx), Math.sign(ay - by)];
      const s = [Math.sign(cx - bx), Math.sign(cy - by)];
      const de = [bx + e[0] * raio, by + e[1] * raio];
      const ate = [bx + s[0] * raio, by + s[1] * raio];
      const k = 0.4477;
      for (let j = 0; j <= 14; j++) {
        const t = j / 14;
        pts.push([
          curva(de[0], bx + e[0] * raio * k, bx + s[0] * raio * k, ate[0], t),
          curva(de[1], by + e[1] * raio * k, by + s[1] * raio * k, ate[1], t),
        ]);
      }
    }
    const [ix, iy] = pts[pts.length - 1];
    for (let j = 1; j <= 60; j++) {
      const t = j / 60;
      pts.push([curva(ix, ix + (pivo.x - ix) * 0.55, pivo.x, pivo.x, t), curva(iy, iy, iy, pivo.y, t), t]);
    }
    return pts;
  }

  function montar() {
    const margem = parseFloat(getComputedStyle(area).paddingLeft);
    const rolagem = scrollY;
    const topoDe = (el) => el.getBoundingClientRect().top + rolagem;
    largura = document.documentElement.clientWidth;
    pagina = Math.round(document.body.getBoundingClientRect().height);

    const caixa = palco.getBoundingClientRect();
    const altura = caixa.height;
    const topo = caixa.top + rolagem;
    const pequeno = largura < 820;
    const pivo = {
      x: caixa.left + caixa.width * (pequeno ? 0.52 : 0.735),
      y: topo + altura * (pequeno ? 0.8 : 0.76),
    };
    const base = topo + altura * 0.95;
    nucleo.raio = Math.min(altura * 0.215, largura * (pequeno ? 0.27 : 0.15));
    nucleo.x = pivo.x;
    nucleo.y = pivo.y - nucleo.raio * 0.8;
    const meia = Math.min(8, margem * 0.23);
    const raioCanto = pequeno ? 24 : 46;
    const esq = margem / 2;
    const dir = largura - margem / 2;
    const yInstalar = topoDe(document.querySelector(".instalar"));
    const yVideos = topoDe(document.querySelector(".videos"));
    const yFim = topoDe(document.querySelector("footer"));

    const pts = tracarRota([
      [largura + 40, yFim], [esq, yFim], [esq, yVideos], [dir, yVideos],
      [dir, yInstalar], [esq, yInstalar], [esq, base], [pivo.x, base],
    ], raioCanto, pivo);

    comprimento = 0;
    rota = pts.map(([x, y, t = 0], i) => {
      const a = pts[Math.max(i - 1, 0)];
      const b = pts[Math.min(i + 1, pts.length - 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (i) comprimento += Math.hypot(x - a[0], y - a[1]);
      let nx = -(b[1] - a[1]) / d;
      let ny = (b[0] - a[0]) / d;
      if (i === pts.length - 1) { nx = 1; ny = 0; }
      return { x, y, nx, ny, m: meia + (13 - meia) * t * t * (3 - 2 * t), s: comprimento };
    });

    const total = pequeno ? 60 : 120;
    // A copa vai de uma beirada à outra; do lado do título, passa por cima dele
    const texto = document.querySelector(".texto").getBoundingClientRect();
    const teto = pequeno ? topo + 14 : 22;
    const tetoDoTitulo = pequeno ? Infinity : texto.top + rolagem - 34;
    const fimDoTitulo = texto.right + 40;
    const porFio = Math.min(12, Math.max(1, Math.round(comprimento / (total * 45))));
    fios = SORTEIO.slice(0, total).map((q, i) => {
      const t = (i / (total - 1)) * 2 - 1;
      const angulo = ((-90 + t * 78 + q.desvio * 8) * Math.PI) / 180;
      const ladoX = t < 0 ? pivo.x - largura * 0.02 : largura * 0.985 - pivo.x;
      const fx = pivo.x + Math.cos(angulo) * ladoX * q.tamanho * 0.97;
      let fy = pivo.y + Math.sin(angulo) * (pivo.y - teto) * q.tamanho * 0.95;
      fy = Math.min(fy, pivo.y - altura * 0.24);
      if (fx < fimDoTitulo && fy > tetoDoTitulo) fy = teto + (tetoDoTitulo - teto) * (0.25 + 0.75 * q.queda);
      fy = Math.max(fy, teto);
      const subida = pivo.y - Math.max(pivo.y - Math.max((pivo.y - fy) * 0.8, altura * 0.5), teto);
      const arco = Math.max(fy - altura * 0.09, teto - 10);
      const x0 = pivo.x + t * 13;
      const leque = Array.from({ length: LEQUE + 1 }, (_, k) => {
        // Pontos desencontrados entre os fios, para as junções não formarem riscos
        const v = k === 0 || k === LEQUE ? k / LEQUE : (k + q.desvio * 0.95) / LEQUE;
        return [
          curva(x0, x0, fx + (pivo.x - fx) * 0.42, fx, v),
          curva(pivo.y, pivo.y - subida, arco, fy, v),
          Math.max(0, (v - 0.2) / 0.8) ** 2, // o pé do fio não se mexe
        ];
      });
      const trecho = leque.reduce((soma, p, k) => (k ? soma + Math.hypot(p[0] - leque[k - 1][0], p[1] - leque[k - 1][1]) : 0), 0);
      const anterior = fios[i];
      return {
        ...q, t, leque, trecho,
        vivos: leque.map((p) => [p[0], p[1]]),
        aceso: 0,
        pulsos: q.luzes.slice(0, porFio).map((l, n) => anterior?.pulsos[n] !== undefined
          ? anterior.pulsos[n] % (comprimento + trecho)
          : ((n + l) / porFio) * (comprimento + trecho)),
      };
    });

    // Cabo parado e leque vivo se misturam aos poucos nesta faixa, sem emenda
    const faixa = [pivo.y, pivo.y - altura * 0.07];
    fimDoLeque = base + 40;

    const nitidez = Math.min(devicePixelRatio || 1, 2, Math.sqrt(12e6 / (largura * pagina)));
    parada.width = Math.round(largura * nitidez);
    parada.height = Math.round(pagina * nitidez);
    parada.style.height = `${pagina}px`;
    cp.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    cp.globalCompositeOperation = "lighter";
    cp.lineWidth = 0.9;
    cp.lineJoin = "round";
    tintas = new Map([AZUL, LARANJA].map((c) => {
      // Some no leque e escurece no resto da página, para as luzes aparecerem
      const some = cp.createLinearGradient(0, faixa[1], 0, base);
      some.addColorStop(0, cor(c, 0));
      some.addColorStop((faixa[0] - faixa[1]) / (base - faixa[1]), cor(c, 1));
      some.addColorStop(1, cor(c, 0.26));
      const surge = ctx.createLinearGradient(0, faixa[0], 0, faixa[1]);
      surge.addColorStop(0, cor(c, 0));
      surge.addColorStop(1, cor(c, 1));
      return [c, { some, surge }];
    }));
    for (const f of fios) {
      cp.beginPath();
      for (const p of rota) cp.lineTo(p.x + p.nx * p.m * f.t, p.y + p.ny * p.m * f.t);
      for (let k = 1; k <= LEQUE / 2; k++) cp.lineTo(f.leque[k][0], f.leque[k][1]);
      cp.globalAlpha = f.alfa;
      cp.strokeStyle = tintas.get(f.cor).some;
      cp.stroke();
    }

    // Caminho da luz: do projeto até a categoria, e da categoria até entrar no cabo.
    // Segue o desenho do CSS. Categoria vazia solta a própria luz.
    const curvaDe = (g) => {
      const r = g.getBoundingClientRect();
      const raio = parseFloat(getComputedStyle(g, "::before").borderBottomLeftRadius);
      const x = r.left + 0.75;
      const y = r.bottom + rolagem - 0.75;
      const pts = [[r.right - 1, y], [x + raio, y]];
      for (let j = 1; j <= 10; j++) {
        const a = (j / 10) * (Math.PI / 2);
        pts.push([x + raio - Math.sin(a) * raio, y - raio + Math.cos(a) * raio]);
      }
      return { pts, x, y, topo: r.top + rolagem };
    };
    const origens = [...document.querySelectorAll(".grupo")].flatMap((grupo) => {
      const itens = [...grupo.querySelectorAll(".projeto")].filter((li) => li.getClientRects().length); // só os que estão à mostra
      return (itens.length ? itens : [grupo.querySelector(".rotulo")]).map((el) => ({ el, raiz: grupo.querySelector(".raiz") }));
    });
    saidas = origens.map(({ el, raiz }) => {
      const daRaiz = curvaDe(raiz);
      const alto = daRaiz.topo - 46; // o fio acompanha o cabo e some aos poucos
      const galho = el.querySelector(".galho");
      const cantos = galho === raiz ? [] : curvaDe(galho).pts;
      const iRaiz = cantos.length;
      cantos.push(...daRaiz.pts, [daRaiz.x, alto]);
      // Trechos longos viram pedaços curtos, para acender só perto da luz
      const fio = [{ x: cantos[0][0], y: cantos[0][1], s: 0 }];
      let soma = 0;
      let sRaiz = 0;
      for (let i = 1; i < cantos.length; i++) {
        const [ax, ay] = cantos[i - 1];
        const [bx, by] = cantos[i];
        const tam = Math.hypot(bx - ax, by - ay);
        const n = Math.max(1, Math.ceil(tam / 14));
        for (let k = 1; k <= n; k++) fio.push({ x: ax + ((bx - ax) * k) / n, y: ay + ((by - ay) * k) / n, s: soma + (tam * k) / n });
        soma += tam;
        if (i === iRaiz) sRaiz = soma;
      }
      // Ponto do cabo, na beirada esquerda, na altura em que o fio encosta
      let entrada = 0;
      for (let i = 1; i < rota.length; i++) {
        const a = rota[i - 1];
        const b = rota[i];
        if (Math.abs(a.x - esq) < 1 && Math.abs(b.x - esq) < 1 && a.y >= alto && b.y <= alto) {
          entrada = a.s + (a.y - alto);
          break;
        }
      }
      const c = getComputedStyle(galho).getPropertyValue("--cor").trim() === "#74cdf4" ? AZUL : LARANJA;
      return { fio, soma, sRaiz, alto, entrada, cor: c, total: soma + comprimento - entrada };
    }).filter((p) => p.entrada > 0);

    if (!poeira.length) {
      poeira = Array.from({ length: pequeno ? 22 : 60 }, () => ({
        x: sorte(), y: sorte(),
        vx: (sorte() - 0.5) * 5, vy: -3 - sorte() * 7,
        tamanho: 3 + sorte() * 7, cor: sorte() < 0.3 ? LARANJA : AZUL, fase: sorte() * 6.28,
      }));
    }
    poeira.topo = topo;
    poeira.altura = altura;

    janela = Math.min(innerHeight + FOLGA * 2, pagina);
    escala = Math.min(devicePixelRatio || 1, 2, Math.sqrt(7e6 / (largura * janela)));
    viva.width = Math.round(largura * escala);
    viva.height = Math.round(janela * escala);
    viva.style.height = `${janela}px`;
    posicionar(true);
  }

  // A tela animada anda com a página e só muda de lugar quando a janela chega perto da borda
  function posicionar(forcar) {
    const ideal = semMovimento.matches ? 0 : Math.max(0, Math.min(scrollY - FOLGA, pagina - janela));
    if (!forcar && Math.abs(ideal - deslocamento) < FOLGA * 0.6) return;
    deslocamento = ideal;
    viva.style.transform = `translateY(${ideal}px)`;
  }

  function brilho(c, x, y, tamanho, alfa) {
    ctx.globalAlpha = Math.max(0, Math.min(alfa, 1));
    ctx.drawImage(brilhos.get(c), x - tamanho / 2, y - tamanho / 2, tamanho, tamanho);
  }

  function pontoDoCabo(s, t) {
    let a = 0;
    let b = rota.length - 1;
    while (b - a > 1) {
      const meio = (a + b) >> 1;
      if (rota[meio].s <= s) a = meio;
      else b = meio;
    }
    const p = rota[a];
    const q = rota[b];
    const r = (s - p.s) / (q.s - p.s || 1);
    const lado = (k) => [p[k] + p[`n${k}`] * p.m * t, q[k] + q[`n${k}`] * q.m * t];
    const [x1, x2] = lado("x");
    const [y1, y2] = lado("y");
    return [x1 + (x2 - x1) * r, y1 + (y2 - y1) * r];
  }

  function pontoDaSaida(p, d) {
    if (d >= p.soma) return pontoDoCabo(p.entrada + d - p.soma, 0);
    let i = 1;
    while (p.fio[i].s < d) i++;
    const a = p.fio[i - 1];
    const b = p.fio[i];
    const r = (d - a.s) / (b.s - a.s || 1);
    return [a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r];
  }

  // Luz neon: pisca no conector, corre pelo fio, entra no cabo e diminui enquanto sobe
  function desenharSaidas(tempo, cima, baixo) {
    const INTERVALO = 2.3; // várias luzes sobem ao mesmo tempo, como gente baixando
    const CARGA = 0.9;
    saidas.forEach((p, i) => {
      const relogio = tempo + i * 1.4;
      for (let idade = relogio % INTERVALO; ; idade += INTERVALO) {
        const pisca = 0.62 + 0.38 * Math.cos(idade * 15); // menos de 3 piscadas por segundo
        if (idade < CARGA) {
          const { x, y } = p.fio[0];
          if (y > cima && y < baixo) {
            const carga = idade / CARGA;
            brilho(p.cor, x, y, 40 + 60 * carga, carga * pisca);
          }
          continue;
        }
        const t = idade - CARGA;
        const d = t < 0.8 ? 150 * t : 120 + 340 * (t - 0.8); // sai devagar e acelera na fibra
        if (d >= p.total) break;
        const falta = 1 - d / p.total;
        const tamanho = 14 + 40 * falta ** 1.6;
        const forca = Math.min(1, falta * 6) * (0.45 + 0.55 * pisca);

        // O fio acende em volta da luz e apaga aos poucos depois que ela passa
        if (d - p.soma < 200) {
          ctx.lineCap = "butt";
          ctx.strokeStyle = cor(p.cor, 1);
          for (let k = 1; k < p.fio.length; k++) {
            const a = p.fio[k - 1];
            const b = p.fio[k];
            if (b.s <= 10 || a.y < cima || b.y > baixo) continue; // começa na borda da bolinha
            const longe = d - b.s;
            const aceso = Math.min(1, (b.y - p.alto) / 58) * (longe < 0 ? 1 + longe / 70 : 1 - longe / 200);
            if (aceso <= 0) continue;
            ctx.beginPath();
            ctx.moveTo(a.s < 10 ? p.fio[0].x - 10 : a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.globalAlpha = 0.22 * aceso;
            ctx.lineWidth = 7;
            ctx.stroke();
            ctx.globalAlpha = 0.9 * aceso;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }

        // A bolinha da categoria pisca quando a luz chega nela
        if (p.sRaiz) {
          const perto = 1 - Math.abs(d - p.sRaiz) / 90;
          const { x, y } = p.fio.find((q) => q.s >= p.sRaiz - 0.01);
          if (perto > 0 && y > cima && y < baixo) brilho(p.cor, x, y, 90, perto);
        }

        for (let j = 13; j >= 0; j--) {
          const atras = d - j * (3 + 4 * falta);
          if (atras < 0) continue;
          const [x, y] = pontoDaSaida(p, atras);
          if (y < cima - 30 || y > baixo + 30) continue;
          const cauda = 1 - j / 14;
          brilho(p.cor, x, y, tamanho * (0.35 + 0.65 * cauda), j ? forca * 0.4 * cauda : forca);
        }
      }
    });
  }

  function desenharNucleo(tempo, passo) {
    const { x, y } = nucleo;
    const parado = semMovimento.matches;
    const nascer = parado ? 1 : 1 - (1 - Math.min(1, tempo / 1.8)) ** 3;
    const raio = nucleo.raio * nascer * (1 + 0.015 * Math.sin(tempo * 1.6));
    if (raio < 1) return;
    const puxa = (v) => Math.max(-1, Math.min(1, v)) * mouse.forca;
    nucleo.giro += passo * 0.28;
    nucleo.inclina += (puxa((mouse.y - y) / 500) * 0.5 - nucleo.inclina) * Math.min(1, passo * 4);
    const giro = nucleo.giro + puxa((mouse.x - x) / 700) * 0.7;
    const [cg, sg] = [Math.cos(giro), Math.sin(giro)];
    const [ci, si] = [Math.cos(0.32 + nucleo.inclina), Math.sin(0.32 + nucleo.inclina)];
    const projetar = (px, py, pz) => {
      const x1 = px * cg + pz * sg;
      const z1 = pz * cg - px * sg;
      const y2 = py * ci - z1 * si;
      const z2 = z1 * ci + py * si;
      const p = 3.2 / (3.2 - z2);
      return [x + x1 * p * raio, y + y2 * p * raio, (z2 + 1.2) / 2.4];
    };

    // Apaga a fibra que passa por trás, para o leque nascer na superfície
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    const vazio = ctx.createRadialGradient(x, y, raio * 0.3, x, y, raio * 1.08);
    vazio.addColorStop(0, "rgba(0,0,0,0.92)");
    vazio.addColorStop(0.75, "rgba(0,0,0,0.75)");
    vazio.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = vazio;
    ctx.fillRect(x - raio * 1.1, y - raio * 1.1, raio * 2.2, raio * 2.2);
    ctx.globalCompositeOperation = "lighter";

    const aura = ctx.createRadialGradient(x, y, 0, x, y, raio * 2);
    aura.addColorStop(0, cor(AZUL, 0.34));
    aura.addColorStop(0.3, cor(AZUL, 0.13));
    aura.addColorStop(0.5, cor(AZUL, 0.1));
    aura.addColorStop(1, cor(AZUL, 0));
    ctx.fillStyle = aura;
    ctx.fillRect(x - raio * 2, y - raio * 2, raio * 4, raio * 4);
    const batida = 0.75 + 0.25 * Math.sin(tempo * 2.2);
    brilho(LARANJA, x, y, raio * 1.5, 0.5 * batida);
    brilho(AZUL, x, y, raio * 0.8, 0.85 * batida);

    for (const n of NEURONIOS) {
      [n.sx, n.sy, n.p] = projetar(n.x, n.y, n.z);
      n.aceso *= Math.exp(-passo * 2.4);
    }
    // Ligações em faixas de profundidade: as da frente brilham mais
    for (let faixa = 0; faixa < 5; faixa++) {
      ctx.beginPath();
      for (const [a, b] of LIGACOES) {
        if (Math.min(4, Math.floor(((a.p + b.p) / 2) * 5)) !== faixa) continue;
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
      }
      ctx.globalAlpha = 0.1 + faixa * 0.11;
      ctx.lineWidth = 0.6 + faixa * 0.14;
      ctx.strokeStyle = cor(AZUL, 1);
      ctx.stroke();
    }
    for (const n of NEURONIOS) brilho(n.cor, n.sx, n.sy, (5 + 10 * n.p + 22 * n.aceso) * (raio / 170 + 0.35), 0.25 + 0.6 * n.p + n.aceso);

    for (const s of PENSAMENTOS) {
      s.t += passo * 2.1;
      if (s.t >= 1) {
        const n = NEURONIOS[s.para];
        n.aceso = 1;
        s.de = s.para;
        s.para = n.vizinhos[Math.floor(sorte() * n.vizinhos.length)];
        s.t = 0;
      }
      const a = NEURONIOS[s.de];
      const b = NEURONIOS[s.para];
      const px = a.sx + (b.sx - a.sx) * s.t;
      const py = a.sy + (b.sy - a.sy) * s.t;
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(px, py);
      ctx.globalAlpha = 0.3 + 0.6 * a.p;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = cor(a.cor, 1);
      ctx.stroke();
      brilho(a.cor, px, py, 14, 0.4 + 0.6 * a.p);
    }

    // Dois anéis em órbita, cada um com uma luz correndo
    [[AZUL, 1.3, 0.42, 0.5], [LARANJA, 1.42, -0.5, -0.36]].forEach(([c, tam, torto, ritmo], i) => {
      const ponto = (a) => {
        const ax = Math.cos(a) * raio * tam;
        const ay = Math.sin(a) * raio * tam * (0.24 + nucleo.inclina * 0.2);
        return [x + ax * Math.cos(torto) - ay * Math.sin(torto), y + ax * Math.sin(torto) + ay * Math.cos(torto), Math.sin(a)];
      };
      const luz = tempo * ritmo * 2 + i * 2;
      ctx.strokeStyle = cor(c, 1);
      ctx.lineWidth = 1.3;
      for (let k = 0; k < 72; k++) {
        const a = (k / 72) * Math.PI * 2;
        const [x1, y1, frente] = ponto(a);
        const [x2, y2] = ponto(a + Math.PI / 36);
        const atras = (((luz - a) * Math.sign(ritmo)) % 6.283 + 6.283) % 6.283;
        ctx.globalAlpha = (0.16 + 0.75 * Math.max(0, 1 - atras / 1.6)) * (frente < 0 ? 0.35 : 1);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      const [lx, ly, frente] = ponto(luz);
      brilho(c, lx, ly, 26, frente < 0 ? 0.4 : 1);
    });
  }

  function desenhar(tempo, passo) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, viva.width, viva.height);
    ctx.setTransform(escala, 0, 0, escala, 0, -deslocamento * escala);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineJoin = "round";
    mouse.forca += (mouse.alvo - mouse.forca) * Math.min(passo * 5, 1);
    const cima = deslocamento - 20;
    const baixo = deslocamento + janela + 20;
    const lequeVisivel = cima < fimDoLeque;

    if (lequeVisivel) {
      for (const g of poeira) {
        g.x += (g.vx * passo) / largura;
        g.y += (g.vy * passo) / poeira.altura;
        if (g.y < 0) g.y = 1;
        brilho(g.cor, g.x * largura, poeira.topo + g.y * poeira.altura, g.tamanho, 0.28 + 0.25 * Math.sin(tempo * 1.2 + g.fase));
      }
    }

    const alcance = 190;
    for (const f of fios) {
      const v = f.vivos;
      let perto = 0;
      if (lequeVisivel) {
        for (let k = 0; k <= LEQUE; k++) {
          const [x, y, solto] = f.leque[k];
          let nx = x + Math.sin(tempo * 0.7 + f.fase + solto * 1.5) * 11 * solto;
          let ny = y + Math.cos(tempo * 0.55 + f.fase) * 6 * solto;
          if (mouse.forca > 0.01) {
            const dx = nx - mouse.x;
            const dy = ny - mouse.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < alcance) {
              const q = (1 - d / alcance) ** 2 * mouse.forca;
              perto = Math.max(perto, q);
              nx += (dx / d) * q * 34 * solto;
              ny += (dy / d) * q * 34 * solto;
            }
          }
          v[k][0] = nx;
          v[k][1] = ny;
        }
        ctx.beginPath();
        for (const p of v) ctx.lineTo(p[0], p[1]);
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = Math.min(1, f.alfa + perto * 0.6);
        ctx.strokeStyle = tintas.get(f.cor).surge;
        ctx.stroke();
      }

      for (let n = 0; n < f.pulsos.length && !semMovimento.matches; n++) {
        const s = (f.pulsos[n] += f.ritmo * passo);
        if (s < comprimento) {
          const [x, y] = pontoDoCabo(s, f.t);
          if (y > cima && y < baixo) brilho(f.cor, x, y, 17, 1);
          continue;
        }
        const u = (s - comprimento) / f.trecho;
        if (u >= 1) {
          f.pulsos[n] = 0;
          f.aceso = 1;
          continue;
        }
        if (!lequeVisivel) continue;
        const cabeca = u * LEQUE;
        const k = Math.floor(cabeca);
        const r = cabeca - k;
        const a = v[k];
        const b = v[Math.min(k + 1, LEQUE)];
        const x = a[0] + (b[0] - a[0]) * r;
        const y = a[1] + (b[1] - a[1]) * r;
        const forca = Math.min(1, cabeca / 7); // o rastro cresce aos poucos ao sair do cabo
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = cor(f.cor, 1);
        for (let j = 0; j < 7 && k - j >= 0; j++) {
          const de = v[k - j];
          const ate = j ? v[k - j + 1] : [x, y];
          ctx.globalAlpha = 0.85 * forca * (1 - j / 7);
          ctx.beginPath();
          ctx.moveTo(de[0], de[1]);
          ctx.lineTo(ate[0], ate[1]);
          ctx.stroke();
        }
        brilho(f.cor, x, y, 17 - 3 * forca, 1);
      }

      f.aceso *= Math.exp(-passo * 1.8);
      if (lequeVisivel) {
        const ponta = v[LEQUE];
        brilho(f.cor, ponta[0], ponta[1], 12 + f.aceso * 26 + perto * 18, 0.6 + f.aceso * 0.4 + perto * 0.4);
      }
    }
    if (lequeVisivel) desenharNucleo(tempo, passo);
    if (!semMovimento.matches) desenharSaidas(tempo, cima, baixo);
    ctx.globalAlpha = 1;
  }

  function quadro(agora) {
    if (semMovimento.matches) {
      rodando = false;
      posicionar(true);
      desenhar(0, 0);
      return;
    }
    const passo = Math.min((agora - antes) / 1000, 0.05);
    antes = agora;
    posicionar(false);
    desenhar(agora / 1000, passo);
    requestAnimationFrame(quadro);
  }

  function ligar() {
    if (rodando) return;
    rodando = true;
    antes = performance.now();
    requestAnimationFrame(quadro);
  }

  document.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY + scrollY;
    mouse.alvo = 1;
  });
  document.documentElement.addEventListener("pointerleave", () => { mouse.alvo = 0; });
  semMovimento.addEventListener("change", ligar);

  // A página cresce quando os projetos e as imagens chegam: o cabo acompanha
  let espera = 0;
  let ultima = 0;
  const refazer = () => {
    clearTimeout(espera);
    // Ao abrir ou fechar um projeto, refaz antes de a tela ser pintada, sem o cabo piscar fora do lugar
    if (performance.now() - ultima > 250) {
      ultima = performance.now();
      montar();
      desenhar(ultima / 1000, 0);
      ligar();
      return;
    }
    espera = setTimeout(() => {
      ultima = performance.now();
      montar();
      ligar();
    }, 60);
  };
  new ResizeObserver(refazer).observe(document.body);
  addEventListener("resize", () => {
    if (innerHeight + FOLGA > janela || document.documentElement.clientWidth !== largura) refazer();
  });
  document.fonts?.ready.then(refazer);
})();
