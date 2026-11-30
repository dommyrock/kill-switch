import { loadData, esc, fmtUsd, setStats, TIER_LABEL, DIMS } from './data.js';

const W = 1000, H = 720, CX = 500, CY = 360;
const KINDS = { actor: 'ACTOR', tool: 'TOOL', vuln: 'EXPLOIT', target: 'TARGET', layer: 'LAYER' };
const pct = (x, y) => `left:${(x / W * 100).toFixed(3)}%;top:${(y / H * 100).toFixed(3)}%`;
const line = (x1, y1, x2, y2, cls) => `<line class="${cls}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;

export async function initMaze() {
  const d = await loadData();
  const A = d.attacks;
  const byId = Object.fromEntries(A.map((a) => [a.id, a]));
  setStats(A);

  const st = {
    focus: byId[location.hash.slice(1)] ? location.hash.slice(1) : 'notpetya-2017',
    q: '',
    tiers: { S: true, A: true, B: true, C: true },
    kinds: { actor: true, tool: true, vuln: true, target: true, layer: true },
  };
  const $ = (id) => document.getElementById(id);

  // decorative rays — the thumbnail's radial burst, bent at a ring
  const rays = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2 + 0.05;
    const b = a + (i % 2 ? 0.1 : -0.1);
    const c = b + (i % 2 ? 0.04 : -0.04);
    const p1 = [CX + 300 * Math.cos(b), CY + 215 * Math.sin(b)];
    rays.push(line(CX + 80 * Math.cos(a), CY + 58 * Math.sin(a), p1[0], p1[1], 'ray'), line(p1[0], p1[1], CX + 620 * Math.cos(c), CY + 450 * Math.sin(c), 'ray'));
  }
  $('rays').innerHTML = rays.join('');
  const svgStyle = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  svgStyle.textContent = `
    .ray{stroke:rgba(224,32,27,.14);stroke-width:2;stroke-dasharray:9 7}
    .s1{stroke:var(--sig);stroke-width:3;stroke-dasharray:11 7}
    .s2{stroke:var(--sig);stroke-width:2;stroke-dasharray:6 6;opacity:.5}
    .s1{stroke-dashoffset:0;animation:march 1.2s linear infinite}
    @keyframes march{to{stroke-dashoffset:-18}}`;
  $('wires').prepend(svgStyle);

  const K = (k, v) => `${k}:${v}`;
  const keysOf = (a) => [...a.ac.filter((x) => x !== 'unknown').map((v) => K('actor', v)), ...a.tl.map((v) => K('tool', v)), ...a.v.map((v) => K('vuln', v))];

  const chips = (el, obj, labels, onToggle) => {
    el.innerHTML = Object.keys(labels).map((k) => `<button class="chip" data-k="${k}" aria-pressed="${obj[k]}">${labels[k]}</button>`).join('');
    el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; obj[b.dataset.k] = !obj[b.dataset.k]; onToggle(); };
  };
  const tierLabels = Object.fromEntries(Object.entries(TIER_LABEL).map(([t, l]) => [t, `${t} · ${l}`]));
  const renderChips = () => {
    chips($('tier-chips'), st.tiers, tierLabels, renderAll);
    chips($('kind-chips'), st.kinds, KINDS, renderAll);
  };

  function renderList() {
    const q = st.q.trim().toLowerCase();
    const shown = A.filter((a) => st.tiers[a.t] && (!q || a.n.toLowerCase().includes(q) || a.id.includes(q) || a.ac.some((x) => x.includes(q)) || a.tl.some((x) => x.includes(q))));
    $('list-count').textContent = `${shown.length} of ${A.length} attacks`;
    $('list').innerHTML = shown.map((a) => `<button class="li" data-id="${a.id}" aria-current="${a.id === st.focus}"><span class="tier t-${a.t}">${a.t}</span><span class="nm">${esc(a.n)}</span><span class="yr">${a.y}</span></button>`).join('');
  }

  function renderStage() {
    const F = byId[st.focus];
    const cnt = {};
    A.forEach((a) => { if (a.id !== F.id) keysOf(a).forEach((k) => { cnt[k] = (cnt[k] || 0) + 1; }); });
    const byCnt = (kind) => (x, y) => (cnt[K(kind, y)] || 0) - (cnt[K(kind, x)] || 0);

    let ents = [];
    if (st.kinds.actor) F.ac.filter((x) => x !== 'unknown').forEach((v) => ents.push({ key: K('actor', v), label: `${v}.actor` }));
    if (st.kinds.tool) [...F.tl].sort(byCnt('tool')).slice(0, 6).forEach((v) => ents.push({ key: K('tool', v), label: `${v}.tool` }));
    if (st.kinds.vuln) [...F.v].sort(byCnt('vuln')).slice(0, 4).forEach((v) => ents.push({ key: K('vuln', v), label: `${v.toLowerCase()}.exploit` }));
    if (st.kinds.target) F.tc.filter((t) => t[1] !== 'c').slice(0, 6).forEach((t) => ents.push({ key: K('target', t[0]), label: `${t[0].toLowerCase()}.target` }));
    if (st.kinds.layer) F.ly.slice(0, 4).forEach((v) => ents.push({ key: K('layer', v), label: `${v}.layer` }));
    ents = ents.slice(0, 22);

    const n = ents.length || 1;
    const segs = [], nodes = [];
    ents.forEach((e, i) => {
      const a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n;
      const ae = a + (i % 2 ? 0.12 : -0.12);
      const x = CX + 265 * Math.cos(a), y = CY + 190 * Math.sin(a);
      const ex = CX + 150 * Math.cos(ae), ey = CY + 108 * Math.sin(ae);
      segs.push(line(CX + 46 * Math.cos(ae), CY + 46 * Math.sin(ae), ex, ey, 's1'), line(ex, ey, x, y, 's1'));
      const c = Math.cos(a), s = Math.sin(a);
      const tf = c > 0.2 ? 'translate(10px,-50%)' : c < -0.2 ? 'translate(calc(-100% - 10px),-50%)' : s > 0 ? 'translate(-50%,10px)' : 'translate(-50%,calc(-100% - 10px))';
      Object.assign(e, { x, y, a });
      nodes.push(`<i class="r1dot" style="${pct(x, y)}"></i><span class="r1" style="${pct(x, y)};transform:${tf}">${esc(e.label)}</span>`);
    });
    const entByKey = Object.fromEntries(ents.map((e) => [e.key, e]));

    const ex = {};
    F.rel.forEach(([t, ty]) => { ex[t] = ty; });
    A.forEach((o) => o.rel.forEach(([t, ty]) => { if (t === F.id && !ex[o.id]) ex[o.id] = ty; }));
    const fset = new Set(keysOf(F));
    const rel = A.filter((o) => o.id !== F.id).map((o) => {
      const sh = keysOf(o).filter((k) => fset.has(k));
      return { o, sh, ex: ex[o.id], score: sh.length * 2 + (ex[o.id] ? 3 : 0) };
    }).filter((r) => r.score > 0 && st.tiers[r.o.t]).sort((p, q) => q.score - p.score || q.o.s - p.o.s).slice(0, 12);
    const norm = (a) => (a + Math.PI / 2 + 4 * Math.PI) % (2 * Math.PI);
    rel.forEach((r) => { const k = r.sh.find((k2) => entByKey[k2]); r.anchor = k ? entByKey[k] : null; r.aa = r.anchor ? r.anchor.a : -Math.PI / 2; });
    rel.sort((p, q) => norm(p.aa) - norm(q.aa));

    const m = rel.length || 1;
    const segs2 = [];
    rel.forEach((r, j) => {
      const a = -Math.PI / 2 + (j + 0.5) * 2 * Math.PI / m + 0.14;
      const x = CX + 392 * Math.cos(a), y = CY + 298 * Math.sin(a);
      segs2.push(r.anchor ? line(r.anchor.x, r.anchor.y, x, y, 's2') : line(CX + 46 * Math.cos(a), CY + 46 * Math.sin(a), x, y, 's2'));
      const c = Math.cos(a), s = Math.sin(a);
      const right = c > 0.2, left = c < -0.2;
      const tf = right ? 'translate(4px,-50%)' : left ? 'translate(calc(-100% - 4px),-50%)' : s > 0 ? 'translate(-50%,2px)' : 'translate(-50%,calc(-100% - 2px))';
      const why = r.ex || `via ${r.sh[0].split(':')[1].toLowerCase()}`;
      nodes.push(`<button class="r2" data-id="${r.o.id}" aria-label="Focus ${esc(r.o.n)} (${r.o.y})" style="${pct(x, y)};transform:${tf};text-align:${right ? 'left' : left ? 'right' : 'center'}"><b>${esc(r.o.id.replace(/-(\d{4})$/, '.$1'))}</b><small>${esc(why)}</small></button>`);
    });

    $('segs').innerHTML = segs.join('');
    $('segs2').innerHTML = segs2.join('');
    $('nodes').innerHTML = nodes.join('');
    $('core-label').textContent = F.n.toUpperCase();
  }

  function renderTimeline() {
    const TH = { S: 46, A: 34, B: 24, C: 14 };
    const perYear = {};
    $('ticks').innerHTML = [...A].sort((p, q) => p.y - q.y || q.s - p.s).filter((a) => st.tiers[a.t]).map((a) => {
      const i = (perYear[a.y] = (perYear[a.y] || 0) + 1);
      const on = a.id === st.focus;
      return `<i style="left:${((a.y - 1988 + (i - 1) * 0.17) / 39 * 100).toFixed(2)}%;height:${on ? 56 : TH[a.t]}px;background:${on ? '#fff' : `var(--tier-${a.t})`}"></i>`;
    }).join('');
    $('years').innerHTML = [1988, 1995, 2000, 2005, 2010, 2015, 2020, 2026].map((y) => `<span style="left:${((y - 1988) / 39 * 100).toFixed(2)}%">${y}</span>`).join('');
  }

  function renderDossier() {
    const F = byId[st.focus];
    const span = (F.ds || '').slice(0, 7) + (F.de && F.de.slice(0, 4) !== (F.ds || '').slice(0, 4) ? ` → ${F.de.slice(0, 7)}` : '');
    $('dossier').innerHTML = `
      <div style="display:flex;align-items:center;gap:10px"><span class="tier t-${F.t}" style="font-size:13px;padding:6px 10px;letter-spacing:.06em">${F.t} · ${TIER_LABEL[F.t]}</span><span class="pix" style="font-size:18px;color:var(--text-dim)">${esc(span)}</span></div>
      <div><h1>${esc(F.n)}</h1>${F.al.length ? `<p class="al">a.k.a. ${esc(F.al.join(' · '))}</p>` : ''}</div>
      <div class="score"><b>${F.s}</b><span>/100 severity</span></div>
      <div class="dims">${F.d.map((v, i) => `<div class="dim"><span>${DIMS[i]}</span><span class="blks" role="img" aria-label="${DIMS[i]} ${v} of 5">${[0, 1, 2, 3, 4].map((j) => `<i class="${j < v ? 'on' : ''}"></i>`).join('')}</span><span class="pix" style="font-size:18px;color:var(--text-mute)">${v}/5</span></div>`).join('')}</div>
      <dl>
        <dt>LOSS</dt><dd>${fmtUsd(F.loss)}</dd>
        <dt>ACTOR</dt><dd>${esc(F.an.join(', ') || 'unattributed')}</dd>
        <dt>CONFIDENCE</dt><dd>${esc(F.conf)}</dd>
        <dt>TYPE</dt><dd>${esc(F.ct.join(' · '))}</dd>
      </dl>
      <p>${esc(F.sum)}</p>
      ${F.why ? `<div class="why"><span class="kicker">WHY IT MATTERS</span><p>${esc(F.why)}</p></div>` : ''}
      <div class="why"><span class="kicker">SOURCES · ${F.src}</span><ul>${F.sources.map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>${s.p ? ` <span style="color:var(--text-mute)">— ${esc(s.p)}</span>` : ''}</li>`).join('')}</ul></div>`;
  }

  function renderAll() { renderChips(); renderList(); renderStage(); renderTimeline(); renderDossier(); }
  function focus(id) {
    if (!byId[id]) return;
    st.focus = id;
    history.replaceState(null, '', `#${id}`);
    renderList(); renderStage(); renderTimeline(); renderDossier();
  }

  $('q').addEventListener('input', (e) => { st.q = e.target.value; renderList(); });
  $('list').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) focus(b.dataset.id); });
  $('nodes').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) focus(b.dataset.id); });
  window.addEventListener('hashchange', () => focus(location.hash.slice(1)));
  renderAll();
}
