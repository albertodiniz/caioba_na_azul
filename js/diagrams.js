// Diagramas didáticos em SVG. Cada função devolve uma <figure>; mountDiagrams() liga os interativos.
import { $, $$, esc } from './ui.js';

const C = { t: 'var(--text)', t2: 'var(--text-2)', t3: 'var(--text-3)', b: 'var(--series-1)', soft: 'var(--accent-soft)', s2: 'var(--surface-3)', g: 'var(--good)', r: 'var(--bad)', w: 'var(--warn)', bd: 'var(--border-strong)' };
const tx = (x, y, s, { a = 'middle', z = 12, c = C.t, w = 400 } = {}) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" style="fill:${c}">${esc(s)}</text>`;
const ln = (x1, y1, x2, y2, c = C.t2, w = 1.5, d = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${c}" stroke-width="${w}" ${d ? `stroke-dasharray="${d}"` : ''} stroke-linecap="round"/>`;
function arrow(x1, y1, x2, y2, c = C.t2, w = 2) {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (da) => `${(x2 - 10 * Math.cos(a + da)).toFixed(1)},${(y2 - 10 * Math.sin(a + da)).toFixed(1)}`;
  return ln(x1, y1, x2 - 4 * Math.cos(a), y2 - 4 * Math.sin(a), c, w) + `<polygon points="${x2},${y2} ${p(0.42)} ${p(-0.42)}" style="fill:${c}"/>`;
}
const pth = (d, c = C.t2, w = 1.5, fill = 'none', dash = '') => `<path d="${d}" style="stroke:${c};fill:${fill}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
const fig = (w, h, body, cap, extra = '', attr = '') => `<figure class="diagram" ${attr}><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(cap)}">${body}</svg>${extra}<figcaption>${esc(cap)}</figcaption></figure>`;
const foil = (x, y, s = 1, rot = 0, fill = C.soft) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0 C 20 -22, 90 -24, 170 0 C 90 8, 20 10, 0 0 Z" style="fill:${fill};stroke:${C.t2}" stroke-width="${1.5 / s}"/>`;

const D = {
  isa() {
    const X = (t) => 60 + ((t + 70) / 100) * 520, Y = (ft) => 250 - (ft / 50000) * 220;
    let g = ln(60, 250, 600, 250) + ln(60, 20, 60, 250);
    [-60, -40, -20, 0, 20].forEach((t) => { g += ln(X(t), 250, X(t), 254) + tx(X(t), 268, t + ' °C', { z: 11, c: C.t3 }); });
    [0, 10000, 20000, 30000, 40000, 50000].forEach((f) => { g += ln(56, Y(f), 60, Y(f)) + tx(52, Y(f) + 4, (f / 1000) + ' mil ft', { a: 'end', z: 11, c: C.t3 }); });
    g += pth(`M${X(15)} ${Y(0)} L${X(-56.5)} ${Y(36089)} L${X(-56.5)} ${Y(50000)}`, C.b, 2.5);
    g += ln(60, Y(36089), 600, Y(36089), C.t3, 1, '5 5') + tx(590, Y(36089) - 6, 'Tropopausa: 36.090 ft, −56,5 °C', { a: 'end', z: 12 });
    g += tx(X(15) + 8, Y(0) - 8, '15 °C ao nível do mar', { a: 'start' }) + tx(X(-18), Y(14000), '−2 °C por 1.000 ft', { a: 'start', c: C.t2 }) + tx(X(-56.5) + 8, Y(45000), 'Temperatura constante', { a: 'start', c: C.t2 });
    return fig(640, 280, g, 'Perfil de temperatura da atmosfera padrão (ISA) até 50.000 ft.');
  },
  pressao() {
    const panel = (x, title, letter, vals, closed, up) => {
      let g = tx(x + 90, 18, title, { w: 600, z: 13 });
      if (closed) { [26, 46, 66].forEach((r, i) => { g += `<ellipse cx="${x + 90}" cy="110" rx="${r}" ry="${r * 0.8}" style="fill:none;stroke:${C.t2}" stroke-width="1.5"/>` + tx(x + 90 + r - 2, 110 - r * 0.8 + 14, vals[i], { z: 10, c: C.t3, a: 'start' }); }); g += tx(x + 90, 117, letter, { z: 22, w: 700, c: letter === 'B' ? C.r : C.b }); }
      else {
        const y0 = up ? 60 : 160, dir = up ? 1 : -1;
        [22, 42, 62].forEach((r, i) => { g += pth(`M${x + 90 - r} ${y0} Q${x + 90} ${y0 + dir * (60 + r * 1.3)} ${x + 90 + r} ${y0}`) + tx(x + 90 + r + 2, y0 + dir * 4 + 4, vals[i], { z: 10, c: C.t3, a: 'start' }); });
        g += ln(x + 90, y0 - dir * 18, x + 90, y0 + dir * 150, C.t3, 1, '4 4') + tx(x + 90, y0 - dir * 26 + 4, letter, { z: 20, w: 700, c: letter === 'B' ? C.r : C.b });
        g += tx(x + 90, up ? 222 : 30 + 16, 'eixo', { z: 10, c: C.t3 });
      }
      return g;
    };
    let g = panel(0, 'Baixa (ciclone)', 'B', ['1000', '1004', '1008'], true) + panel(190, 'Cavado', 'B', ['1004', '1008', '1012'], false, true)
      + panel(380, 'Alta (anticiclone)', 'A', ['1024', '1020', '1016'], true) + panel(570, 'Crista ou cunha', 'A', ['1020', '1016', '1012'], false, false);
    g += tx(95, 250, 'Fechado. Ar sobe: mau tempo', { z: 11, c: C.t2 }) + tx(285, 250, 'Aberto. Pressão aumenta', { z: 11, c: C.t2 }) + tx(285, 264, 'do eixo para fora', { z: 11, c: C.t2 })
      + tx(475, 250, 'Fechado. Ar desce: tempo bom', { z: 11, c: C.t2 }) + tx(665, 250, 'Aberto. Pressão diminui', { z: 11, c: C.t2 }) + tx(665, 264, 'do eixo para fora', { z: 11, c: C.t2 });
    return fig(760, 275, g, 'Sistemas de pressão: baixa e cavado (baixa alongada, aberta); alta e crista (alta alongada, aberta). Valores em hPa.');
  },
  nuvens() {
    const X = (t) => 70 + ((t - 14) / 20) * 440, Y = (ft) => 240 - (ft / 5000) * 200;
    let g = ln(70, 240, 560, 240) + ln(70, 30, 70, 240);
    [16, 20, 24, 28, 32].forEach((t) => { g += tx(X(t), 258, t + ' °C', { z: 11, c: C.t3 }); });
    [0, 1000, 2000, 3000, 4000, 5000].forEach((f) => { g += tx(62, Y(f) + 4, f.toLocaleString('pt-BR') + ' ft', { a: 'end', z: 11, c: C.t3 }) + ln(70, Y(f), 560, Y(f), 'var(--grid)', 1); });
    g += ln(X(30), Y(0), X(20.4), Y(3200), C.r, 2.5) + ln(X(22), Y(0), X(20.4), Y(3200), C.b, 2.5);
    g += `<ellipse cx="${X(20.4)}" cy="${Y(3200) - 22}" rx="70" ry="22" style="fill:${C.s2};stroke:${C.t2}"/>` + tx(X(20.4), Y(3200) - 18, 'nuvem', { z: 11, c: C.t2 });
    g += ln(70, Y(3200), 560, Y(3200), C.t3, 1, '5 5') + tx(556, Y(3200) - 6, 'Base: 3.200 ft (1.000 m)', { a: 'end' });
    g += tx(X(30) + 6, Y(0) - 8, 'Temperatura: 30 °C', { a: 'start', c: C.r }) + tx(X(22) - 6, Y(0) - 8, 'Ponto de orvalho: 22 °C', { a: 'end', c: C.b });
    g += tx(X(27.5), Y(1700), '−3 °C por 1.000 ft', { a: 'start', z: 11, c: C.t2 }) + tx(X(20.6), Y(1500), '−0,5 °C', { a: 'end', z: 11, c: C.t2 });
    return fig(600, 270, g, 'A parcela que sobe esfria até encontrar o ponto de orvalho. Com 8 °C de diferença no solo, a base fica a cerca de 1.000 m (125 m por grau).');
  },
  coriolis() {
    let g = `<circle cx="180" cy="140" r="110" style="fill:${C.soft};stroke:${C.t2}" stroke-width="1.5"/>` + ln(70, 140, 290, 140, C.t2, 1.5, '6 4') + tx(180, 134, 'Equador: Coriolis nula', { z: 11, c: C.t2 });
    g += tx(180, 24, 'Polo Norte', { z: 11, c: C.t3 }) + tx(180, 268, 'Polo Sul', { z: 11, c: C.t3 });
    g += pth('M150 110 Q150 80 185 62', C.b, 2.5) + arrow(180, 65, 190, 59, C.b, 2.5) + ln(150, 110, 150, 62, C.t3, 1, '3 3') + tx(204, 80, 'desvio à direita', { a: 'start', z: 11 });
    g += pth('M150 170 Q150 200 115 218', C.b, 2.5) + arrow(120, 215, 110, 221, C.b, 2.5) + ln(150, 170, 150, 218, C.t3, 1, '3 3') + tx(165, 206, 'desvio à esquerda', { a: 'start', z: 11 });
    g += tx(330, 60, 'Hemisfério norte: o ar em movimento', { a: 'start' }) + tx(330, 76, 'é desviado para a direita.', { a: 'start' }) + tx(330, 110, 'Hemisfério sul: desvio para a esquerda.', { a: 'start' }) + tx(330, 126, 'Baixas giram no sentido horário;', { a: 'start' }) + tx(330, 142, 'altas, no anti-horário.', { a: 'start' })
      + tx(330, 176, 'A força cresce com a latitude e com', { a: 'start', c: C.t2 }) + tx(330, 192, 'a velocidade do vento.', { a: 'start', c: C.t2 });
    return fig(600, 280, g, 'Efeito Coriolis: desvio à direita no hemisfério norte e à esquerda no hemisfério sul; nulo no equador.');
  },
  forcas() {
    let g = `<ellipse cx="300" cy="140" rx="120" ry="16" style="fill:${C.soft};stroke:${C.t2}" stroke-width="1.5"/>` + pth('M410 140 L450 100 L440 140 Z', C.t2, 1.5, C.soft) + pth('M270 140 L330 140 L345 166 L300 166 Z', C.t2, 1.5, C.s2);
    g += arrow(300, 124, 300, 40, C.g, 3) + tx(300, 30, 'Sustentação', { w: 600 }) + arrow(300, 156, 300, 240, C.t, 3) + tx(300, 258, 'Peso', { w: 600 });
    g += arrow(180, 140, 80, 140, C.b, 3) + tx(128, 128, 'Tração', { w: 600 }) + arrow(420, 140, 520, 140, C.r, 3) + tx(480, 128, 'Arrasto', { w: 600 });
    g += arrow(60, 200, 160, 200, C.t3, 2) + tx(110, 218, 'Vento relativo', { z: 11, c: C.t2 }) + arrow(160, 80, 60, 80, C.t3, 2) + tx(110, 70, 'Trajetória', { z: 11, c: C.t2 });
    g += tx(555, 200, 'Arrasto: mesma direção e', { a: 'end', z: 11, c: C.t2 }) + tx(555, 214, 'mesmo sentido do vento relativo.', { a: 'end', z: 11, c: C.t2 }) + tx(555, 236, 'Tração: sentido contrário.', { a: 'end', z: 11, c: C.t2 });
    return fig(600, 270, g, 'As quatro forças em voo reto e nivelado e sua relação com o vento relativo.');
  },
  aoa() {
    let g = foil(200, 150, 1.3, -14) + ln(120, 150, 520, 150, C.t3, 1.5, '6 4') + ln(160, 160, 470, 82.6, C.t, 1.5, '2 4');
    g += arrow(40, 150, 130, 150, C.b, 2.5) + tx(84, 140, 'Vento relativo', { z: 12, c: C.t }) + pth('M300 150 A100 100 0 0 0 297 125.5', C.r, 2) + tx(330, 142, 'α', { z: 16, w: 600, c: C.r, a: 'start' });
    g += tx(474, 76, 'Corda', { a: 'start' }) + tx(524, 154, 'Direção do vento relativo', { a: 'start', z: 11, c: C.t2 });
    g += tx(40, 230, 'Ângulo de ataque (α): entre a corda e o vento relativo.', { a: 'start' }) + tx(40, 248, 'Não confundir com atitude (eixo e horizonte) nem com incidência (corda e eixo longitudinal).', { a: 'start', z: 11, c: C.t2 });
    return fig(700, 262, g, 'Ângulo de ataque: ângulo entre a corda do aerofólio e o vento relativo.');
  },
  choque() {
    const row = (y, title, extra, note) => foil(180, y, 1.2) + tx(20, y - 26, title, { a: 'start', w: 600 }) + arrow(60, y - 4, 150, y - 4, C.t3, 1.5) + extra + tx(420, y - 6, note, { a: 'start', z: 11, c: C.t2 });
    let g = row(60, 'Abaixo do Mach crítico', '', 'Todo o escoamento é subsônico.');
    g += row(150, 'No Mach crítico', `<circle cx="258" cy="130" r="4" style="fill:${C.r}"/>` + tx(258, 120, 'M = 1 local', { z: 10, c: C.r }), 'O ponto de maior velocidade atinge Mach 1.');
    g += row(245, 'Acima do Mach crítico', pth('M225 232 Q270 196 322 227 L322 238 Z', C.r, 1, 'var(--bad-soft)') + ln(322, 206, 322, 240, C.r, 3) + tx(274, 224, 'M > 1', { z: 10, c: C.r }) + tx(326, 202, 'onda de choque', { z: 10, c: C.r, a: 'start' }) + pth('M326 236 q8 -6 16 0 q8 6 16 0 q8 -6 16 0', C.t3, 1.2), 'Região supersônica terminada por onda de choque;');
    g += tx(420, 255, 'atrás dela, separação, arrasto de onda e buffet.', { a: 'start', z: 11, c: C.t2 });
    return fig(720, 275, g, 'Do Mach crítico à onda de choque: o escoamento local torna-se supersônico antes de a aeronave atingir Mach 1.');
  },
  machtuck() {
    let g = foil(80, 110, 1.3) + foil(410, 110, 1.3);
    g += tx(190, 30, 'Subsônico', { w: 600 }) + tx(520, 30, 'Transônico', { w: 600 });
    g += arrow(150, 100, 150, 46, C.g, 3) + tx(150, 148, 'CP à frente', { z: 11, c: C.t2 }) + arrow(545, 100, 545, 46, C.g, 3) + tx(545, 148, 'CP recua', { z: 11, c: C.t2 }) + ln(520, 70, 520, 112, C.r, 3) + tx(516, 64, 'choque', { z: 10, c: C.r, a: 'end' });
    g += pth('M430 150 A60 60 0 0 0 418 196', C.r, 2.5) + arrow(420, 190, 417, 200, C.r, 2.5) + tx(446, 190, 'momento picador', { a: 'start', z: 11, c: C.r });
    g += tx(330, 226, 'Com o recuo do centro de pressão (CP) e a perda de fluxo descendente na cauda, o nariz tende a baixar.', { z: 11, c: C.t2 }) + tx(330, 244, 'O Mach trim ajusta a compensação automaticamente em função do número de Mach.', { z: 11, c: C.t });
    return fig(660, 256, g, 'Mach tuck (tuck under): o centro de pressão recua em regime transônico e gera tendência de picar.');
  },
  dutchroll() {
    const ac = (x, roll, yaw, n) => `<g transform="translate(${x} 110)"><g transform="rotate(${roll})">${ln(-52, 0, 52, 0, C.t, 4)}<circle r="12" style="fill:${C.soft};stroke:${C.t}" stroke-width="2"/>${ln(0, -12, 0, -34, C.t, 3)}${ln(-16, -30, 16, -30, C.t, 3)}</g>${yaw ? arrow(yaw > 0 ? -22 : 22, 52, yaw > 0 ? 22 : -22, 52, C.b, 2.5) : ''}${tx(0, 74, yaw > 0 ? 'guinada à direita' : yaw < 0 ? 'guinada à esquerda' : 'asas niveladas', { z: 10, c: C.t2 })}${tx(0, -52, String(n), { z: 12, w: 600, c: C.t3 })}</g>`;
    let g = ac(90, 18, -1, 1) + ac(250, 0, 0, 2) + ac(410, -18, 1, 3) + ac(570, 0, 0, 4);
    [170, 330, 490].forEach((x) => { g += arrow(x - 16, 110, x + 16, 110, C.t3, 1.5); });
    g += tx(330, 214, 'Vista de trás. Rolamento e guinada alternam-se, defasados, em oscilação contínua.', { z: 11, c: C.t2 }) + tx(330, 232, 'Ocorre quando a estabilidade lateral (efeito diedro) supera a direcional. O yaw damper amortece.', { z: 11, c: C.t });
    return fig(660, 244, g, 'Dutch roll: oscilação acoplada de rolamento e guinada, típica de asas enflechadas em altitude.');
  },
  cg() {
    const X = (p) => 150 + p * 3.6;
    let g = `<ellipse cx="330" cy="80" rx="250" ry="20" style="fill:${C.soft};stroke:${C.t2}" stroke-width="1.5"/>` + pth('M560 80 L610 30 L596 80 Z', C.t2, 1.5, C.soft);
    g += `<rect x="${X(0)}" y="120" width="360" height="16" rx="4" style="fill:${C.s2};stroke:${C.t2}"/>` + `<rect x="${X(15)}" y="120" width="${X(35) - X(15)}" height="16" style="fill:var(--good-soft);stroke:${C.g}"/>`;
    [0, 25, 50, 75, 100].forEach((p) => { g += tx(X(p), 152, p + '%', { z: 10, c: C.t3 }); });
    g += tx(X(50), 170, 'Corda média aerodinâmica (CMA)', { z: 11, c: C.t2 }) + tx(X(15), 114, 'limite dianteiro', { z: 10, c: C.g, a: 'end' }) + tx(X(35), 114, 'limite traseiro', { z: 10, c: C.g, a: 'start' });
    g += arrow(X(25), 62, X(25), 108, C.t, 3) + tx(X(25) - 6, 56, 'Peso no CG (25%)', { z: 11, a: 'end' }) + arrow(X(42), 100, X(42), 40, C.b, 3) + tx(X(42) + 6, 36, 'Sustentação', { z: 11, a: 'start' }) + arrow(580, 86, 580, 116, C.r, 2.5) + tx(586, 132, 'força da cauda', { z: 10, c: C.r });
    g += ln(60, 20, 60, 180, C.t3, 1, '4 4') + tx(60, 196, 'datum', { z: 10, c: C.t3 });
    g += tx(330, 216, 'CG à frente: mais estável, mais força de cauda, mais arrasto. CG atrás: menos estável, rotação mais fácil.', { z: 11, c: C.t2 });
    return fig(660, 228, g, 'Centro de gravidade em percentual da CMA, limites dianteiro e traseiro e forças em arfagem.');
  },
  pista() {
    const ctl = `<div class="ctl"><label>TORA <output data-o="tora">2500 m</output><input type="range" data-i="tora" min="1200" max="4000" step="50" value="2500" aria-label="TORA em metros"></label><label>Stopway <output data-o="swy">200 m</output><input type="range" data-i="swy" min="0" max="600" step="20" value="200" aria-label="Stopway em metros"></label><label>Clearway <output data-o="cwy">400 m</output><input type="range" data-i="cwy" min="0" max="2400" step="50" value="400" aria-label="Clearway em metros"></label><label>Cabeceira deslocada <output data-o="dth">0 m</output><input type="range" data-i="dth" min="0" max="600" step="20" value="0" aria-label="Cabeceira deslocada em metros"></label></div><div class="table-wrap mt"><table class="table"><thead><tr><th>Distância</th><th>Composição</th><th class="num">Valor</th></tr></thead><tbody data-o="tbl"></tbody></table></div><p class="small" data-o="msg" style="margin:8px 0 0"></p>`;
    return fig(700, 190, '<g data-svg></g>', 'Distâncias declaradas. Mova os controles: a stopway só altera a ASDA; a clearway só altera a TODA e não pode passar de metade da TORA.', ctl, 'data-diagram="pista"');
  },
  transicao() {
    let g = `<rect x="40" y="96" width="600" height="50" style="fill:${C.soft}"/>` + ln(40, 230, 640, 230, C.t, 2) + tx(50, 248, 'Aeródromo', { a: 'start', z: 11, c: C.t2 });
    g += ln(40, 146, 640, 146, C.b, 2) + tx(636, 162, 'Altitude de transição: 6.000 ft (fixa, na carta)', { a: 'end' }) + ln(40, 96, 640, 96, C.b, 2) + tx(636, 88, 'Nível de transição: FL070 (varia com o QNH)', { a: 'end' }) + tx(340, 126, 'Camada de transição', { c: C.t2 });
    g += arrow(110, 220, 190, 60, C.g, 2.5) + tx(98, 196, 'Subida', { a: 'end', z: 11, w: 600 }) + tx(200, 140, 'ajusta 1013,2 hPa', { a: 'start', z: 11 }) + `<circle cx="147" cy="146" r="5" style="fill:${C.g}"/>`;
    g += arrow(420, 50, 500, 220, C.r, 2.5) + tx(414, 46, 'Descida', { a: 'end', z: 11, w: 600 }) + tx(452, 90, 'ajusta QNH', { a: 'start', z: 11 }) + `<circle cx="441.6" cy="96" r="5" style="fill:${C.r}"/>`;
    g += tx(50, 186, 'Abaixo: altitudes (QNH)', { a: 'start', z: 11, c: C.t2 }) + tx(50, 60, 'Acima: níveis de voo (1013,2 hPa)', { a: 'start', z: 11, c: C.t2 });
    g += tx(340, 270, 'QNH de 995,1 a 1013,2 hPa: FL070. De 1013,3 a 1031,6: FL065. Quanto maior o QNH, menor o nível de transição.', { z: 11, c: C.t });
    return fig(680, 282, g, 'Altitude de transição, nível de transição e camada de transição, com os pontos de ajuste do altímetro.');
  },
  sinais() {
    const rows = [['Verde contínuo', C.g, 0, 'Livre pouso', 'Livre decolagem'], ['Verde intermitente', C.g, 1, 'Regresse para pousar', 'Livre táxi'], ['Vermelho contínuo', C.r, 0, 'Dê passagem e continue no circuito', 'Pare'], ['Vermelho intermitente', C.r, 1, 'Aeródromo impraticável, não pouse', 'Afaste-se da área de pouso em uso'], ['Branco intermitente', '#ffffff', 1, 'Pouse neste aeródromo e dirija-se ao pátio', 'Regresse ao ponto de partida']];
    let g = tx(40, 22, 'Sinal da torre', { a: 'start', w: 600, z: 12 }) + tx(240, 22, 'Aeronave em voo', { a: 'start', w: 600, z: 12 }) + tx(500, 22, 'Aeronave no solo', { a: 'start', w: 600, z: 12 }) + ln(20, 32, 740, 32);
    rows.forEach((r, i) => {
      const y = 60 + i * 40;
      g += `<circle cx="38" cy="${y - 4}" r="10" style="fill:${r[1]};stroke:${C.t2}" stroke-width="1.5"/>` + (r[2] ? `<circle cx="38" cy="${y - 4}" r="15" style="fill:none;stroke:${r[1] === '#ffffff' ? C.t2 : r[1]}" stroke-width="2" stroke-dasharray="4 5"/>` : '');
      g += tx(64, y, r[0], { a: 'start', z: 12 }) + tx(240, y, r[3], { a: 'start', z: 11.5, c: C.t }) + tx(500, y, r[4], { a: 'start', z: 11.5, c: C.t }) + ln(20, y + 16, 740, y + 16, 'var(--grid)', 1);
    });
    return fig(760, 250, g, 'Sinais luminosos da torre. O anel tracejado indica luz intermitente. O mesmo sinal muda de significado entre voo e solo.');
  },
  windshear() {
    let g = `<ellipse cx="340" cy="38" rx="120" ry="26" style="fill:${C.s2};stroke:${C.t2}"/>` + tx(340, 42, 'Cumulonimbus', { z: 11, c: C.t2 }) + ln(40, 240, 640, 240, C.t, 2) + `<rect x="540" y="236" width="90" height="8" style="fill:${C.t2}"/>` + tx(585, 258, 'pista', { z: 10, c: C.t3 });
    [310, 340, 370].forEach((x) => { g += arrow(x, 70, x, 200, C.b, 2.5); });
    g += pth('M310 205 Q300 228 200 228', C.b, 2.5) + arrow(210, 228, 190, 228, C.b, 2.5) + pth('M370 205 Q380 228 480 228', C.b, 2.5) + arrow(470, 228, 490, 228, C.b, 2.5);
    g += ln(80, 110, 560, 236, C.t3, 1.5, '6 5') + tx(84, 100, 'rampa de aproximação', { a: 'start', z: 10, c: C.t3 });
    [[190, 139, '1', 'Vento de proa aumenta:', 'velocidade indicada sobe'], [340, 190, '2', 'Corrente descendente:', 'a aeronave afunda'], [470, 222, '3', 'Vento de cauda aumenta:', 'velocidade e sustentação caem']].forEach(([x, y, n, a, b], i) => {
      g += `<circle cx="${x}" cy="${y}" r="11" style="fill:${C.t};"/>` + tx(x, y + 4, n, { z: 12, w: 700, c: 'var(--surface)' });
      const ty = [84, 120, 150][i], tx0 = [40, 420, 500][i];
      g += tx(tx0, ty, n + '. ' + a, { a: 'start', z: 11, w: 600 }) + tx(tx0, ty + 14, b, { a: 'start', z: 11, c: C.t2 });
    });
    return fig(680, 268, g, 'Microburst na aproximação: ganho inicial de velocidade, afundamento na corrente descendente e perda de velocidade com vento de cauda.');
  },
  segmentos() {
    let g = ln(30, 220, 700, 220, C.t, 2) + `<rect x="30" y="216" width="250" height="8" style="fill:${C.t2}"/>` + tx(150, 240, 'Pista', { z: 10, c: C.t3 });
    [['V1', 150], ['VR', 200], ['VLOF', 240]].forEach(([l, x]) => { g += ln(x, 206, x, 216, C.t2) + tx(x, 200, l, { z: 10, c: C.t2 }); });
    g += pth('M240 216 L300 200 L360 186 L470 120 L560 120 L690 60', C.b, 2.5) + pth('M300 204 L360 192 L470 136 L560 136 L690 86', C.t3, 1.5, 'none', '5 4');
    [[300, 200, '35 ft', 300, 190, 'middle'], [360, 186, 'trem recolhido', 368, 206, 'start'], [470, 120, '400 ft (mínimo)', 462, 106, 'end'], [560, 120, 'flapes recolhidos', 560, 154, 'middle'], [690, 60, '1.500 ft', 690, 50, 'middle']].forEach(([x, y, l, lx, ly, a]) => { g += `<circle cx="${x}" cy="${y}" r="4" style="fill:${C.b}"/>` + tx(lx, ly, l, { z: 10, c: C.t2, a }); });
    g += tx(300, 168, '1º', { w: 600 }) + tx(404, 132, '2º segmento', { w: 600, a: 'end' }) + tx(404, 146, '2,4% (bimotor)', { z: 10, c: C.t2, a: 'end' }) + tx(515, 108, '3º: aceleração', { z: 11, w: 600 }) + tx(640, 72, 'Final: 1,2%', { z: 11, w: 600, a: 'end' });
    g += tx(610, 194, 'tracejado: trajetória líquida', { z: 10, c: C.t3 }) + tx(610, 208, '(bruta − 0,8% no bimotor)', { z: 10, c: C.t3 });
    return fig(720, 250, g, 'Trajetória de decolagem com um motor inoperante: segmentos, alturas de referência e gradientes mínimos de um bimotor.');
  },
  espera() {
    let g = pth('M200 90 L420 90 A50 50 0 0 1 420 190 L200 190 A50 50 0 0 1 200 90 Z', C.b, 2.5);
    g += `<circle cx="420" cy="190" r="7" style="fill:${C.t}"/>` + tx(420, 214, 'Fixo de espera', { z: 11 }) + arrow(260, 190, 380, 190, C.b, 2.5) + tx(310, 180, 'perna de aproximação', { z: 10, c: C.t2 }) + arrow(380, 90, 260, 90, C.b, 2.5) + tx(310, 82, 'afastamento: 1 min até 14.000 ft; 1,5 min acima', { z: 10, c: C.t2 });
    g += tx(486, 144, 'curvas', { z: 10, c: C.t2, a: 'start' }) + tx(486, 158, 'à direita', { z: 10, c: C.t2, a: 'start' });
    g += tx(560, 60, 'Velocidades máximas (AIP Brasil)', { a: 'start', w: 600, z: 11 }) + tx(560, 80, 'até 14.000 ft: 230 kt', { a: 'start', z: 11 }) + tx(560, 96, '14.000 a 20.000 ft: 240 kt', { a: 'start', z: 11 }) + tx(560, 112, '20.000 a 34.000 ft: 265 kt', { a: 'start', z: 11 }) + tx(560, 128, 'acima de 34.000 ft: Mach 0,83', { a: 'start', z: 11 });
    g += tx(560, 162, 'Entradas: direta, paralela', { a: 'start', z: 11, c: C.t2 }) + tx(560, 178, 'e deslocada, conforme o setor', { a: 'start', z: 11, c: C.t2 }) + tx(560, 194, 'de chegada ao fixo.', { a: 'start', z: 11, c: C.t2 });
    return fig(760, 230, g, 'Procedimento de espera padrão: curvas à direita, tempos da perna de afastamento e velocidades máximas.');
  },
};

export const diagram = (id) => (D[id] ? D[id]() : '');
export const diagramIds = () => Object.keys(D);

function drawPista(f) {
  const v = Object.fromEntries($$('[data-i]', f).map((i) => [i.dataset.i, +i.value]));
  const { tora, swy, cwy, dth } = v, toda = tora + cwy, asda = tora + swy, lda = tora - dth, maxc = tora / 2;
  const total = Math.max(tora + Math.max(swy, cwy), 3000), k = 620 / total, x0 = 40, W = (m) => m * k;
  let g = `<rect x="${x0}" y="70" width="${W(tora)}" height="34" rx="2" style="fill:${C.t2}"/>` + ln(x0 + 8, 87, x0 + W(tora) - 8, 87, '#ffffff', 2, '14 12');
  if (dth) g += `<rect x="${x0}" y="70" width="${W(dth)}" height="34" style="fill:${C.t3}"/>` + ln(x0 + W(dth), 66, x0 + W(dth), 108, C.w, 3) + tx(x0 + W(dth), 60, 'cabeceira deslocada', { z: 10, c: C.t2 });
  if (cwy) g += `<rect x="${x0 + W(tora)}" y="58" width="${W(cwy)}" height="58" style="fill:none;stroke:${C.b}" stroke-width="1.5" stroke-dasharray="6 4"/>` + tx(x0 + W(tora) + W(cwy) / 2, 52, 'clearway', { z: 10, c: C.b });
  if (swy) g += `<rect x="${x0 + W(tora)}" y="70" width="${W(swy)}" height="34" style="fill:var(--warn-soft);stroke:${C.w}" stroke-width="1.5"/>` + tx(x0 + W(tora) + W(swy) / 2, 91, 'stopway', { z: 10, c: C.t });
  const bar = (y, from, len, label, c) => ln(x0 + W(from), y, x0 + W(from + len), y, c, 3) + ln(x0 + W(from), y - 5, x0 + W(from), y + 5, c, 2) + ln(x0 + W(from + len), y - 5, x0 + W(from + len), y + 5, c, 2) + tx(x0 + W(from) + 4, y - 6, label, { a: 'start', z: 10.5, c: C.t });
  g += bar(132, 0, tora, `TORA ${tora} m`, C.t2) + bar(150, 0, toda, `TODA ${toda} m`, C.b) + bar(168, 0, asda, `ASDA ${asda} m`, C.w) + bar(186, dth, lda, `LDA ${lda} m`, C.g);
  g += arrow(x0, 30, x0 + 70, 30, C.t3, 1.5) + tx(x0 + 76, 34, 'sentido da decolagem', { a: 'start', z: 10, c: C.t3 });
  $('[data-svg]', f).innerHTML = g;
  $('svg', f).setAttribute('viewBox', '0 0 700 196');
  for (const [k2, val] of Object.entries(v)) $(`[data-o="${k2}"]`, f).textContent = val + ' m';
  $('[data-o="tbl"]', f).innerHTML = [['TORA', 'pista disponível para a corrida', tora], ['TODA', `TORA + clearway (${tora} + ${cwy})`, toda], ['ASDA', `TORA + stopway (${tora} + ${swy})`, asda], ['LDA', `pista − cabeceira deslocada (${tora} − ${dth})`, lda]].map((r) => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td class="num">${r[2]} m</td></tr>`).join('');
  const m = $('[data-o="msg"]', f);
  m.textContent = cwy > maxc ? `Atenção: a clearway de ${cwy} m excede o limite de metade da TORA (${maxc} m) previsto no RBAC 154.` : `Clearway dentro do limite: até ${maxc} m, metade da TORA.`;
  m.style.color = cwy > maxc ? 'var(--bad-text)' : 'var(--text-2)';
}
export function mountDiagrams(root) {
  $$('[data-diagram="pista"]', root).forEach((f) => { drawPista(f); f.addEventListener('input', () => drawPista(f)); });
  $$('details.acc', root).forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('[data-diagram="pista"]', d).forEach(drawPista); }));
}
