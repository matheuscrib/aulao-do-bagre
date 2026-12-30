{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lim = (v, a = 0, b = 100) => Math.min(b, Math.max(a, v));
const r1 = v => Math.round(v * 10) / 10;
const clone = o => JSON.parse(JSON.stringify(o));
const forma = n => FORMACOES.find(f => f.nome === n) || FORMACOES[0];
const semMov = matchMedia("(prefers-reduced-motion: reduce)");
const KITS = ["#1668dc","#d8332f","#ffffff","#17191c","#7a2fc4","#f07d13","#0aa5a0","#e0468c"];
const TINTAS = [["#ffffff","branco"],["#ffd21f","amarelo"],["#ff9a2e","laranja"],["#ff4438","vermelho"],["#ff6fb5","rosa"],["#b46bff","roxo"],["#2f7bff","azul"],["#38e1ff","ciano"],["#c8ff3d","limão"],["#a86a3a","marrom"],["#17191c","preto"]];
// Texto sobre a cor do uniforme: branco ou tinta escura, o que tiver mais contraste.
const luz = c => { const n = parseInt(c.slice(1), 16), f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126*f(n>>16) + .7152*f(n>>8&255) + .0722*f(n&255); };
const tinta = c => { const l = luz(c), e = luz("#0c2117"); return (l + .05) / (e + .05) > 1.05 / (l + .05) ? "#0c2117" : "#ffffff"; };

/* ---------- estado ---------- */
// Cada passo guarda posições em coordenadas do campo: a[0] = nosso time, a[1] = eles.
const nums = slots => { const u = new Set(); return slots.map(s => { let n = (NUMEROS[s.pos]||[]).find(k => !u.has(k)); if (!n) { n = 2; while (u.has(n)) n++; } u.add(n); return n; }); };
const time = (f, cor) => { const s = forma(f).slots, n = nums(s); return { f, cor, j: s.map((p, i) => ({ pos: p.pos, n: n[i], nome: "", fn: "" })) }; };
// Fases do jogo. As formações do jogo ocupam só o próprio campo: a defensiva encolhe o time perto do gol
// e a ofensiva passa os dez de linha do meio-campo, sem ninguém além da zaga adversária.
const FASES = {
  equil: ["Equilibrado", "O esquema padrão da formação, com o time no próprio campo.", p => [p.x, p.y * .93], 5],
  def: ["Fase defensiva", "Time recuado e junto, perto do próprio gol. Fecha os espaços e espera o erro deles.", p => [50 + (p.x - 50) * .84, 11 + (p.y - 16) * .8], 3],
  ofe: ["Fase ofensiva", "Linha no meio-campo e o time todo no campo deles. Pressiona, mas deixa espaço nas costas.", p => [50 + (p.x - 50) * 1.02, 52 + (p.y - 16) * .88], 22],
};
const ajuste = (p, i, fase, bu) => {
  if (i === 0) return [p.x, FASES[fase][3]];
  let [x, y] = FASES[fase][2](p);
  if (bu === "curto") { x = 50 + (x - 50) * .84; y -= (p.y - 30) * .15; }
  if (bu === "contra") y += p.y > 38 ? 7 : -2;
  return [x, fase === "ofe" ? lim(y, 51, 83) : y];
};
const mundo = (t, [x, y]) => t ? [100 - x, 100 - y] : [x, y];
const poe = (t, f, fase = "equil", bu = "equil") => forma(f).slots.map((p, i) => mundo(t, ajuste(p, i, fase, bu)).map(v => r1(lim(v, 1, 99))));
const novoPasso = (fa, fb) => ({ t: "", p: [poe(0, fa), poe(1, fb)], b: [50, 50], d: [], hl: [], s: [{fase:"equil",bu:"equil"},{fase:"equil",bu:"equil"}] });
// O quadro começa vazio. Cada time tem sempre 11 vagas; "fora" marca as que ainda não entraram em campo.
const vazio = (f, cor) => { const T = time(f, cor); T.j.forEach(j => j.fora = true); return T; };
const inicial = () => ({ v: 1, times: [vazio(PRINCIPAL, KITS[0]), vazio("4-4-2", KITS[1])], passos: [novoPasso(PRINCIPAL, "4-4-2")], bagre: -1, imp: false });
const emCampo = T => T.j.filter(j => !j.fora).length;
const rotulo = T => { const n = emCampo(T); return n === 11 ? T.f : n ? `${n} em campo` : "Vazio"; };
let S = inicial(), at = 0, sel = null, aba = "tatica", lado = 0, filtro = "ini", fer = "mover", cor = "#ffffff", outra = "#00ffa8", linhaDe = { passe: "cheia", corrida: "ponto", caneta: "cheia", zona: "ponto" }, nomes = true, adv = true, vert = null, lanceAb = false, vel = 1, ordem = "nota", aula = -1, reserva = null, pendente = null, ctrl = 0;
let elenco = [];
const app = $("app"), gaveta = matchMedia("(max-width:999px)");
const moraVer = () => gaveta.matches ? $("modo").after($("ver")) : document.querySelector(".hist").before($("ver"));   // em tela pequena os botoes de ver descem pra linha do campo
moraVer(); gaveta.addEventListener("change", moraVer);
const I = Object.fromEntries(Object.entries({
  desfaz: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', refaz: '<path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>', passos: '<path d="M4 19h5v-5h5V9h5V4"/><path d="m16 6.500 3-3 3 3"/>', reseta: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/>', foco: '<path d="m9 5 7 7-7 7"/>', vert: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 12h12"/>', horiz: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M12 6v12"/>', salvar: '<path d="M6 4h12v16l-6-4-6 4z"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', mais: '<path d="M12 5v14M5 12h14"/>', lixo: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  tatica: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/><circle cx="12" cy="12" r="2.6"/>', jogador: '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>', aulas: '<path d="M2 9l10-5 10 5-10 5zM6 11.500v5c3 3 9 3 12 0v-5M22 9v6"/>', elenco: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.8 3.500 2.700 3.500 5.500"/>', dic: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6"/>',
}).map(([k, v]) => [k, `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]));
const ant = [], prox = [];
let tocando = null, vista = null, desl = null, pausa = null;
const passo = () => S.passos[at];

const guarda = (k, v) => { try { localStorage.setItem("bagre-" + k, JSON.stringify(v)); } catch {} };
const le = k => { try { return JSON.parse(localStorage.getItem("bagre-" + k)); } catch { return null; } };
const marca = () => { if ($("aviso").firstElementChild) $("aviso").textContent = ""; ant.push(JSON.stringify({ S, at })); if (ant.length > 80) ant.shift(); prox.length = 0; };
const muda = (fn, tudo = true) => { para(); marca(); fn(); pinta(tudo); };
const anda = (de, pra) => { if (!de.length) return; para(); pra.push(JSON.stringify({ S, at })); const o = JSON.parse(de.pop()); S = o.S; at = o.at; pinta(); };
let tAviso; const avisa = (m, desfaz) => {
  const a = $("aviso"); ($("dlg").open ? $("dlg") : $("quadro")).append(a); a.textContent = m; clearTimeout(tAviso);   // janela aberta cobre tudo que está fora dela
  if (desfaz) { const b = document.createElement("button"); b.textContent = "Desfazer"; b.onclick = () => { a.textContent = ""; desfaz(); }; a.append(b); }
  tAviso = setTimeout(() => a.textContent = "", desfaz ? 7000 : 3200);
};

// Aceita só o formato esperado: o código pode vir de qualquer pessoa.
const limpa = o => {
  const nu = (v, d = 0) => Number.isFinite(+v) ? +v : d, pt = p => [r1(lim(nu(p?.[0], 50))), r1(lim(nu(p?.[1], 50)))];
  const hex = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d, tx = (s, n) => String(s ?? "").slice(0, n);
  if (!o || !Array.isArray(o.times) || o.times.length !== 2 || !Array.isArray(o.passos) || !o.passos.length) throw 0;
  const times = o.times.map((t, k) => { const f = forma(t.f), b = time(f.nome, hex(t.cor, KITS[k])); b.j.forEach((j, i) => { const v = t.j?.[i] || {}; j.n = lim(Math.round(nu(v.n, j.n)), 1, 99); j.nome = tx(v.nome, 24); j.fn = tx(v.fn, 40); if (POSICOES[v.pos]) j.pos = v.pos; if (v.fora === true) { j.fora = true; j.nome = j.fn = ""; } }); return b; });
  const passos = o.passos.slice(0, 30).map(p => ({ t: tx(p.t, 300), b: pt(p.b),
    p: [0,1].map(k => times[k].j.map((_, i) => pt(p.p?.[k]?.[i]))),
    d: (Array.isArray(p.d) ? p.d : []).slice(0, 80).filter(d => ["passe","corrida","caneta","zona"].includes(d?.k) && Array.isArray(d.p) && d.p.length > 1).map(d => ({ k: d.k, c: hex(d.c, "#ffffff"), ...(["cheia","ponto"].includes(d.e) && { e: d.e }), p: d.p.slice(0, 200).map(pt) })),
    hl: (Array.isArray(p.hl) ? p.hl : []).filter(i => i >= 0 && i < 11).map(Number),
    s: [0,1].map(k => ({ fase: Object.hasOwn(FASES, p.s?.[k]?.fase) ? p.s[k].fase : (h => h < 40 ? "def" : h < 62 ? "equil" : "ofe")(nu(p.s?.[k]?.h, 50)), bu: ["curto","equil","contra"].includes(p.s?.[k]?.bu) ? p.s[k].bu : "equil" })) }));
  const bagre = Number.isInteger(o.bagre) ? lim(o.bagre, -1, 10) : -1;
  return { v: 1, times, passos, bagre: times[0].j[bagre]?.fora ? -1 : bagre, imp: !!o.imp };
};
const codifica = () => "BAGRE" + btoa(Array.from(new TextEncoder().encode(JSON.stringify(S)), b => String.fromCharCode(b)).join(""));
const decodifica = c => limpa(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.trim().replace(/^BAGRE/, "").replace(/\s/g, "")), x => x.charCodeAt(0)))));

/* ---------- campo ---------- */
// O campo é desenhado ponto a ponto por xy(), então a vista de TV é projeção de verdade, não um truque de CSS.
let larguraJ = 0, emPeAuto = false, pe = false, W = 0, H = 0, escTela = 1, altTela = 600;
const M = 36, C = 1050, L = 680, K = .5;
let incl = 1.2;                                  // inclinação da vista TV, ajustada ao espaço da tela
const HOR = () => -incl * H, topoTv = () => HOR() + (H - HOR()) / (1 + K);
const chao = ([x, y]) => pe ? [M + x * L / 100, M + (100 - y) * C / 100] : [M + y * C / 100, M + x * L / 100];
const prof = Y => 1 + K * (H - Y) / H;
const proj = ([X, Y]) => { const d = prof(Y); return [W/2 + (X - W/2) / d, HOR() + (H - HOR()) / d]; };
const xy = p => proj(chao(p));
const zoom = p => 1 / prof(chao(p)[1]);
const inv = (X, Y) => { const d = (H - HOR()) / Math.max(1, Y - HOR()); X = W/2 + (X - W/2) * d; Y = H - (d - 1) * H / K; return pe ? [(X - M) / L * 100, 100 - (Y - M) / C * 100] : [(Y - M) / L * 100, (X - M) / C * 100]; };
const R = () => lim(lim(altTela * .045, 13, 17.5) / escTela, 22, 42);
const n1 = v => v.toFixed(1);
const linha = (ps, a, fecha = "Z") => `<path d="M${ps.map(p => xy(p).map(n1)).join("L")}${fecha}" ${a}/>`;
const ret = (x0, y0, x1, y1, a) => linha([[x0,y0],[x1,y0],[x1,y1],[x0,y1]], a);
const mx = m => m / 68 * 100, my = m => m / 105 * 100;
const arco = (cx, cy, r, a0, a1, a, fecha = "") => linha(Array.from({ length: 41 }, (_, i) => { const g = a0 + (a1 - a0) * i / 40; return [cx + mx(r) * Math.sin(g), cy + my(r) * Math.cos(g)]; }), a, fecha);
// Textura de grama gerada uma vez.
let grama = "";
const fazGrama = () => { const c = document.createElement("canvas"); c.width = c.height = 220; const g = c.getContext("2d"); let s = 7; const al = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { g.strokeStyle = al() > .5 ? `rgba(190,255,150,${al()*.13})` : `rgba(0,25,8,${al()*.24})`; const x = al()*220, y = al()*220; g.beginPath(); g.moveTo(x, y); g.lineTo(x + al()*2 - 1, y - 2 - al()*4); g.stroke(); } grama = c.toDataURL("image/png"); };
const gol = k => {
  const Y = k ? 100 : 0, f = k ? 1 : -1, a = 50 - mx(3.66), b = 50 + mx(3.66), z = Y + f * my(2.2);
  const sobe = (p, h) => { const q = xy(p); return [q[0], q[1] - h * zoom(p)]; }, P = q => q.map(n1).join(" "), h = 40;
  const [A, B, D, E] = [[a,Y],[b,Y],[b,z],[a,z]], a1 = sobe(A,h), b1 = sobe(B,h), d0 = xy(D), e0 = xy(E);
  let rede = ""; for (let i = 1; i < 7; i++) { const t = i/7, m = (p, q) => [p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t]; rede += `M${P(m(a1,b1))}L${P(m(e0,d0))}M${P(m(a1,e0))}L${P(m(b1,d0))}`; }
  return `<path d="M${P(a1)}L${P(b1)}L${P(d0)}L${P(e0)}Z" fill="#fff" fill-opacity=".1"/><path d="${rede}" stroke="#fff" stroke-opacity=".3" stroke-width="1"/><path d="M${P(a1)}L${P(e0)}L${P(d0)}L${P(b1)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><path d="M${P(xy(A))}L${P(a1)}L${P(b1)}L${P(xy(B))}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
};
const gramado = () => {
  const w = 'fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="2.8" stroke-linejoin="round"', x0 = -M/L*100, y0 = -M/C*100, x1 = 100-x0, y1 = 100-y0;
  const cantos = [[0,0],[W,0],[W,H],[0,H]].map(proj), pl = cantos.map(p => p.map(n1)).join("L"), G = `M${pl}Z`;
  const ponto = p => { const [x, y] = xy(p); return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="4.5" ry="3.2" fill="#fff"/>`; };
  const clube = esc(CLUBE.nome || "Clube"), P = q => q.map(n1).join(" ");
  // Placas de publicidade atrás do lado mais longe, na cor do uniforme.
  const placas = () => {
    const h = 31, b = pe ? 100 + 13/C*100 : -11/L*100, de = pe ? -3 : -2, ate = pe ? 103 : 102, N = pe ? 3 : 5, k = S.times[0].cor, em = v => xy(pe ? [v, b] : [b, v]), alt = h * zoom(pe ? [50, b] : [b, 50]); let o = "";
    for (let i = 0; i < N; i++) {
      const [ax, y] = em(de + (ate - de) * i / N), [bx] = em(de + (ate - de) * (i + 1) / N), nosso = i % 2 === 0;
      o += `<path d="M${P([ax, y])}L${P([ax, y-alt])}L${P([bx, y-alt])}L${P([bx, y])}Z" fill="${nosso ? k : "#0c1110"}"/><text x="${n1((ax+bx)/2)}" y="${n1(y-alt*.29)}" text-anchor="middle" font-size="${n1(alt*.6)}" font-weight="900" textLength="${n1(Math.min((bx-ax)*.8, alt*(nosso ? .52*clube.length : 6.2)))}" lengthAdjust="spacingAndGlyphs" fill="${nosso ? tinta(k) : "#ccf24d"}">${pe && i === 1 ? "" : nosso ? clube : "AULÃO DO BAGRE"}</text>`;   // em pé, o gol fica na frente da placa do meio
    }
    const [x0, y] = em(de), [x1] = em(ate);
    return `<g aria-hidden="true"><path d="M${P([x0, y+3])}H${n1(x1)}" stroke="#000" stroke-opacity=".4" stroke-width="6"/>${o}<path d="M${P([x0, y-alt])}H${n1(x1)}" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/></g>`;
  };
  const refletor = (x, y, r) => { const [cx, cy] = xy([x, y]); return `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${r}" ry="${n1(r*.52)}" fill="url(#facho)"/>`; };
  let s = `<defs><pattern id="grama" width="220" height="220" patternUnits="userSpaceOnUse"><image href="${grama}" width="220" height="220"/></pattern><clipPath id="corte"><path d="${G}"/></clipPath>
  <radialGradient id="luz" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#e8ffb8" stop-opacity=".2"/><stop offset=".5" stop-color="#8fd07a" stop-opacity=".03"/><stop offset="1" stop-color="#010d04" stop-opacity=".56"/></radialGradient><radialGradient id="facho"><stop offset="0" stop-color="#f4ffd6" stop-opacity=".2"/><stop offset="1" stop-color="#f4ffd6" stop-opacity="0"/></radialGradient><radialGradient id="chaoS"><stop offset=".55" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`;
  s += `<ellipse cx="${W/2}" cy="${n1(cantos[2][1]+8)}" rx="${n1(W*.56)}" ry="34" fill="url(#chaoS)"/>`;
  s += `<path d="M${cantos[3].map(n1)}L${cantos[2].map(n1)}l-5 24L${n1(cantos[3][0]+5)} ${n1(cantos[3][1]+24)}Z" fill="#2c2013"/><path d="M${cantos[3].map(n1)}L${cantos[2].map(n1)}l-2 8L${n1(cantos[3][0]+2)} ${n1(cantos[3][1]+8)}Z" fill="#174a22"/>`;
  s += `<g clip-path="url(#corte)"><path d="${G}" fill="#1d7036"/>`;
  for (let i = -1; i < 15; i += 2) s += ret(x0, Math.max(y0, i*100/14), x1, Math.min(y1, (i+1)*100/14), 'fill="#2f9147"');
  for (let i = 0; i < 8; i += 2) s += ret(Math.max(x0, i ? i*12.5 : x0), y0, (i+1)*12.5, y1, 'fill="#eaffc8" fill-opacity=".045"');   // corte cruzado da grama
  s += [[22,16],[22,84],[78,50]].map(([x, y]) => refletor(x, y, pe ? 210 : 300)).join("");
  s += `<path d="${G}" fill="url(#grama)"/><path d="${G}" fill="url(#luz)"/></g>` + placas() + ret(0, 0, 100, 100, w) + linha([[0,50],[100,50]], w, "") + arco(50, 50, 9.15, 0, 2*Math.PI, w, "Z") + ponto([50,50]);
  for (const k of [0, 1]) {
    const Y = y => k ? 100 - y : y, a = mx(20.15), b = mx(9.15), g = Math.acos(5.5/9.15), vira = k ? Math.PI : 0;
    s += ret(50-a, Y(0), 50+a, Y(my(16.5)), w) + ret(50-b, Y(0), 50+b, Y(my(5.5)), w) + ponto([50, Y(my(11))]) + arco(50, Y(my(11)), 9.15, vira - g, vira + g, w);
    for (const cx of [0, 100]) { const c0 = k ? Math.PI/2 : 0; s += cx ? arco(100, Y(0), 1.6, -Math.PI/2 - (k ? Math.PI/2 : 0), -(k ? Math.PI/2 : 0), w) : arco(0, Y(0), 1.6, c0, c0 + Math.PI/2, w); }
    s += gol(k);
  }
  return s;
};
const perto = (a, b) => { const q = c => { const n = parseInt(c.slice(1), 16); return [n>>16, n>>8&255, n&255]; }, [x, y] = [q(a), q(b)]; return Math.hypot(x[0]-y[0], x[1]-y[1], x[2]-y[2]) < 110; };
const corGol = t => { const l = ["#ff8f1f","#ea4c9d","#8b4dff","#19b8b0"].filter(c => !S.times.some(T => perto(c, T.cor))); return l[t] || l[0]; };
const corDe = (t, i) => i ? S.times[t].cor : corGol(t);
const uniformes = () => {
  const g = (id, a) => { const n = parseInt(a.slice(1), 16), f = (k, m) => Math.round(lim(k * m + (m > 1 ? 24 : 0), 0, 255)), q = m => `rgb(${f(n>>16,m)},${f(n>>8&255,m)},${f(n&255,m)})`; return `<linearGradient id="${id}" x1=".2" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${q(1.2)}"/><stop offset=".5" stop-color="${a}"/><stop offset="1" stop-color="${q(.62)}"/></linearGradient>`; };
  return `<defs>${[0,1].map(t => g("kit"+t, S.times[t].cor) + g("gk"+t, corGol(t))).join("")}<linearGradient id="aro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c3ccc7"/></linearGradient></defs>`;
};
const suave = p => { let d = `M${p[0].map(n1)}`; if (p.length === 2) return d + `L${p[1].map(n1)}`; for (let i = 1; i < p.length - 1; i++) { const f = i === p.length - 2 ? p[i+1] : [(p[i][0]+p[i+1][0])/2, (p[i][1]+p[i+1][1])/2]; d += `Q${p[i].map(n1)} ${f.map(n1)}`; } return d; };
const svgDes = (d, i, traca) => {
  const p = d.p.map(xy), c = d.c, gr = lim(1 / escTela, 1, 2), ponto = d.e ? d.e === "ponto" : ["corrida","zona"].includes(d.k); let s;   // desenho antigo não guarda o tipo de linha
  if (d.k === "zona") { const [a, b] = [d.p[0], d.p[d.p.length-1]]; s = ret(a[0], a[1], b[0], b[1], `fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="${3*gr}" ${ponto ? `stroke-dasharray="${2*gr} ${8*gr}"` : ""} stroke-linecap="round" stroke-linejoin="round"`); }
  else {
    const e = p[p.length-1]; let q = p[0]; for (let k = p.length-2; k >= 0; k--) { q = p[k]; if (Math.hypot(e[0]-q[0], e[1]-q[1]) > 14) break; }
    const g = Math.atan2(e[1]-q[1], e[0]-q[0]), z = 17 * gr, w = 4.5 * gr, h = k => [e[0]-z*Math.cos(g+k), e[1]-z*Math.sin(g+k)].map(n1), D = suave(p), dash = ponto ? `stroke-dasharray=".1 ${10*gr}"` : "", pt = d.k === "caneta" ? "" : `<path d="M${h(.55)}L${e.map(n1)}L${h(-.55)}"/>`;
    const gg = (cor, lw, o, y) => `<g fill="none" stroke="${cor}" stroke-opacity="${o}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round" ${y ? `transform="translate(0 ${y})"` : ""}><path d="${D}" ${dash}/>${pt}</g>`;
    const m = traca ? `<mask id="traca${i}" maskUnits="userSpaceOnUse" x="-200" y="-400" width="${W+400}" height="${H+800}"><path class="traca" style="--i:${i}" d="${D}" pathLength="1" fill="none" stroke="#fff" stroke-width="${n1(z*2.6)}" stroke-linecap="round"/></mask>` : "";
    s = `<path d="${D}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="${30*gr}" pointer-events="stroke"/>${m}<g ${m ? `mask="url(#traca${i})"` : ""}>` + gg("#04140a", w, .4, 3) + gg(c, w, 1) + "</g>";
  }
  return `<g data-d="${i}"${traca && d.k === "zona" ? ` class="surge" style="--i:${i}"` : ""}>${s}</g>`;
};
const posDe = (t, i) => t === 2 ? (vista || passo()).b : (vista || passo()).p[t][i];
const lugar = (t, i) => { const p = posDe(t, i); return `translate(${xy(p).map(n1).join(" ")}) scale(${Math.sqrt(zoom(p)).toFixed(3)})`; };
const svgJog = (t, i) => {
  const T = S.times[t], j = T.j[i], r = R(), bg = t === 0 && S.bagre === i, tc = tinta(corDe(t, i));
  const marcado = sel && sel.t === t && sel.i === i, hl = t === 0 && passo().hl.includes(i);
  const gk = !i, w = (a, b, c, d) => `M${a*r} ${b*r}Q${(a+c)/2*r} ${(b-.05)*r} ${c*r} ${d*r}`;
  return `<g data-p="${t}-${i}" tabindex="0" role="button" aria-label="${t ? "Adversário" : "Nosso"} ${j.n}, ${esc(j.nome || POSICOES[j.pos][0])}${bg ? ", o bagre" : ""}" transform="${lugar(t, i)}">
  <circle r="${r*1.4}" fill="#000" fill-opacity="0"/>${hl ? `<circle r="${r*1.65}" fill="#ffd21f" fill-opacity=".3" stroke="#ffd21f" stroke-width="3"/>${revela ? `<circle class="eco" r="${r*1.65}" fill="none" stroke="#ffd21f" stroke-width="4"/>` : ""}` : ""}
  <ellipse cx="${n1(r*.1)}" cy="${n1(r*.5)}" rx="${n1(r*1.1)}" ry="${n1(r*.9)}" fill="#010f05" fill-opacity=".48"/><circle class="anel" r="${r+5.5}" fill="none" stroke="#fff" stroke-width="3" stroke-opacity="${marcado ? 1 : 0}"/>
  ${bg ? `<path d="${w(.8,.05,1.75,-.45)}${w(-.8,.05,-1.75,-.45)}${w(.75,.45,1.6,.75)}${w(-.75,.45,-1.6,.75)}" fill="none" stroke="#ffd21f" stroke-width="${r*.15}" stroke-linecap="round"/>` : ""}
  <circle r="${r}" fill="${bg ? "#ffd21f" : "url(#aro)"}"/><circle r="${n1(r*.87)}" fill="url(#${gk ? "gk" : "kit"}${t})"/><path d="M${n1(-r*.62)} ${n1(-r*.42)}A${n1(r*.75)} ${n1(r*.75)} 0 0 1 ${n1(r*.62)} ${n1(-r*.42)}Q0 ${n1(-r*.72)} ${n1(-r*.62)} ${n1(-r*.42)}Z" fill="#fff" fill-opacity=".34"/>
  <text y="${n1(r*.37)}" text-anchor="middle" font-size="${n1(r*1.06)}" font-weight="850" fill="${tc}">${j.n}</text></g>`;
};
const svgBola = () => { const r = R() * .56; let s = ""; for (let k = 0; k < 5; k++) { const a = -Math.PI/2 + k*Math.PI*2/5; s += `<circle cx="${n1(Math.cos(a)*r*.82)}" cy="${n1(Math.sin(a)*r*.82)}" r="${r*.2}" fill="#17191c"/>`; }
  return `<g data-p="2-0" tabindex="0" role="button" aria-label="Bola" transform="${lugar(2, 0)}"><circle r="${r*1.8}" fill="#000" fill-opacity="0"/><ellipse cx="2" cy="${r*.5}" rx="${r*1.1}" ry="${r*.9}" fill="#010f05" fill-opacity=".55"/><g class="alto"><circle class="anel" r="${r+4}" fill="none" stroke="#fff" stroke-width="3" stroke-opacity="0"/><circle r="${r}" fill="#fff"/><circle r="${r*.36}" fill="#17191c"/>${s}</g></g>`; };
// Linha de impedimento do nosso ataque: penúltimo deles, a bola ou o meio-campo, o que estiver mais avançado.
const svgImp = () => {
  $("gFora").innerHTML = ""; fora = []; if (!S.imp || !adv) return "";
  const q = vista || passo(), ys = q.p[1].filter((_, i) => !S.times[1].j[i].fora).map(p => p[1]).sort((a, b) => b - a), y = Math.max(ys[1] ?? 50, q.b[1], 50), gr = lim(1 / escTela, 1, 1.9); let av = "";
  let s = ret(0, y, 100, 100, 'fill="#ff3b30" fill-opacity=".1"') + linha([[0,y],[100,y]], `stroke="#ffd21f" stroke-width="${3.5*gr}" stroke-dasharray="${12*gr} ${8*gr}"`, "");
  q.p[0].forEach((p, i) => { if (S.times[0].j[i].fora || p[1] <= y + .4) return; const [x, z] = xy(p), k = R() * zoom(p), fs = 14 * gr; s += `<circle cx="${n1(x)}" cy="${n1(z)}" r="${k*1.7}" fill="#ff3b30" fill-opacity=".35" stroke="#ff5a4e" stroke-width="3"/>`; fora.push([x-fs*2.7, z-k*1.7-fs*1.75, x+fs*2.7, z-k*1.7-fs*.25]); av += `<rect x="${n1(x-fs*2.7)}" y="${n1(z-k*1.7-fs*1.75)}" width="${fs*5.4}" height="${fs*1.5}" rx="${fs*.75}" fill="#c9241a"/><text x="${n1(x)}" y="${n1(z-k*1.7-fs*.66)}" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="Familjen Grotesk,Arial,sans-serif" fill="#fff">Impedido</text>`; });
  $("gFora").innerHTML = av;
  return s;
};
const camp = $("campo"), quadro = $("quadro");
const montaCampo = () => {
  const w = quadro.clientWidth || 1000, h = quadro.clientHeight || 640;
  // A orientação é decidida pela janela, nunca pelo espaço que sobrou: abrir o passo a passo não pode virar o campo.
  if (larguraJ !== innerWidth) { larguraJ = innerWidth; emPeAuto = gaveta.matches && innerWidth / innerHeight < .52; }
  pe = vert ?? emPeAuto; W = (pe ? L : C) + 2*M; H = (pe ? C : L) + 2*M;
  incl = 3 * lim((W * h / w - (pe ? 82 : 58)) / H, pe ? .56 : .62, .9) - 1;
  const sobra = pe ? 46 : 22, v = [0, topoTv() - sobra, W, H - topoTv() + sobra + 28];
  escTela = Math.min(w / v[2], h / v[3]); altTela = v[3] * escTela;
  elNome = {}; for (const e of [camp, $("chao")]) e.setAttribute("viewBox", v.map(n1).join(" "));
  $("chao").innerHTML = gramado(); app.style.setProperty("--nos", S.times[0].cor); app.style.setProperty("--nosT", tinta(S.times[0].cor)); app.style.setProperty("--nosE", tinta(S.times[0].cor) === "#ffffff" ? "16%" : "0%"); if (tocando) tocando.pts = [];
  camp.innerHTML = `${uniformes()}<g id="gImp"></g><g id="gDes"></g><g id="gRas" pointer-events="none"></g><g id="gJog"></g><g id="gNom" aria-hidden="true"></g><g id="gFora" pointer-events="none"></g><g id="gNovo" pointer-events="none"></g>`;
};
// Em pé no computador, as barras vão pros lados e o campo usa a altura toda.
const emPe = () => $("palco").classList.toggle("vertical", vert === true);
const ordemJog = () => { const l = []; for (const t of adv ? [1, 0] : [0]) S.times[t].j.forEach((j, i) => { if (!j.fora) l.push([t, i]); }); l.sort((a, b) => chao(posDe(...a))[1] - chao(posDe(...b))[1]); return l; };
/* ---------- nomes sem choque ---------- */
// Cada nome procura um lugar livre em volta do próprio jogador: embaixo, em cima ou dos lados.
// Sem espaço, encurta; em último caso some a sigla do adversário, nunca o nick de alguém.
const regua = document.createElement("canvas").getContext("2d"), medidas = new Map();
const largTexto = s => { let v = medidas.get(s); if (v == null) { regua.font = '600 100px "Familjen Grotesk",Arial,sans-serif'; v = regua.measureText(s).width / 100; medidas.set(s, v); } return v; };
const encurta = s => { const p = s.split(/[_\s.-]/)[0]; return (p.length >= 3 && p.length <= 8 ? p : s.slice(0, 6)) + "…"; };
const VAGAS = [[0,1,0],[.25,1,2],[-.25,1,2],[.42,1,4],[-.42,1,4],[0,-1,5],[.25,-1,7],[-.25,-1,7],[.42,-1,8],[-.42,-1,8],[1,0,5],[-1,0,5],[1,.5,6],[-1,.5,6],[1,-.5,7],[-1,-.5,7],
  [0,2,20],[.4,2,21],[-.4,2,21],[0,-2,22],[.4,-2,23],[-.4,-2,23],[.75,2,24],[-.75,2,24],[.75,-2,25],[-.75,-2,25]];   // ±2: mais longe, com um fio até o jogador
let elNome = {}, vagaAnt = {}, fora = [];
const cruza = (a, b) => { const x = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), y = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return x > 0 && y > 0 ? x * y : 0; };
const arrumaNomes = () => {
  if (!nomes) return [];
  const r0 = R(), fs0 = lim(12.5 / escTela, 14, Math.max(27, 10.5 / escTela)) * 1.08, v = camp.viewBox.baseVal, movendo = !!(vista || arr), f = 3;
  const J = ordemJog().map(([t, i]) => {
    const j = S.times[t].j[i], p = posDe(t, i), [x, y] = xy(p), k = Math.sqrt(zoom(p)), bg = !t && S.bagre === i;
    return { id: `${t}-${i}`, t, i, x, y, k, r: r0 * k, fs: fs0 * k, h: fs0 * k * 1.36, bg, nick: !!j.nome, rot: j.nome || j.pos, viva: (sel && sel.t === t && sel.i === i) || (arr && arr.t === t && arr.i === i) };
  });
  const [bx, by] = xy(posDe(2, 0)), bo = R() * .56 * Math.sqrt(zoom(posDe(2, 0)));
  for (const a of J) {
    const textos = [[a.rot, 0]]; if (!a.viva) { if (a.rot.length > 8) textos.push([encurta(a.rot), 26]); if (a.rot.length > 5) textos.push([a.rot.slice(0, 4).replace(/[^\p{L}\d]+$/u, "") + "…", 34]); }
    a.op = [];
    for (const [txt, ct] of textos) {
      const w = largTexto(txt) * a.fs + a.fs * .9, g = 4 * a.k;
      VAGAS.forEach(([ax, ay, c], n) => {
        const lado = Math.abs(ax) === 1, dx = lado ? ax * (a.r + g + w/2) : ax * w, longe = Math.abs(ay) === 2, dy = lado ? ay * a.h : Math.sign(ay) * (a.r + g + a.h * (longe ? 1.7 : .5)), X = a.x + dx, Y = a.y + dy;
        const q = [X - w/2, Y - a.h/2, X + w/2, Y + a.h/2]; let z = c + ct;
        if (q[0] < v.x || q[1] < v.y || q[2] > v.x + v.width || q[3] > v.y + v.height) z += 90;
        for (const b of J) {
          if (b === a) continue;
          const ex = b.x - lim(b.x, q[0], q[2]), ey = b.y - lim(b.y, q[1], q[3]), d = Math.hypot(ex, ey) - b.r * (b.bg ? 1.2 : 1);
          if (d < f) z += 70 + Math.min(60, (f - d) / b.r * 60);
          if (b.t === a.t && Math.hypot(b.x - X, b.y - Y) < Math.hypot(dx, dy)) z += 10;   // perto demais de outro: pareceria o nome dele
        }
        if (Math.hypot(bx - lim(bx, q[0], q[2]), by - lim(by, q[1], q[3])) < bo) z += 7;
        for (const o of fora) if (cruza(q, o)) z += 50;
        if (movendo && vagaAnt[a.id] === n) z -= 6;                                        // em movimento, não fica trocando de lado à toa
        a.op.push({ n, z, q, dx, dy, w, txt, fio: longe && `M${n1(dx * .3)} ${n1(Math.sign(ay) * a.r)}L${n1(dx)} ${n1(dy)}` });
      });
    }
    a.op.push({ n: -1, z: a.nick || a.bg || a.viva ? 400 : a.t ? 26 : 48, q: null });
    a.op.sort((m, n) => m.z - n.z);
  }
  const custo = (a, o) => { let z = o.z; if (o.q) for (const b of J) if (b !== a && b.at?.q) { const q = b.at.q, c = cruza([o.q[0]-f, o.q[1]-f/2, o.q[2]+f, o.q[3]+f/2], q); if (c) z += 70 + 90 * c / Math.min(o.w * a.h, b.at.w * b.h); } return z; };
  const escolheVaga = a => { let m = null, mz = 1e9; for (const o of a.op) { if (o.z >= mz) break; const z = custo(a, o); if (z < mz) { mz = z; m = o; } } const mudou = a.at !== m; a.at = m; a.z = mz; return mudou; };
  // Quem tem menos opção escolhe primeiro; depois todo mundo revê a escolha até assentar.
  const fila = [...J].sort((a, b) => (b.viva - a.viva) || (b.nick - a.nick) || b.op[0].z - a.op[0].z || b.op[0].w - a.op[0].w);
  fila.forEach(escolheVaga);
  for (let n = 0; n < (movendo ? 3 : 8); n++) if (!fila.map(escolheVaga).some(Boolean)) break;
  // Ainda apertado: tenta tirar um vizinho do caminho.
  for (let volta = 0; volta < (movendo ? 1 : 2); volta++) for (const a of fila) if (a.z > (movendo ? 40 : 15)) for (const b of J) {
    if (b === a || !b.at.q || Math.hypot(b.x - a.x, b.y - a.y) > (a.at.w || a.r * 3) + b.at.w + a.r * 3) continue;
    const soma = () => custo(a, a.at) + custo(b, b.at), A = a.at, B = b.at, antes = soma(); let melhor = antes, par = null;
    for (const o of a.op) { if (o.z >= melhor) break; a.at = o; b.at = null; escolheVaga(b); const z = soma(); if (z < melhor - .5) { melhor = z; par = [o, b.at]; } }
    [a.at, b.at] = par || [A, B]; a.z = custo(a, a.at); if (a.z <= (movendo ? 40 : 15)) break;
  }
  vagaAnt = {}; J.forEach(a => vagaAnt[a.id] = a.at.n);
  return J;
};
const pintaNomes = () => {
  const G = $("gNom"), vivos = new Set();
  for (const a of arrumaNomes()) {
    let e = elNome[a.id]; vivos.add(a.id); const o = a.at, novo = !e;
    if (novo) { e = elNome[a.id] = document.createElementNS("http://www.w3.org/2000/svg", "g"); e.dataset.p = a.id; e.innerHTML = `<path fill="none" stroke="#fff" stroke-opacity=".8"/><g class="nom"></g>`; }
    const d = e.lastChild, fio = e.firstChild; fio.setAttribute("d", o.fio || ""); fio.setAttribute("stroke-width", n1(1.4 / escTela)); e.setAttribute("transform", `translate(${n1(a.x)} ${n1(a.y)})`); d.classList.toggle("some", !o.q);
    if (o.q) {
      const s = [o.txt, n1(a.fs), a.bg].join("|"); d.style.transform = `translate(${n1(o.dx)}px,${n1(o.dy)}px)`;
      if (e.dataset.s !== s) { e.dataset.s = s; d.innerHTML = `<rect x="${n1(-o.w/2)}" y="${n1(-a.h/2)}" width="${n1(o.w)}" height="${n1(a.h)}" rx="${n1(a.h/2)}" fill="${a.bg ? "#ffd21f" : "#07120a"}" fill-opacity="${a.bg ? 1 : .8}"/><text y="${n1(a.fs*.35)}" text-anchor="middle" font-size="${n1(a.fs)}" font-weight="600" font-family="Familjen Grotesk,Arial,sans-serif" fill="${a.bg ? "#1b1600" : "#fff"}">${esc(o.txt)}</text>`; }
    }
    if (novo) G.append(e);
  }
  for (const id in elNome) if (!vivos.has(id)) { elNome[id].remove(); delete elNome[id]; }
};
document.fonts?.addEventListener("loadingdone", () => { medidas.clear(); if ($("gNom") && !arr && !vista) pintaNomes(); });
let corAnt = "", revela = false;   // revela: o passo acabou de chegar, então as setas se desenham e o destaque pisca
const pintaCampo = () => {
  const cs = S.times.map(t => t.cor).join(); if (cs !== corAnt) { corAnt = cs; montaCampo(); }
  const f = camp.contains(document.activeElement) && document.activeElement.dataset?.p;
  $("gDes").style.opacity = vista?.u ? lim(1 - vista.u*2.4, 0, 1) : ""; $("gRas").innerHTML = ""; $("gDes").innerHTML = passo().d.map((d, i) => svgDes(d, i, revela)).join(""); $("gImp").innerHTML = svgImp();
  $("gJog").innerHTML = ordemJog().map(p => svgJog(...p)).join("") + svgBola();
  if (!desl) $("gNom").classList.remove("espera"); ergue(); pintaNomes(); revela = false;
  if (f) camp.querySelector(`#gJog [data-p="${f}"]`)?.focus({ preventScroll: true });
};
const moveDom = () => { for (const g of $("gJog").children) g.setAttribute("transform", lugar(...g.dataset.p.split("-").map(Number))); $("gImp").innerHTML = svgImp(); if (!desl?.entra) pintaNomes(); };

/* ---------- barras ---------- */
const FERS = [["mover","Mover",'<path d="M5 3l14 8-6 2-3 6z"/>'],["passe","Passe",'<path d="M4 20 20 4M11 4h9v9"/>'],["corrida","Corrida",'<path d="M4 20c2-9 6-13 15-14" stroke-dasharray="1 5"/><path d="m14 2 6 4-5 5"/>'],["caneta","Caneta",'<path d="M4 20l1-5L16 4l4 4L9 19z"/>'],["zona","Área",'<rect x="4" y="5" width="16" height="14" rx="3" stroke-dasharray="3 4"/>'],["apagar","Apagar",'<path d="M9 20 3 14 14 3l7 7-10 10zM8 9l7 7"/>']];
const camisa = (c, n) => `<svg class="camisa" viewBox="0 0 100 100" aria-hidden="true"><path d="M34 12 10 25l9 24 11-5v46h40V44l11 5 9-24-24-13c-3 9-29 9-32 0Z" fill="${c}" stroke="#fff" stroke-opacity=".28" stroke-width="1.5" stroke-linejoin="round"/><path d="M34 12c3 9 29 9 32 0l5 3c-5 14-37 14-42 0Z" fill="#fff" fill-opacity=".85"/><path d="M58 90h12V44l11 5 9-24-11-6c-6 14-9 26-21 71Z" fill="#000" fill-opacity=".16"/>${n ? `<text x="50" y="68" text-anchor="middle" font-family="Anybody,Arial Narrow,sans-serif" font-weight="800" font-size="${n > 9 ? 31 : 36}" fill="${tinta(c)}">${n}</text>` : ""}</svg>`;
const ehDes = () => !["mover","apagar"].includes(fer);
const pintaBarras = () => {
  $("fer").innerHTML = FERS.map(([k, n, s], i) => `<button data-f="${k}" aria-pressed="${fer === k}" aria-label="${n}" title="${n} (${i+1})"><svg class="i" viewBox="0 0 24 24">${s}</svg><span class="t">${n}</span></button>`).join("") + `<button data-limpa="1" aria-label="Limpar desenhos deste passo" title="Limpar os desenhos deste passo" ${passo().d.length ? "" : "disabled"}>${I.lixo}<span class="t">Limpar</span></button>`;
  $("corl").hidden = !ehDes();
  const deCasa = TINTAS.some(([c]) => c === cor), tipo = linhaDe[fer], tr = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18" stroke-width="3" ${d}/></svg>`;
  $("corl").innerHTML = `<div class="tipo">${[["cheia","Linha cheia",""],["ponto","Linha pontilhada",'stroke-dasharray=".1 6"']].map(([k, n, d]) => `<button data-e="${k}" aria-pressed="${tipo === k}" aria-label="${n}" title="${n}">${tr(d)}</button>`).join("")}</div>
  <div class="tintas">${TINTAS.map(([c, n]) => `<button class="cor" data-c="${c}" aria-pressed="${cor === c}" aria-label="Desenhar em ${n}" title="${n[0].toUpperCase() + n.slice(1)}" style="--c:${c}"><i></i></button>`).join("")}<label class="cor outra${deCasa ? "" : " on"}" title="Outra cor"${deCasa ? "" : ` style="--c:${cor}"`}><i></i><input type="color" id="outraCor" value="${outra}" aria-label="Outra cor"></label></div>`;
  $("ver").innerHTML = `<button class="vira" data-v="vert" aria-label="Virar pra ${pe ? "horizontal" : "vertical"}" title="Virar pra ${pe ? "horizontal" : "vertical"}">${pe ? I.horiz : I.vert}<span>Virar<span class="t"> pra ${pe ? "horizontal" : "vertical"}</span></span></button>` + [["nomes","Nomes",nomes],["adv","Adversário",adv && emCampo(S.times[1])],["imp","Impedimento",S.imp]].map(([k, n, v]) => `<button data-v="${k}" aria-pressed="${!!v}"><i></i>${n}</button>`).join("");
  $("palco").classList.toggle("desenhando", ehDes()); $("palco").classList.toggle("apagando", fer === "apagar");
  $("desfaz").disabled = !ant.length; $("refaz").disabled = !prox.length;
  $("placar").innerHTML = [0, 1].map(t => `<button data-t="${t}" class="${emCampo(S.times[t]) ? "" : "sem"}" ${kt(S.times[t].cor)} aria-pressed="${aba === "tatica" && lado === t && (gaveta.matches ? app.classList.contains("gaveta") : !app.classList.contains("foco"))}" aria-label="Mudar tática: ${t ? "adversário" : esc(CLUBE.nome)}, ${rotulo(S.times[t])}"><small>${t ? "Adversário" : esc(CLUBE.nome)}</small><b>${rotulo(S.times[t])}</b></button>`).join("");
  $("modo").innerHTML = pendente ? `<button class="pil" data-larga="1">${I.x}Cancelar</button><span class="guia">${S.times[0].j.some(j => j.nome === pendente) ? `Clique no novo lugar de ${esc(pendente)}` : emCampo(S.times[0]) < 11 ? `Clique no campo pra colocar ${esc(pendente)}` : `Clique em quem dá lugar a ${esc(pendente)}`}</span>` : aula < 0 ? "" : `<button class="pil" data-sai="1">${I.x}Sair da aula</button><span>${AULAS[aula].nome}</span>${!tocando && at === S.passos.length - 1 && aula < AULAS.length - 1 ? `<button class="pil ac" data-prox="1">Próxima aula</button>` : ""}`;
};
// O passo a passo só ocupa espaço quando a pessoa abre, ou durante uma aula.
const mostraLance = v => { lanceAb = v; if (!v && (tocando || pausa)) { para(); pinta(false); } pintaLance(); };
const pintaLance = () => {
  const n = S.passos.length, ab = lanceAb || aula >= 0, B = $("abreLance");
  $("lance").hidden = !ab; $("lance").classList.toggle("um", n < 2); $("palco").classList.toggle("comlance", ab); $("palco").classList.toggle("emaula", aula >= 0);
  B.hidden = aula >= 0; B.setAttribute("aria-expanded", ab); B.setAttribute("aria-label", n > 1 ? `Passo a passo, ${n} passos` : "Criar passo a passo"); B.title = B.getAttribute("aria-label");
  B.innerHTML = `${I.passos}<span class="t">${n > 1 ? "Passo a passo" : "Criar passo a passo"}</span>${n > 1 ? `<b>${n}</b>` : ""}`;
  $("fechaLance").hidden = aula >= 0;
  $("tocar").innerHTML = `<svg viewBox="0 0 24 24">${tocando ? '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' : '<path d="M7 3.5v17L21 12z"/>'}</svg>`;
  $("tocar").setAttribute("aria-label", tocando ? "Pausar" : pausa ? "Continuar" : "Assistir ao lance");
  if (document.activeElement !== $("leg") || tocando) $("leg").value = passo().t;
  $("qual").innerHTML = aula >= 0 ? `<b>${AULAS[aula].nome}</b><span>Passo ${at+1} de ${n}</span>` : `<b>Passo ${at+1}</b><span>${n > 1 ? `de ${n}` : "Só um por enquanto"}</span>`;
  $("nums").innerHTML = S.passos.map((_, i) => `<button data-n="${i}" class="${i < at ? "foi" : ""}" ${i === at ? 'aria-current="step"' : ""} aria-label="Passo ${i+1}">${i+1}</button>`).join("");
  enche(); const b = $("nums").children[at]; if (b) $("nums").scrollLeft = b.offsetLeft - $("nums").offsetLeft - 80;
  $("menosP").disabled = S.passos.length < 2; $("vel").textContent = vel === 1 ? "1x" : "0,5x"; $("vel").setAttribute("aria-pressed", vel !== 1);
  if (ab) cabeLeg();
};
// A letra da legenda diminui só quando o texto não cabe.
const cabeLeg = () => { const l = $("leg"), c = $("legenda").classList, passa = () => l.scrollHeight > l.clientHeight + 3; c.remove("longa", "muito"); if (passa()) { c.add("longa"); if (passa()) c.add("muito"); } };

/* ---------- painel ---------- */
const mini = (f, c = "#fff", g = "#ffd21f") => `<svg viewBox="0 0 68 62" aria-hidden="true"><path d="M0 61h68M18 61V50h32v11M24 .5a10 10 0 0 0 20 0" fill="none" stroke="#fff" stroke-opacity=".45"/>${f.slots.map((s, i) => `<circle cx="${s.x*.68}" cy="${60 - s.y*1.08}" r="3.7" fill="${i ? c : g}" stroke="#fff" stroke-width="1"/>`).join("")}</svg>`;
// Desenho da formação solto, usado como marca-d'água na capa do painel.
const molde = f => `<svg class="molde" viewBox="0 0 68 58" aria-hidden="true">${f.slots.map(s => `<circle cx="${n1(s.x*.68)}" cy="${n1(56 - s.y*1.04)}" r="3" fill="currentColor"/>`).join("")}</svg>`;
// Onde o time fica em cada fase: faixa cheia num campinho deitado, atacando pra direita.
const miniFase = k => { const [x, w] = { def: [5, 17], equil: [8, 27], ofe: [28, 26] }[k]; return `<svg viewBox="0 0 60 30" aria-hidden="true"><path d="M1 1h58v28H1zM30 1v28M1 9h8v12H1M59 9h-8v12h8" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.4"/><rect x="${x}" y="4.500" width="${w}" height="21" rx="3" fill="currentColor"/></svg>`; };
const miniLance = q => { const P = p => [p[1]*1.05, p[0]*.68].map(n1); return `<svg viewBox="-2 -2 109 72" aria-hidden="true"><path d="M0 0h105v68H0zM52.500 0v68M0 14h16v40H0M105 14H89v40h16" fill="none" stroke="#fff" stroke-opacity=".4"/><circle cx="52.500" cy="34" r="9" fill="none" stroke="#fff" stroke-opacity=".4"/>${q.d.filter(d => d.k !== "zona").map(d => `<path d="M${d.p.map(P).join("L")}" fill="none" stroke="${d.c}" stroke-width="1.8"/>`).join("")}${[1,0].map(t => q.p[t].map(p => `<circle cx="${P(p)[0]}" cy="${P(p)[1]}" r="2.700" fill="${S.times[t].cor}" stroke="#fff" stroke-width=".7"/>`).join("")).join("")}<circle cx="${P(q.b)[0]}" cy="${P(q.b)[1]}" r="1.800" fill="#fff"/></svg>`; };
const seg = (k, ops, v, x = "") => `<div class="seg ${x}">${ops.map(([a, b, st]) => `<button data-${k}="${a}" aria-pressed="${a === v}" ${st || ""}>${b}</button>`).join("")}</div>`;
const kt = c => `style="--k:${c};--kt:${tinta(c)};--esc:${tinta(c) === "#ffffff" ? 16 : 0}%"`;
const pct = v => String(v).replace(".", ",");
const nJ = m => `${m.jogos} ${m.jogos === 1 ? "jogo" : "jogos"}`;
const ORD = { nota: ["Nota", m => m.nota], gols: ["Gols", m => m.gols], assist: ["Assist.", m => m.assist], jogos: ["Jogos", m => m.jogos] };
const ABAS = {
  tatica: ["Tática", () => {
    const T = S.times[lado], f = forma(T.f), s = passo().s[lado], n = emCampo(T);
    const l = filtro === "ini" ? INICIANTE.map(forma) : FORMACOES.filter(x => x.tras === +filtro);
    const [num, ...var_] = f.nome.split(" ");
    return `<div class="capa" ${kt(T.cor)}>` + seg("lado", [[0, esc(CLUBE.nome || "Nosso time"), kt(S.times[0].cor)], [1, "Adversário", kt(S.times[1].cor)]], lado, "time") +
    (n === 11 ? `<div class="rosto">${molde(f)}<h2 class="num">${num}${var_.length ? ` <span>${var_.join(" ")}</span>` : ""}</h2><p>${f.oque}</p></div></div>`
      : `<div class="rosto"><h2>${n ? `${n} de 11 em campo` : lado ? "Sem adversário" : "Campo vazio"}</h2><p>${n ? "Escolha uma formação pra completar os 11." : "Escolha uma formação e os 11 entram de uma vez."}${lado ? "" : " Pra colocar alguém pelo nome, use a aba Elenco."}</p></div></div>`) +
    `${n ? `<h3>Fase do jogo</h3><div class="fases">${Object.entries(FASES).map(([k, v]) => `<button data-fase="${k}" aria-pressed="${k === s.fase}">${miniFase(k)}${v[0].replace("Fase d", "D").replace("Fase o", "O")}</button>`).join("")}</div><p class="p">${FASES[s.fase][1]}</p>` : ""}
    <h3>${n === 11 ? "Trocar formação" : "Escolher formação"}</h3>${seg("filtro", [["ini","Fáceis"],["3","3 atrás"],["4","4 atrás"],["5","5 atrás"]], filtro)}
    <div class="minis">${l.map(x => { const [a, ...b] = x.nome.split(" "); return `<button data-form="${x.nome}" aria-pressed="${n === 11 && x.nome === T.f}">${mini(x, T.cor, corGol(lado))}<b>${a}</b>${b.length ? `<span>${b.join(" ")}</span>` : ""}</button>`; }).join("")}</div>
    ${n === 11 ? `<h3>O que esperar do ${num}</h3><dl class="pc"><div><dt>Ponto forte</dt><dd>${f.bom}</dd></div><div><dt>Cuidado</dt><dd>${f.cuidado}</dd></div></dl>` : ""}
    ${n ? `<h3>Estilo de construção</h3>${seg("bu", [["curto","Passe curto"],["equil","Equilibrado"],["contra","Contra-ataque"]], s.bu)}
    <p class="p">${{curto:"Todo mundo se aproxima pra tocar de pé em pé.",equil:"Mistura passe curto com bola longa.",contra:"Os da frente ficam adiantados esperando a bola longa."}[s.bu]}</p>` : ""}
    <h3>Cor do uniforme</h3><div class="cores">${KITS.map((c, i) => `<button data-kit="${c}" aria-pressed="${c === T.cor}" aria-label="${["Azul","Vermelho","Branco","Preto","Roxo","Laranja","Turquesa","Rosa"][i]}" style="--c:${c}">${camisa(c)}</button>`).join("")}</div>
    ${n ? `<h3>Ajustar o quadro</h3><div class="acoes" style="margin:0"><button class="pil" data-a="arruma">Realinhar o time</button><button class="pil" data-a="espelha">Inverter o lado do lance</button><button class="pil" data-a="esvazia">Tirar todos do campo</button></div>` : ""}`;
  }],
  jogador: ["Jogador", () => {
    if (!sel || sel.t > 1) return `<h2>${emCampo(S.times[0]) + emCampo(S.times[1]) ? "Clique em alguém no campo" : "Ninguém em campo ainda"}</h2><p class="p">Aqui aparece o que a posição faz, quem joga nela e qual função usar.</p>${elenco.length ? `<h3>Ou escolha pelo elenco</h3><div class="chips">${elenco.map(m => `<button data-acha="${esc(m.nome)}">${esc(m.nome)}</button>`).join("")}</div>` : ""}`;
    const T = S.times[sel.t], j = T.j[sel.i], p = POSICOES[j.pos], b = !sel.t && S.bagre === sel.i, m = !sel.t && elenco.find(x => x.nome === j.nome);
    return `<div class="ficha" ${kt(corDe(sel.t, sel.i))}>${camisa(corDe(sel.t, sel.i), j.n)}${b ? `<span class="selo">O bagre</span>` : ""}<h2>${esc(j.nome || p[0])}</h2><p class="p">${j.nome ? `${p[0]}${m && m.pro ? `, ${esc(m.pro)} no jogo` : ""}` : sel.t ? "Adversário" : "Sem dono ainda"}</p></div>
    ${m && m.jogos ? `<div class="nums">${[["Geral",m.geral],["Nota",pct(m.nota)],["Gols",m.gols],["Assist.",m.assist],["Jogos",m.jogos],["Passe",m.passe + "%"],["Desarmes",m.des],["Craque",m.craque]].filter(x => x[1] != null && x[1] !== "undefined%").map(([a, v]) => `<div><b>${esc(v)}</b><span>${a}</span></div>`).join("")}</div>` : ""}
    <div class="acoes">${sel.t ? "" : `<button class="pil ${b ? "" : "am"}" data-a="bagre">${b ? "Tirar o título de bagre" : "Este é o bagre"}</button>`}<button class="pil" data-a="tira" title="Tirar do campo (Delete)">Tirar do campo</button></div>
    <h3>Quem joga aqui</h3>${sel.t || !elenco.length ? "" : `<div class="chips">${elenco.map(x => `<button data-poe="${esc(x.nome)}" aria-pressed="${x.nome === j.nome}">${esc(x.nome)}${(q => q && x.nome !== j.nome ? `<small>${q.pos}</small>` : "")(T.j.find(y => y.nome === x.nome))}</button>`).join("")}</div>${elenco.some(x => x.nome !== j.nome && T.j.some(y => y.nome === x.nome)) ? `<p class="p">A sigla mostra onde a pessoa já joga. Escolher alguém escalado troca os dois de lugar.</p>` : ""}`}
    <div class="duas"><label class="rot">${sel.t || !elenco.length ? "Nome" : "Outro nome"}<input type="text" id="jNome" maxlength="24" value="${m ? "" : esc(j.nome)}" autocomplete="off"></label><label class="rot">Número<input type="number" id="jNum" min="1" max="99" value="${j.n}"></label></div>
    <h3>O que o ${p[0].toLowerCase()} faz</h3><div class="guia"><div><b>Com a bola</b>${p[1]}</div><div><b>Sem a bola</b>${p[2]}</div><div class="nao"><b>Erro de bagre</b>${p[3]}</div></div>
    <h3>Função no FC 27</h3><ul class="lista" style="margin:0">${FUNCOES[j.pos].map(([n, d]) => `<li><button class="it" data-fn="${n}" aria-pressed="${j.fn === n}"><b>${n}</b><span>${d}</span></button></li>`).join("")}</ul>`;
  }],
  aulas: ["Aulas", () => { const v = le("vistas") || []; return `<h2>Do zero ao titular</h2><p class="p">${v.length ? `${v.length} de ${AULAS.length} aulas vistas.` : "Escolha uma aula e ela roda no campo."} Dá pra pausar e mexer nos jogadores no meio.</p><div class="trilha" aria-hidden="true">${AULAS.map((_, i) => `<i class="${i === aula ? "agora" : v.includes(i) ? "foi" : ""}"></i>`).join("")}</div><ol class="lista">${AULAS.map((a, i) => { const q = montaAula(i).passos; return `<li><button class="it au" data-aula="${i}" aria-pressed="${i === aula}"><span class="tela">${miniLance(q.find(x => x.d.some(d => d.k !== "zona")) || q[q.length-1])}<em>${v.includes(i) ? "Vista" : `${q.length} passos`}</em></span><span class="tx"><b>${i+1}. ${a.nome}</b><span>${a.sobre}</span></span></button></li>`; }).join("")}</ol>`; }],
  elenco: ["Elenco", () => {
    const c = CLUBE.campanha, top = k => [...elenco].sort((a, b) => (b[k]||0) - (a[k]||0))[0], temN = elenco.some(m => m.jogos), l = temN ? [...elenco].sort((a, b) => (ORD[ordem][1](b)||0) - (ORD[ordem][1](a)||0)) : elenco;
    return `<div class="capa so" ${kt(S.times[0].cor)}><div class="rosto"><h2 class="num">${esc(CLUBE.nome)}</h2><p>${c.v + c.e + c.d} jogos na campanha</p></div></div><div class="camp" role="img" aria-label="${c.v} vitórias, ${c.e} empates, ${c.d} derrotas"><i style="flex:${c.v};background:#3fbf5a"></i><i style="flex:${c.e};background:#8d9a94"></i><i style="flex:${c.d};background:#e5483d"></i></div><div><span>${c.v} vitórias</span><span>${c.e} empates</span><span>${c.d} derrotas</span></div>
    ${temN ? `<div class="topo3">${[["Artilheiro","gols"],["Garçom","assist"],["Melhor nota","nota"]].map(([t, k]) => `<div><span>${t}</span><b>${pct(top(k)[k])}</b><em>${esc(top(k).nome).replace(/_/g, "_<wbr>")}</em></div>`).join("")}</div>` : ""}
    <h3>${pendente ? `Agora clique no campo` : "Clique num nome e depois no campo"}</h3>
    <div class="acoes" style="margin:0 0 14px"><button class="pil ac" data-a="escala">Escalar automático</button><button class="pil" data-a="limpaN">Tirar os nomes</button></div>
    ${temN ? seg("ordem", Object.entries(ORD).map(([k, v]) => [k, v[0]]), ordem) : ""}
    <ul class="lista">${l.map(m => { const j = S.times[0].j.find(x => x.nome === m.nome); return `<li><button class="it memb${j ? " joga" : ""}" data-m="${esc(m.nome)}" aria-pressed="${pendente === m.nome}" style="--v:${temN ? r1(100 * (ORD[ordem][1](m) || 0) / (ORD[ordem][1](l[0]) || 1)) : 0}%"><span class="ger" aria-label="Geral">${esc(m.geral || "")}</span><span style="font-size:inherit"><b>${esc(m.nome)}</b><span>${j ? `Escalado de ${j.pos}` : "No banco"}${m.jogos ? `, ${nJ(m)}` : ""}</span></span>${temN ? `<span class="val">${pct(ORD[ordem][1](m) ?? "")}</span>` : ""}</button></li>`; }).join("")}</ul>
    <h3>Escalação salva</h3><p class="p">${padrao ? "O quadro abre sempre vazio. Coloque a sua com um clique." : "Monte o time uma vez, salve e depois coloque com um clique."}</p><div class="acoes" style="margin-top:10px">${padrao ? `<button class="pil ac" data-a="usaPadrao">Colocar a salva</button>` : ""}<button class="pil" data-a="padrao">${padrao ? "Salvar a atual no lugar" : "Salvar a atual"}</button></div>
    <details><summary>Atualizar estatísticas</summary><p class="p" style="margin:0">Abra os <a href="https://proclubs.ea.com/api/fc/members/stats?platform=common-gen5&clubId=${CLUBE.id}" target="_blank" rel="noopener">dados do clube na EA</a>, copie a página toda e cole aqui. Também aceita só nomes, um por linha.</p><textarea class="cx" id="cola" rows="3" aria-label="Dados da EA ou nomes"></textarea><div class="acoes"><button class="pil ac" data-a="importa">Atualizar elenco</button><a class="pil" href="https://proclubstracker.com/club/${CLUBE.id}?platform=common-gen5&div=6" target="_blank" rel="noopener">Abrir tracker</a></div></details>
    <p class="p" style="margin-top:14px">Números de ${esc(le("elencoData") || CLUBE.atualizado)}, da EA e do Pro Clubs Tracker.</p>`; }],
  dic: ["Gírias", () => `<h2>Pra entender a gritaria no chat</h2><dl class="girias">${DICIONARIO.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
    <h3>Botões que importam</h3>${seg("ctrl", [[0,"PlayStation"],[1,"Xbox"]], ctrl)}
    ${CONTROLES.map(([t, l]) => `<table><thead><tr><th>${t}</th><th>Botão</th></tr></thead><tbody>${l.map(x => `<tr><td>${x[0]}</td><td>${x[1+ctrl].split(" + ").map(k => `<kbd>${k}</kbd>`).join(" + ")}</td></tr>`).join("")}</tbody></table>`).join("")}<p class="p">Controles padrão. Se você mudou nas opções, vale o seu.</p>`],
};
const pintaPainel = () => {
  const ab = gaveta.matches ? app.classList.contains("gaveta") : !app.classList.contains("foco");
  $("abas").innerHTML = Object.entries(ABAS).map(([k, [n]]) => `<button role="tab" data-aba="${k}" aria-selected="${ab && k === aba}">${I[k]}${n}</button>`).join("");
  const p = $("painel"), y = p.dataset.a === aba ? p.scrollTop : 0, f = p.contains(document.activeElement) ? document.activeElement : null;
  const id = f?.id, ch = f && !id && Object.entries(f.dataset)[0];
  const cola = p.dataset.a === aba && $("cola"), det = cola && [cola.closest("details").open, cola.value];
  p.innerHTML = ABAS[aba][1](); if (det) { $("cola").closest("details").open = det[0]; $("cola").value = det[1]; } p.dataset.a = aba; p.scrollTop = y;
  if (id) $(id)?.focus({ preventScroll: true }); else if (ch) [...p.querySelectorAll(`[data-${ch[0]}]`)].find(e => e.dataset[ch[0]] === ch[1])?.focus({ preventScroll: true });
};
const recolhe = v => { app.classList.toggle("foco", v); const b = $("foco"); b.setAttribute("aria-expanded", !v); b.setAttribute("aria-label", v ? "Abrir painel" : "Recolher painel"); b.title = `${v ? "Abrir" : "Recolher"} painel (F)`; };
const trocaFoco = () => { recolhe(!app.classList.contains("foco")); pintaPainel(); pintaBarras(); pintaLance(); };
const larga = () => { if (!pendente) return; pendente = null; pintaPainel(); pintaBarras(); };
const vaiPara = (k, abre = true) => { if (k !== "elenco") pendente = null; aba = k; app.classList.toggle("gaveta", abre); if (abre) recolhe(false); pintaPainel(); pintaBarras(); pintaLance(); };
const fechaFolha = () => { if (!app.classList.contains("gaveta")) return; app.classList.remove("gaveta"); pintaPainel(); pintaBarras(); pintaLance(); };
const pinta = (tudo = true) => { if (sel && sel.t < 2 && S.times[sel.t].j[sel.i].fora) sel = null; pintaCampo(); pintaBarras(); pintaLance(); if (tudo) pintaPainel(); };

/* ---------- animação ---------- */
const para = () => { if (pausa) pausa = vista = null; if (desl) { cancelAnimationFrame(desl.raf); desl = vista = null; } if (!tocando) return; cancelAnimationFrame(tocando.raf); clearTimeout(tocando.t); tocando = null; vista = null; };
const mix = (a, b, k) => [a[0] + (b[0]-a[0])*k, a[1] + (b[1]-a[1])*k];
const metros = (a, b) => Math.hypot((a[0]-b[0])*.68, (a[1]-b[1])*1.05);
const macio = u => u < .5 ? 2*u*u : 1 - ((-2*u+2)**2)/2;
// Se há uma corrida desenhada saindo de alguém e chegando no próximo lugar dele, ele corre por cima da linha.
const trajeto = (A, B, d) => {
  if (!d) return k => mix(A, B, k);
  const l = d.p, s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i-1] + metros(l[i-1], l[i])); const T = s[s.length-1] || 1;
  const em = k => { const x = k * T; let i = 1; while (i < l.length - 1 && s[i] < x) i++; return mix(l[i-1], l[i], (x - s[i-1]) / (s[i] - s[i-1] || 1)); };
  return k => { const c = em(k), r = mix(l[0], l[l.length-1], k), m = mix(A, B, k); return [m[0]+c[0]-r[0], m[1]+c[1]-r[1]]; };
};
const trajetos = (A, B) => {
  const dono = {}, curvas = A.d.filter(d => ["corrida","caneta"].includes(d.k) && d.p.length > 2);
  const serve = (d, a, b) => metros(d.p[0], a) < 6 && metros(d.p[d.p.length-1], b) < 8 && metros(a, b) > 3 ? metros(d.p[0], a) : 99;
  for (const d of curvas) { let m = 99, k = null; for (const t of adv ? [0,1] : [0]) A.p[t].forEach((a, i) => { const z = S.times[t].j[i].fora ? 99 : serve(d, a, B.p[t][i]); if (z < m) { m = z; k = `${t}-${i}`; } }); if (k) dono[k] = d; }
  return { p: [0,1].map(t => A.p[t].map((a, i) => trajeto(a, B.p[t][i], dono[`${t}-${i}`]))), b: trajeto(A.b, B.b, curvas.find(d => serve(d, A.b, B.b) < 99)) };
};
const ergue = () => { if (vista?.alt) $("gJog").querySelector(".alto").setAttribute("transform", `translate(0 ${n1(-vista.alt)}) scale(${(1 + vista.alt / R() * .115).toFixed(3)})`); };
const rastro = (l, forca) => {
  let s = ""; const r = R() * .5;
  for (let i = 1; i < l.length; i++) { const u = i / l.length; s += `<path d="M${l[i-1].map(n1)}L${l[i].map(n1)}" stroke="#fff" stroke-opacity="${(u*.5*forca).toFixed(2)}" stroke-width="${n1(r*1.7*u)}" stroke-linecap="round"/>`; }
  $("gRas").innerHTML = s;
};
const vai = (n, fim, desde = 0) => {
  const A = passo(), B = S.passos[n], dur = semMov.matches ? 0 : 1150 / vel, t0 = performance.now() - desde * dur, cam = trajetos(A, B), longe = metros(A.b, B.b), voa = lim((longe - 18) / 40, 0, 1);
  tocando.pts = []; tocando.ms = 0;
  const q = agora => {
    if (!tocando) return;
    const u = dur ? lim((agora - t0) / dur, 0, 1) : 1, k = macio(u), kb = Math.min(1, k*1.25);
    const alt = Math.sin(Math.PI * kb) * voa * R() * 2.6;
    vista = { b: cam.b(kb), p: cam.p.map(l => l.map(f => f(k))), alt, u, n }; const pts = tocando.pts;
    moveDom(); ergue(); $("gDes").style.opacity = lim(1 - u*2.4, 0, 1);
    const [x, y] = xy(vista.b);
    if (longe > 4) { pts.push([x, y - alt * Math.sqrt(zoom(vista.b))]); if (pts.length > 14) pts.shift(); rastro(pts, 1 - lim((u - .8) * 5, 0, 1)); }
    if (u < 1) tocando.raf = requestAnimationFrame(q); else { vista = null; at = n; revela = true; pintaCampo(); pintaLance(); entraLeg(); fim(); }
  };
  tocando.raf = requestAnimationFrame(q);
};
// Mudança de formação ou de fase: o time caminha até o novo lugar. Quem estava fora entra correndo pela lateral.
const desliza = fn => {
  para(); const A = clone(passo()), J = S.times.map(t => clone(t.j)); muda(fn); if (semMov.matches) return;
  const B = passo(), de = [0,1].map(t => S.times[t].j.map((j, i) => { const k = j.nome ? J[t].findIndex(x => x.nome === j.nome) : -1, m = k < 0 ? i : k; return J[t][m].fora ? null : A.p[t][m]; }));
  const entra = [0,1].some(t => S.times[t].j.some((j, i) => !j.fora && !de[t][i])), dur = entra ? 620 : 520, t0 = performance.now();
  const quadroEm = ms => ({ b: B.b, p: [0,1].map(t => B.p[t].map((b, i) => { const a = de[t][i]; return mix(a || [-5, 50], b, 1 - (1 - lim((ms - (a ? 0 : (10 - i) * 26)) / dur, 0, 1)) ** 3); })) });
  desl = { entra }; if (entra) $("gNom").classList.add("espera");
  const q = agora => {
    if (!desl) return; const ms = agora - t0;
    if (ms >= dur + (entra ? 260 : 0)) { desl = vista = null; $("gNom").classList.remove("espera"); pintaCampo(); return; }
    vista = quadroEm(Math.max(0, ms)); moveDom(); desl.raf = requestAnimationFrame(q);
  };
  q(t0);
};
const entraLeg = () => { if (!semMov.matches) $("leg").animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" }); };
// No quadro da pessoa o play já sai mexendo: quem está explicando é ela. Na aula dá tempo de ler.
const enche = () => { const c = $("nums").children[at]; if (!tocando?.ms || !c) return; c.style.setProperty("--t", tocando.ms + "ms"); c.style.setProperty("--d", tocando.ini - performance.now() + "ms"); c.classList.add("corre"); };
const segue = espera => { if (!tocando) return; const ms = espera || Math.max(1500, passo().t.length * 48) / vel; Object.assign(tocando, { ms, ini: performance.now() }); enche(); tocando.t = setTimeout(() => { if (at >= S.passos.length - 1) { para(); if (aula >= 0) { const v = le("vistas") || []; if (!v.includes(aula)) guarda("vistas", [...v, aula]); } pinta(aula >= 0); } else vai(at + 1, () => segue()); }, ms); };
// Pausar no meio da corrida congela a cena. O play continua dali; mexer em alguém volta pro começo do passo.
const toca = () => { if (tocando) { const v = vista; para(); if (v?.u) { vista = v; pausa = v; } pinta(false); return; } if (pausa) { const { n, u } = pausa; pausa = null; tocando = {}; pinta(false); return vai(n, () => segue(), u); } if (S.passos.length < 2) { avisa("Crie um segundo passo pra ter movimento."); mostraLance(true); return; } if (aula < 0) lanceAb = true; if (at === S.passos.length - 1) at = 0; tocando = {}; pinta(false); segue(aula < 0 ? 350 : 0); };

/* ---------- aulas ---------- */
const montaAula = i => {
  const a = AULAS[i], cs = (reserva?.S || S).times.map(t => t.cor);
  const s = { v: 1, times: [time(PRINCIPAL, cs[0]), time("4-4-2", cs[1])], passos: [], bagre: -1, imp: !!a.imp };
  let base = novoPasso(PRINCIPAL, "4-4-2");
  a.passos.forEach(p => { base = clone(base); base.t = p.t; if (p.bola) base.b = p.bola; Object.entries(p.n || {}).forEach(([k, v]) => base.p[0][k] = v); Object.entries(p.e || {}).forEach(([k, v]) => base.p[1][k] = v); base.hl = p.hl || []; base.d = (p.d || []).map(([k, ...q]) => ({ k, c: k === "passe" ? "#ffffff" : "#ffd21f", p: q })); s.passos.push(base); });
  return s;
};
const abreAula = i => {
  para(); if (aula < 0) reserva = { S: clone(S), at, ant: [...ant], prox: [...prox] };
  S = montaAula(i); aula = i; ant.length = prox.length = 0;
  at = 0; sel = null; adv = true; fer = "mover"; pendente = null; app.classList.remove("gaveta"); tocando = {}; revela = true; pinta(); entraLeg(); segue();
};
const fechaAula = () => { para(); if (reserva) { S = reserva.S; at = reserva.at; ant.splice(0, Infinity, ...reserva.ant); prox.splice(0, Infinity, ...reserva.prox); } reserva = null; aula = -1; pinta(); };

/* ---------- elenco ---------- */
const GRUPO = { goalkeeper: "G", defender: "D", midfielder: "M", forward: "A" };
const PROPOS = ["GOL","ZAG","ADD","LD","ZAG","ZAG","ZAG","LE","ADE","VOL","VOL","VOL","MD","MC","MC","MC","ME","MEI","MEI","MEI","SA","SA","SA","PD","ATA","ATA","ATA","PE"];
const leElenco = txt => {
  txt = txt.trim(); if (!txt) return [];
  if (/^[\[{]/.test(txt)) {
    const o = JSON.parse(txt), l = Array.isArray(o) ? o : o.members || Object.values(o).find(Array.isArray) || [], n = v => +v || 0;
    return l.map(m => ({ nome: String(m.name ?? "").slice(0, 24), pro: String(m.proName ?? "").slice(0, 24), pos: PROPOS[+m.proPos] || "", g: GRUPO[m.favoritePosition] || "", geral: n(m.proOverall), jogos: n(m.gamesPlayed), gols: n(m.goals), assist: n(m.assists), nota: n(m.ratingAve), passe: n(m.passSuccessRate), des: n(m.tacklesMade), craque: n(m.manOfTheMatch) })).filter(m => m.nome);
  }
  return txt.split(/\n|;/).map(s => s.trim().slice(0, 24)).filter(Boolean).map(nome => ({ nome }));
};
// Lista só de nomes, ou salva em versão antiga, não tem tudo: completa com o que veio no app.
const completa = l => { const por = Object.fromEntries(leElenco(JSON.stringify(CLUBE)).map(m => [m.nome, m])), vi = new Set(); return l.filter(m => !vi.has(m.nome) && vi.add(m.nome)).map(m => ({ ...por[m.nome], ...m, pos: m.g != null ? m.pos : por[m.nome]?.pos || "" })); };
const setor = p => p === "GOL" ? "G" : ["ZAG","LD","LE","ADD","ADE"].includes(p) ? "D" : ["ATA","SA","PD","PE"].includes(p) ? "A" : "M";
// Primeiro quem joga exatamente na posição, depois no setor, e o resto nas vagas da frente pra trás.
const escala = () => {
  const T = S.times[0], J = T.j, b = poe(0, T.f); J.forEach((j, i) => { j.nome = ""; if (j.fora) { delete j.fora; S.passos.forEach(q => q.p[0][i] = [...b[i]]); } });
  let r = [...elenco].sort((a, b) => (b.jogos||0) - (a.jogos||0)).slice(0, 11);
  for (const ok of [(j, m) => j.pos === m.pos, (j, m) => setor(j.pos) === m.g, () => true]) r = r.filter(m => { const v = [...J].reverse().find(j => !j.nome && ok(j, m)); if (v) v.nome = m.nome; return !v; });
};
// Na troca de formação cada um (e o título de bagre) vai pra vaga mais parecida com a que tinha.
const LADO = { LD: 1, ADD: 1, MD: 1, PD: 1, LE: -1, ADE: -1, ME: -1, PE: -1 };
const trocaForma = (t, nome) => {
  const T = S.times[t], nv = forma(nome).slots, pad = nums(nv), dono = Array(11).fill(null);
  let r = T.j.map((j, i) => ({ ...j, i, bg: !t && S.bagre === i })).filter(j => j.nome || j.bg);
  const cabe = [(p, j) => p === j.pos, (p, j) => setor(p) === setor(j.pos) && LADO[p] === LADO[j.pos], (p, j) => LADO[p] && LADO[p] === LADO[j.pos], (p, j) => setor(p) === setor(j.pos), p => p !== "GOL", () => true];
  for (const ok of cabe) r = r.filter(j => { const v = nv.findIndex((p, i) => !dono[i] && ok(p.pos, j)); if (v >= 0) dono[v] = j; return v < 0; });
  const usados = new Set(dono.filter(j => j?.nome).map(j => j.n));
  T.f = nome; T.j = nv.map((p, i) => { const d = dono[i]; if (d?.nome) return { pos: p.pos, n: d.n, nome: d.nome, fn: d.pos === p.pos ? d.fn : "" }; let n = pad[i]; while (usados.has(n)) n = n < 12 ? 12 : n + 1; usados.add(n); return { pos: p.pos, n, nome: "", fn: "" }; });
  if (!t && S.bagre >= 0) S.bagre = dono.findIndex(j => j?.bg);
  if (sel?.t === t) sel = null;
};
// Escalação que a pessoa guardou pra colocar com um clique. Nunca entra sozinha.
let padrao = null;
const guardaPadrao = () => { padrao = clone({ v: 1, times: S.times, passos: [{ ...passo(), t: "", d: [], hl: [] }], bagre: S.bagre }); guarda("padrao", padrao); };
const usaPadrao = () => { const P = clone(padrao), q0 = P.passos[0]; S.times[0] = P.times[0]; S.bagre = P.bagre; S.passos.forEach(q => { q.p[0] = clone(q0.p[0]); q.s[0] = { ...q0.s[0] }; }); };
// Quem entra clicando no campo ocupa a vaga livre mais perto do clique, e com ela a posição.
const coloca = (p, nome) => {
  const T = S.times[0], ja = T.j.findIndex(j => j.nome === nome);
  if (ja >= 0) { muda(() => passo().p[0][ja] = p); return true; }
  const b = poe(0, T.f), d = i => Math.hypot((b[i][0] - p[0]) * .65, b[i][1] - p[1]);
  const i = T.j.map((j, k) => j.fora ? k : -1).filter(k => k >= 0).sort((x, y) => d(x) - d(y))[0];
  if (i == null) { avisa("Já tem 11 em campo. Clique em quem vai dar o lugar."); return false; }
  muda(() => { delete T.j[i].fora; T.j[i].nome = nome; S.passos.forEach(q => q.p[0][i] = [...p]); });
  return true;
};
const tira = (t, i) => { const j = S.times[t].j[i]; j.fora = true; j.nome = j.fn = ""; if (!t && S.bagre === i) S.bagre = -1; };
// Quem já estava na vaga troca de lugar com quem chega.
const escalaEm = (nome, i) => {
  const J = S.times[0].j, k = J.findIndex(j => j.nome === nome);
  if (k >= 0) { if (S.bagre === k) S.bagre = i; else if (S.bagre === i && J[i].nome) S.bagre = k; J[k].nome = J[i].nome; }
  J[i].nome = nome;
};

/* ---------- eventos do campo ---------- */
const ponto = e => { const m = camp.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return inv(p.x, p.y).map(v => r1(lim(v, 0, 100))); };
const poeEm = (t, i, p) => { if (t === 2) passo().b = p; else passo().p[t][i] = p; };
const escolhe = (t, i) => {
  if (t === 2) return;
  if (pendente && t === 0) { const n = pendente; pendente = null; sel = { t, i }; muda(() => escalaEm(n, i)); avisa(`${n} escalado`); return; }
  sel = { t, i }; lado = t; aba = "jogador"; app.classList.add("gaveta"); pinta();
};
let arr = null, porMouse = false, apertado = false;
addEventListener("pointerdown", () => porMouse = apertado = true, true);
for (const f of ["pointerup","pointercancel"]) addEventListener(f, () => apertado = false, true);
addEventListener("keydown", e => { if (e.key === "Tab") porMouse = false; }, true);
// Trocar o painel no meio de um clique engoliria o clique: espera o botão do mouse soltar.
const depoisDoClique = fn => apertado ? addEventListener("pointerup", () => setTimeout(fn), { once: true }) : fn();
camp.addEventListener("pointerdown", e => {
  if (e.button || arr) return;
  if (tocando || desl || pausa) { para(); pinta(false); }
  const alvo = document.elementFromPoint(e.clientX, e.clientY), g = alvo?.closest?.("[data-p]"), d = alvo?.closest?.("[data-d]");
  if (fer === "apagar") { if (d) muda(() => passo().d.splice(+d.dataset.d, 1), false); return; }
  if (fer === "mover") {
    if (!g && pendente) { e.preventDefault(); const n = pendente; pendente = null; if (!coloca(ponto(e), n)) pendente = n; pinta(); return; }
    if (!g) { if (sel) { sel = null; pinta(aba === "jogador"); } return; }
    const [t, i] = g.dataset.p.split("-").map(Number), p = ponto(e), o = posDe(t, i);
    arr = { t, i, dx: o[0]-p[0], dy: o[1]-p[1], x: e.clientX, y: e.clientY, foi: false };
  } else arr = { des: { k: fer, c: cor, e: linhaDe[fer], p: [ponto(e)] } };
  arr.id = e.pointerId; camp.setPointerCapture(e.pointerId); if (!g || arr.des) e.preventDefault();
});
camp.addEventListener("pointermove", e => {
  if (!arr || e.pointerId !== arr.id) return;
  const p = ponto(e);
  if (arr.des) {
    const l = arr.des.p, u = l[l.length-1];
    if (["passe","zona"].includes(arr.des.k)) l[1] = p; else if (Math.hypot(p[0]-u[0], (p[1]-u[1])*1.5) > 1.6 && l.length < 200) l.push(p);
    if (l.length > 1) $("gNovo").innerHTML = svgDes(arr.des, -1); return;
  }
  if (!arr.foi) { if (Math.hypot(e.clientX-arr.x, e.clientY-arr.y) < 4) return; arr.foi = true; marca(); }
  poeEm(arr.t, arr.i, [r1(lim(p[0]+arr.dx, 0, 100)), r1(lim(p[1]+arr.dy, 0, 100))]); moveDom();
});
// Sem isto o celular rola a página em vez de mover o jogador.
camp.addEventListener("touchstart", e => { if (e.target.closest("[data-p]") || !["mover","apagar"].includes(fer)) e.preventDefault(); }, { passive: false });
const solta = e => {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null; $("gNovo").innerHTML = "";
  if (a.des) { const l = a.des.p, u = l[l.length-1]; if (e.type === "pointerup" && l.length > 1 && Math.hypot(u[0]-l[0][0], u[1]-l[0][1]) + (a.des.k === "caneta" ? l.length : 0) > 2) muda(() => passo().d.push(a.des), false); return; }
  if (a.foi) pinta(false); else if (e.type === "pointerup") escolhe(a.t, a.i);
};
camp.addEventListener("pointerup", solta); camp.addEventListener("pointercancel", solta);
let ultSeta = 0;
camp.addEventListener("keydown", e => {
  const g = e.target.closest("[data-p]"); if (!g) return; const [t, i] = g.dataset.p.split("-").map(Number);
  const v = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0] }[e.key];
  if (v) { e.preventDefault(); para(); if (e.timeStamp - ultSeta > 900) marca(); ultSeta = e.timeStamp; const [X, Y] = xy(posDe(t, i)), k = e.shiftKey ? 30 : 8; poeEm(t, i, inv(X+v[0]*k, Y+v[1]*k).map(n => r1(lim(n)))); pinta(false); }
  else if (e.key === "Enter" || (e.key === " " && !porMouse)) { e.preventDefault(); escolhe(t, i); }
});

/* ---------- eventos da interface ---------- */
const clica = (id, fn) => $(id).addEventListener("click", e => { const b = e.target.closest("button"); if (b) fn(b.dataset, b); });
clica("fer", d => { if (d.limpa) return muda(() => passo().d = [], false); fer = d.f; if (fer !== "mover") larga(); pintaBarras(); pintaLance(); });
clica("corl", d => { if (d.e) linhaDe[fer] = d.e; else cor = d.c; pintaBarras(); });
// Enquanto o seletor de cor está aberto a barra não pode ser refeita, senão ele fecha.
$("corl").addEventListener("input", e => { if (e.target.id !== "outraCor") return; cor = outra = e.target.value; const l = e.target.parentElement; l.classList.add("on"); l.style.setProperty("--c", cor); $("corl").querySelectorAll("[data-c]").forEach(b => b.setAttribute("aria-pressed", "false")); });
// Clicar em "outra cor" já volta pra última escolhida.
$("corl").addEventListener("click", e => { if (e.target.id === "outraCor" && cor !== outra) e.target.dispatchEvent(new Event("input", { bubbles: true })); });
clica("ver", d => { if (d.v === "nomes") nomes = !nomes; if (d.v === "adv") { if (!emCampo(S.times[1])) { lado = 1; adv = true; vaiPara("tatica"); return avisa("Escolha a formação do adversário."); } adv = !adv; if (!adv) S.imp = false; } if (d.v === "imp") { S.imp = !S.imp; if (S.imp) adv = true; } if (d.v === "vert") { vert = !pe; emPe(); montaCampo(); } pinta(false); });
clica("placar", d => { const mesmo = aba === "tatica" && lado === +d.t; lado = +d.t; vaiPara("tatica", !(gaveta.matches && mesmo && app.classList.contains("gaveta"))); });
clica("modo", d => d.larga ? larga() : d.sai ? fechaAula() : abreAula(aula + 1));
clica("abas", d => !gaveta.matches && d.aba === aba && !app.classList.contains("foco") ? trocaFoco() : vaiPara(d.aba, !(gaveta.matches && d.aba === aba && app.classList.contains("gaveta"))));
$("veu").onclick = $("puxa").onclick = fechaFolha;
$("vel").onclick = () => { vel = vel === 1 ? .5 : 1; pintaLance(); };
$("foco").onclick = trocaFoco;
// Esvazia tudo: jogadores, adversário, desenhos e passos. Numa aula, volta a aula ao original.
$("reseta").onclick = () => {
  if (aula >= 0) { para(); S = montaAula(aula); at = 0; ant.length = prox.length = 0; pinta(); return avisa("Aula de volta ao começo"); }
  pendente = null;
  muda(() => { S = inicial(); at = 0; sel = null; fer = "mover"; lado = 0; nomes = adv = true; lanceAb = false; if (aba === "jogador") aba = "tatica"; });
  avisa("Campo limpo", () => anda(ant, prox));
};
clica("nums", d => { para(); at = +d.n; revela = true; pinta(); entraLeg(); });
$("tocar").onclick = toca;
$("abreLance").onclick = () => { mostraLance(!lanceAb); if (lanceAb) $("leg").focus({ preventScroll: true }); };
$("fechaLance").onclick = () => { mostraLance(false); $("abreLance").focus({ preventScroll: true }); };
$("maisP").onclick = () => { if (S.passos.length >= 30) return avisa("O limite é de 30 passos por quadro."); muda(() => { const c = clone(passo()); c.t = ""; c.d = []; c.hl = []; S.passos.splice(++at, 0, c); }); avisa(`Passo ${at+1} criado. Mova os jogadores pra onde eles vão.`); };
$("menosP").onclick = () => { if (S.passos.length > 1) muda(() => { S.passos.splice(at, 1); at = Math.min(at, S.passos.length - 1); }); };
$("leg").addEventListener("focus", () => { if (tocando) { para(); pinta(false); } });
let legM = false; $("leg").addEventListener("input", e => { if (!legM) { marca(); legM = true; } passo().t = e.target.value.slice(0, 300); $("desfaz").disabled = false; $("refaz").disabled = true; cabeLeg(); });
$("leg").addEventListener("blur", () => legM = false);
$("desfaz").onclick = () => anda(ant, prox); $("refaz").onclick = () => anda(prox, ant);
addEventListener("keydown", e => {
  if (e.defaultPrevented || $("dlg").open || e.target.matches?.("textarea,select,input:not([type=color])")) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? anda(prox, ant) : anda(ant, prox); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (FERS[+e.key - 1]) { fer = FERS[+e.key - 1][0]; if (fer !== "mover") larga(); pintaBarras(); pintaLance(); }
  else if ((e.key === "Delete" || e.key === "Backspace") && sel && sel.t < 2) { e.preventDefault(); tiraSel(); }
  else if (e.key === "Escape") { if (app.classList.contains("gaveta") && gaveta.matches) fechaFolha(); fer = "mover"; larga(); pintaBarras(); pintaLance(); }
  else if (e.key.toLowerCase() === "f" && !gaveta.matches) trocaFoco();
  else if (e.key === " " && !e.target.closest?.("button,a,summary,[type=color]")) { e.preventDefault(); toca(); }
});
const tiraSel = () => { const { t, i } = sel, n = S.times[t].j[i].nome; muda(() => { tira(t, i); sel = null; }); avisa(`${n || "Jogador"} fora do campo`, () => anda(ant, prox)); };
// Dois times no mesmo campo: quem cairia em cima de um rival procura o lugar livre mais perto, sem trocar de fase.
const abreEspaco = (q, t) => {
  if (!adv) return;
  const J = S.times[t].j, eu = q.p[t], casa = clone(eu), ofe = q.s[t].fase === "ofe";
  const rivais = q.p[1-t].filter((_, i) => !S.times[1-t].j[i].fora);
  const falta = (p, o, min) => Math.max(0, min - Math.hypot((p[0] - o[0]) * .68, (p[1] - o[1]) * 1.05));   // em metros
  const aperto = (p, i) => { let z = 0; for (const o of rivais) z += falta(p, o, 7.3) ** 3; eu.forEach((o, k) => { if (k !== i && !J[k].fora) z += falta(p, o, 6) ** 3; }); return z; };
  for (let n = 0; n < 6; n++) {
    let mudou = false;
    eu.forEach((p, i) => {
      if (J[i].fora || !aperto(p, i)) return;
      let m = p, mz = Infinity;
      for (let dx = -18; dx <= 18; dx += 1.5) for (const dy of i ? [0, -2.5, 2.5] : [0]) {
        const c = [lim(casa[i][0] + dx, 4, 96), casa[i][1] + dy], y = mundo(t, c)[1]; if (ofe && i && dy && (y < 51 || y > 83)) continue;
        const z = aperto(c, i) + dx * dx * .05 + dy * dy * .3; if (z < mz - 1e-6) { mz = z; m = c; }
      }
      if (m[0] !== p[0] || m[1] !== p[1]) { eu[i] = m.map(r1); mudou = true; }
    });
    if (!mudou) break;
  }
};
const arma = (q, t, fase, bu) => { q.p[t] = poe(t, S.times[t].f, fase, bu); q.s[t] = { fase, bu }; abreEspaco(q, t); };
const mudaEstilo = (q, bu) => { // desloca o time preservando o que foi mexido à mão
  const { fase, bu: era } = q.s[lado], b = forma(S.times[lado].f).slots;
  q.p[lado] = q.p[lado].map((p, i) => { const [x, y] = mundo(lado, p), a = ajuste(b[i], i, fase, era), n = ajuste(b[i], i, fase, bu); return mundo(lado, [x+n[0]-a[0], y+n[1]-a[1]]).map(v => r1(lim(v, 1, 99))); });
  q.s[lado].bu = bu;
};
clica("painel", d => {
  const s = passo().s[lado];
  if (d.lado) { lado = +d.lado; pintaPainel(); }
  else if (d.filtro) { filtro = d.filtro; pintaPainel(); }
  else if (d.ordem) { ordem = d.ordem; pintaPainel(); }
  else if (d.acha) { const i = S.times[0].j.findIndex(j => j.nome === d.acha); if (i < 0) { pendente = d.acha; fer = "mover"; aba = "elenco"; pintaPainel(); pintaBarras(); } else { sel = { t: 0, i }; pinta(); } }
  else if (d.poe) muda(() => { const j = S.times[0].j[sel.i]; if (j.nome === d.poe) j.nome = ""; else escalaEm(d.poe, sel.i); });
  else if (d.a === "espelha") muda(() => S.passos.forEach(q => { const f = p => { p[0] = r1(100 - p[0]); }; q.p.forEach(t => t.forEach(f)); f(q.b); q.d.forEach(x => x.p.forEach(f)); }), false);
  else if (d.form) { app.classList.remove("gaveta"); $("aviso").textContent = ""; if (lado) adv = true; const antes = emCampo(S.times[lado]); desliza(() => { trocaForma(lado, d.form); S.passos.forEach(q => arma(q, lado, q.s[lado].fase, q.s[lado].bu)); }); if (S.passos.length > 1 && antes) avisa("Formação trocada. Os movimentos desse time no lance foram zerados.", () => anda(ant, prox)); else if (gaveta.matches) avisa(`${lado ? "Adversário" : CLUBE.nome} no ${d.form}`); }
  else if (d.fase) desliza(() => arma(passo(), lado, d.fase, s.bu));
  else if (d.bu) desliza(() => mudaEstilo(passo(), d.bu));
  else if (d.kit) muda(() => { S.times[lado].cor = d.kit; if (reserva) reserva.S.times[lado].cor = d.kit; });
  else if (d.fn) muda(() => { const j = S.times[sel.t].j[sel.i]; j.fn = j.fn === d.fn ? "" : d.fn; });
  else if (d.aula) abreAula(+d.aula);
  else if (d.ctrl) { ctrl = +d.ctrl; pintaPainel(); }
  else if (d.m) { if (aula >= 0) fechaAula(); pendente = pendente === d.m ? null : d.m; fer = "mover"; if (pendente) app.classList.remove("gaveta"); pinta(); }
  else if (d.a === "esvazia") muda(() => S.times[lado].j.forEach((_, i) => tira(lado, i)));
  else if (d.a === "tira") tiraSel();
  else if (d.a === "usaPadrao") { if (aula >= 0) fechaAula(); desliza(usaPadrao); avisa("Escalação salva em campo", () => anda(ant, prox)); }
  else if (d.a === "arruma") desliza(() => arma(passo(), lado, s.fase, s.bu));
  else if (d.a === "bagre") muda(() => S.bagre = S.bagre === sel.i ? -1 : sel.i);
  else if (d.a === "volta") fechaAula();
  else if (d.a === "escala") { if (aula >= 0) fechaAula(); desliza(escala); avisa("Time escalado pelos que mais jogaram"); }
  else if (d.a === "padrao") { if (aula >= 0) fechaAula(); if (!emCampo(S.times[0])) return avisa("Coloque alguém em campo antes de salvar."); guardaPadrao(); pinta(); avisa("Escalação salva"); }
  else if (d.a === "limpaN") muda(() => S.times[0].j.forEach(j => j.nome = ""));
  else if (d.a === "importa") { let l = []; try { l = leElenco($("cola").value); } catch {} if (!l.length) return avisa("Não achei nenhum nome. Cole a página inteira ou um nome por linha."); elenco = completa(l); guarda("elenco", elenco); guarda("elencoData", new Date().toLocaleDateString("pt-BR")); $("cola").value = ""; pinta(); avisa(`${l.length} no elenco`); }
});
$("painel").addEventListener("change", e => {
  const j = sel && sel.t < 2 && S.times[sel.t].j[sel.i];
  if (e.target.id === "jNome" && j) { const v = e.target.value.trim().slice(0, 24); if (v || !elenco.some(m => m.nome === j.nome)) { muda(() => j.nome = v, false); depoisDoClique(pintaPainel); } }
  if (e.target.id === "jNum" && j) { muda(() => j.n = lim(Math.round(+e.target.value) || j.n, 1, 99), false); depoisDoClique(pintaPainel); }
});

/* ---------- salvar e enviar ---------- */
let salvos = le("salvos") || [];
let apagado = null;
const nomeLivre = () => { let n = 1; while (salvos.some(q => q.nome === `Quadro ${n}`)) n++; return `Quadro ${n}`; };
const pintaSalvos = () => $("salvos").innerHTML = (apagado ? `<li class="apag" role="status"><span>${esc(apagado.nome)} apagado</span><button class="pil" data-vt="1">Desfazer</button></li>` : "") + salvos.map((q, i) => `<li><button class="it" data-ab="${i}"><b>${esc(q.nome)}</b><span>${[0, 1].map(k => { try { return esc(rotulo(q.S.times[k])); } catch { return ""; } }).join(" contra ")}</span></button><button class="ico" data-rm="${i}" aria-label="Apagar ${esc(q.nome)}">${I.lixo}</button></li>`).join("");
const abre = s => { if (aula >= 0) fechaAula(); if (s.imp) adv = true; muda(() => { S = s; at = 0; sel = null; }); mostraLance(s.passos.length > 1); $("dlg").close(); };
$("abreSalvos").onclick = () => { apagado = null; para(); pinta(false); pintaSalvos(); $("dlg").showModal(); };
$("fecha").onclick = () => $("dlg").close();
$("dlg").addEventListener("click", e => { if (e.target === $("dlg")) $("dlg").close(); });
$("fSalva").addEventListener("submit", e => { e.preventDefault(); const nome = $("nomeQ").value.trim() || nomeLivre(), havia = salvos.some(q => q.nome === nome); salvos = [{ nome, S: clone(S) }, ...salvos.filter(q => q.nome !== nome)]; guarda("salvos", salvos); $("nomeQ").value = ""; apagado = null; pintaSalvos(); avisa(havia ? `${nome} atualizado` : `${nome} salvo`); });
clica("salvos", d => { if (d.rm) { apagado = { ...salvos.splice(+d.rm, 1)[0], i: +d.rm }; guarda("salvos", salvos); pintaSalvos(); $("salvos").querySelector("[data-vt]").focus(); } else if (d.vt) { const { i, ...q } = apagado; salvos.splice(i, 0, q); apagado = null; guarda("salvos", salvos); pintaSalvos(); } else if (d.ab) { try { abre(limpa(salvos[+d.ab].S)); } catch { avisa("Este quadro está danificado."); } } });
$("copia").onclick = async () => { const c = codifica(); try { await navigator.clipboard.writeText(c); $("copia").textContent = "Código copiado"; } catch { $("cod").value = c; $("cod").select(); $("copia").textContent = "Copie do campo abaixo"; } setTimeout(() => $("copia").textContent = "Copiar código", 2500); };
$("fAbre").addEventListener("submit", e => { e.preventDefault(); try { abre(decodifica($("cod").value)); $("cod").value = ""; avisa("Quadro aberto"); } catch { $("cod").value = ""; $("cod").placeholder = "Código inválido. Copie ele inteiro."; } });
$("foto").onclick = async () => {
  try {
    const v = camp.viewBox.baseVal, c = document.createElement("canvas"); c.width = v.width*2; c.height = v.height*2; const g = c.getContext("2d"); g.fillStyle = "#0c1110"; g.fillRect(0, 0, c.width, c.height);
    for (const e of [$("chao"), camp]) { const x = new XMLSerializer().serializeToString(e).replace("<svg", `<svg width="${v.width*2}" height="${v.height*2}" font-family="Arial Narrow,Arial,sans-serif"`), im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x); await im.decode(); g.drawImage(im, 0, 0); }
    const b = await new Promise(r => c.toBlob(r, "image/png")), n = "aulao-do-bagre.png";
    if (window.claude?.use) { const d = await window.claude.use("downloads"); if (!d) return avisa("Aqui não dá pra baixar. Use um print do quadro."); await d.save({ filename: n, data: b }); }
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch { avisa("A imagem não foi baixada. Tente de novo ou use um print."); }
};

/* ---------- início ---------- */
$("desfaz").innerHTML = I.desfaz; $("refaz").innerHTML = I.refaz; $("foco").innerHTML = I.foco; $("fecha").innerHTML = I.x; $("maisP").innerHTML = I.mais + "<span>Novo passo</span>"; $("fechaLance").innerHTML = I.x; $("menosP").innerHTML = I.lixo;
$("reseta").innerHTML = I.reseta + '<span class="t">Resetar</span>';
$("abreSalvos").innerHTML = I.salvar + '<span class="t">Salvar<span class="mais"> e enviar</span></span>';
gaveta.addEventListener("change", () => { app.classList.remove("gaveta"); pintaPainel(); pintaBarras(); pintaLance(); });
let tTam;
const refaz = () => { if (arr || !grama) return; montaCampo(); pintaCampo(); pintaBarras(); pintaLance(); };
const tamanho = new ResizeObserver(() => { clearTimeout(tTam); tTam = setTimeout(refaz, 70); });
const inicia = d => {
  fazGrama();
  const base = leElenco(JSON.stringify(CLUBE)), e = le("elenco");
  elenco = Array.isArray(e) && e.length ? completa(e) : base;
  try { const q = le("padrao"); if (q) padrao = limpa(q); } catch {}
  // Abre sempre com o campo vazio. Só fica guardado o que a pessoa salvou: quadros, escalação, elenco e aulas vistas.
  for (const k of ["atual", "semente", "vert", "lance", "recolhido", "traco", "tv"]) try { localStorage.removeItem("bagre-" + k); } catch {}
  try { if (d?.S) { S = limpa(d.S); at = lim(d.at || 0, 0, S.passos.length - 1); } } catch {}
  recolhe(false); emPe();
  montaCampo(); pinta(); tamanho.observe(quadro);
};
// Voltar pra página pelo botão do navegador também conta como abrir de novo.
addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
const quente = window.claude?.hot;
quente?.snapshot?.(() => reserva ? { S: reserva.S, at: reserva.at } : { S, at });
quente?.ready ? quente.ready(inicia) : inicia(quente?.data);
}
