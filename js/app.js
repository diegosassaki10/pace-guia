// Liga a interface aos módulos de cálculo. Nenhum texto digitado pelo aluno é reexibido
// como HTML: só números e frases fixas entram nos templates.
import { parseTime, parseDistanceMeters, maskTime, formatPace, formatDuration } from './format.js';
import {
  cooperVo2, cooperAvgPaceSecPerKm, projectRaces, zonesFromPace, criticalSpeed, plausiblePace,
} from './calc.js';
import { saveResult, loadResult } from './storage.js';
import { buildSummary } from './summary.js';

const $ = (sel) => document.querySelector(sel);
const KEYS = ['cooper', 't3', 't5'];
const DIST = { t3: 3000, t5: 5000 };
const inputs = Object.fromEntries(KEYS.map((k) => [k, $(`#in-${k}`)]));

/* ---------- leitura dos campos ---------- */

function readCooper() {
  const text = inputs.cooper.value.trim();
  if (!text) return { status: 'empty' };
  const d = parseDistanceMeters(text);
  if (d === null) return { status: 'invalid', msg: 'Digite a distância em metros, por exemplo 2400.' };
  if (!plausiblePace(cooperAvgPaceSecPerKm(d))) {
    return { status: 'invalid', msg: 'Essa distância não parece certa para 12 minutos. Confira o valor em metros.' };
  }
  const vo2 = cooperVo2(d);
  if (!vo2) return { status: 'invalid', msg: 'Distância curta demais para estimar o VO₂máx. A conta começa em 1000 m.' };
  return { status: 'ok', d, vo2, pace: cooperAvgPaceSecPerKm(d) };
}

function readTime(key) {
  const text = inputs[key].value.trim();
  if (!text) return { status: 'empty' };
  const sec = parseTime(text);
  if (sec === null) return { status: 'invalid', msg: 'Use minutos e segundos, por exemplo 25:10.' };
  if (!plausiblePace(sec / (DIST[key] / 1000))) {
    return { status: 'invalid', msg: 'Esse tempo não parece certo para a distância. Confira o formato mm:ss.' };
  }
  return { status: 'ok', sec, pace: sec / (DIST[key] / 1000) };
}

/* ---------- pedaços de HTML ---------- */

const range = (a, b) => `${a}–${b}`;
const pace = (s) => `${formatPace(s)} /km`;

function cooperHtml(r) {
  const lo = Math.round(r.vo2.low);
  const hi = Math.round(r.vo2.high);
  return `
    <dl class="res">
      <div><dt>VO₂máx estimado</dt>
        <dd class="big"><mark>${range(lo, hi)}</mark><small>mL/kg/min</small></dd></div>
      <div><dt>Pace médio no teste</dt><dd>${pace(r.pace)}</dd></div>
    </dl>
    ${r.vo2.outsideRange ? '<div class="avisos"><p>Essa distância está fora da faixa em que a equação foi testada (1770 a 3218 m). Leia a faixa com mais cautela.</p></div>' : ''}
    <p class="nota"><span class="selo">Nível B</span> Estimativa de campo, não medida. Serve para acompanhar sua evolução.</p>`;
}

function projectionHtml(sec, fromM) {
  const p = projectRaces(sec, fromM);
  const km = (m) => m / 1000;
  const row = (label, t, extra = '') =>
    `<tr${extra}><td>${label}</td><td>${pace(t.sec / km(t.m))}</td><td>${formatDuration(t.sec)}</td></tr>`;
  const rangeRow = (label, r, m) =>
    `<tr><td>${label}</td><td>${range(formatPace(r.fast / km(m)), formatPace(r.slow / km(m)))} /km</td>` +
    `<td>${range(formatDuration(r.fast), formatDuration(r.slow))}</td></tr>`;
  const own = fromM === 5000 ? ' class="alvo"' : '';
  return `
    <table>
      <thead><tr><th scope="col">Prova</th><th scope="col">Pace</th><th scope="col">Tempo</th></tr></thead>
      <tbody>
        ${row('5 km', { sec: p.k5, m: 5000 }, own)}
        ${row('10 km', { sec: p.k10, m: 10000 })}
        ${rangeRow('Meia (21 km)', p.half, 21097.5)}
        ${rangeRow('Maratona (42 km)', p.full, 42195)}
      </tbody>
    </table>
    <p class="nota"><span class="selo">Nível B</span> 5 e 10 km. <span class="selo">Nível C</span> Meia e maratona saem em faixa: projetar prova longa de um teste curto costuma sair otimista.</p>`;
}

function timeHtml(r, fromM) {
  return `
    <dl class="res">
      <div><dt>Seu pace no teste</dt><dd class="big"><mark>${formatPace(r.pace)}</mark><small>/km</small></dd></div>
    </dl>
    ${projectionHtml(r.sec, fromM)}`;
}

function zonesTable(refPace) {
  const rows = zonesFromPace(refPace).map((z) =>
    `<tr${z.id === 'Z4' ? ' class="alvo"' : ''}><td>${z.id}</td><td>${range(formatPace(z.fastSecPerKm), formatPace(z.slowSecPerKm))} /km</td><td>${z.label}</td></tr>`).join('');
  return `<table><thead><tr><th scope="col">Zona</th><th scope="col">Pace</th><th scope="col">Esforço</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/* ---------- renderização ---------- */

function setOut(key, html) { $(`#out-${key}`).innerHTML = html; }
function setChip(key, text) {
  const chip = $(`#chip-${key}`);
  chip.hidden = !text;
  chip.textContent = text || '';
}

function render() {
  const c = readCooper();
  const t3 = readTime('t3');
  const t5 = readTime('t5');

  // Cooper
  if (c.status === 'empty') { setOut('cooper', ''); setChip('cooper', ''); }
  else if (c.status === 'invalid') { setOut('cooper', `<p class="erro">${c.msg}</p>`); setChip('cooper', ''); }
  else { setOut('cooper', cooperHtml(c)); setChip('cooper', `VO₂máx ${Math.round(c.vo2.low)}–${Math.round(c.vo2.high)}`); }

  // 3 km e 5 km
  for (const [key, r, from] of [['t3', t3, 3000], ['t5', t5, 5000]]) {
    if (r.status === 'empty') { setOut(key, ''); setChip(key, ''); }
    else if (r.status === 'invalid') { setOut(key, `<p class="erro">${r.msg}</p>`); setChip(key, ''); }
    else { setOut(key, timeHtml(r, from)); setChip(key, `${formatPace(r.pace)} /km`); }
  }

  // velocidade crítica (precisa dos dois)
  const vcBlock = $('#block-vc');
  let cv = null;
  if (t3.status === 'ok' && t5.status === 'ok') {
    const r = criticalSpeed(t3.sec, t5.sec);
    if (r.ok) {
      cv = r;
      const d = r.dPrime === null ? '' :
        `<div><dt>Reserva acima da VC (D′), informação secundária</dt><dd>${Math.round(r.dPrime)} m</dd></div>`;
      const avisos = r.warnings.length
        ? `<div class="avisos">${r.warnings.map((w) => `<p>${w}</p>`).join('')}</div>` : '';
      $('#out-vc').innerHTML = `
        <dl class="res">
          <div><dt>Pace da velocidade crítica</dt><dd class="big"><mark>${formatPace(r.cvPaceSecPerKm)}</mark><small>/km</small></dd></div>
          ${d}
        </dl>
        ${avisos}
        <p class="nota"><span class="selo">Nível B</span> O D′ de duas tentativas é impreciso. Não use para decidir estratégia de prova.</p>`;
    } else {
      $('#out-vc').innerHTML = `<p class="erro">${r.reason}</p>`;
    }
    vcBlock.hidden = false;
  } else {
    vcBlock.hidden = true;
  }

  // zonas: velocidade crítica se houver, senão o 10 km projetado do teste preenchido
  const zonesBlock = $('#block-zonas');
  let refPace = null;
  let basis = '';
  if (cv) { refPace = cv.cvPaceSecPerKm; basis = 'a velocidade crítica'; }
  else if (t5.status === 'ok') { refPace = projectRaces(t5.sec, 5000).k10 / 10; basis = 'o seu 10 km projetado a partir do teste de 5 km'; }
  else if (t3.status === 'ok') { refPace = projectRaces(t3.sec, 3000).k10 / 10; basis = 'o seu 10 km projetado a partir do teste de 3 km'; }
  if (refPace) {
    $('#out-zonas').innerHTML = `${zonesTable(refPace)}
      <p class="nota"><span class="selo">Nível C</span> Zonas por convenção de prática, tendo como referência ${basis}. Não são limiares medidos. A Z4 fica em volta da referência.</p>`;
    zonesBlock.hidden = false;
  } else {
    zonesBlock.hidden = true;
  }

  // resumo para WhatsApp: o aluno escolhe o contato na própria conversa
  const summary = buildSummary({
    cooperM: c.status === 'ok' ? c.d : undefined,
    t3: t3.status === 'ok' ? t3.sec : undefined,
    t5: t5.status === 'ok' ? t5.sec : undefined,
  });
  $('#share-wrap').hidden = !summary;
  $('#share').href = summary ? `https://wa.me/?text=${encodeURIComponent(summary)}` : '#';
}

/* ---------- raias ---------- */

function openLane(key) {
  for (const k of KEYS) {
    const open = k === key && $(`#head-${k}`).getAttribute('aria-expanded') !== 'true';
    $(`#head-${k}`).setAttribute('aria-expanded', String(open));
    $(`#body-${k}`).hidden = !open;
    if (open) inputs[k].focus();
  }
}
for (const k of KEYS) $(`#head-${k}`).addEventListener('click', () => openLane(k));

/* ---------- campos ---------- */

for (const k of ['t3', 't5']) {
  inputs[k].addEventListener('input', () => {
    inputs[k].value = maskTime(inputs[k].value);
    saveResult(k, inputs[k].value);
    render();
  });
}
inputs.cooper.addEventListener('input', () => {
  saveResult('cooper', inputs.cooper.value);
  render();
});

/* ---------- abas ---------- */

const TABS = ['inicio', 'cooper', 't3', 't5', 'fontes'];
function showTab(name, focus = false) {
  for (const t of TABS) {
    const sel = t === name;
    const btn = $(`#tab-${t}`);
    btn.setAttribute('aria-selected', String(sel));
    btn.tabIndex = sel ? 0 : -1;
    $(`#panel-${t}`).hidden = !sel;
    if (sel && focus) btn.focus();
  }
  window.scrollTo(0, 0);
}
for (const t of TABS) $(`#tab-${t}`).addEventListener('click', () => showTab(t));
$('.tabs ul').addEventListener('keydown', (e) => {
  const i = TABS.findIndex((t) => $(`#tab-${t}`).getAttribute('aria-selected') === 'true');
  const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  showTab(TABS[(i + next + TABS.length) % TABS.length], true);
});

/* ---------- início ---------- */

for (const k of KEYS) {
  const saved = loadResult(k);
  if (saved) inputs[k].value = k === 'cooper' ? saved : maskTime(saved);
}
render();
