// The Maze — force-directed network of all attacks.
// Critical attacks (tier S/A) are hubs pulled to the centre; every other attack clusters around
// the hub it is most strongly related to. Links = explicit relation, shared actor, shared tool/exploit.
import { forceSimulation, forceLink, forceManyBody, forceCollide, forceRadial, forceX, forceY } from 'd3-force';
import { select } from 'd3-selection';
import { zoom, zoomIdentity } from 'd3-zoom';
import { drag } from 'd3-drag';
import 'd3-transition';
import { loadData, esc, fmtUsd, setStats, TIER_LABEL, DIMS } from './data.js';

const COMMON_TOOLS = new Set(['mimikatz', 'psexec', 'cobalt-strike', 'powershell', 'wmi', 'wmic', 'rdp', 'remote-desktop', 'anydesk', 'teamviewer', 'rclone', 'adfind', 'ngrok', 'impacket']);
const HUB_TIERS = new Set(['S', 'A']);
const LABEL_MIN = 62; // only attacks scoring >= this show their name permanently; the rest on hover/focus
const W_EXPLICIT = 5, W_ACTOR = 3, W_VULN = 2, W_TOOL = 2, W_TOOL_COMMON = 0.5;

export async function initMaze() {
  const d = await loadData();
  const A = d.attacks;
  setStats(A);
  const $ = (id) => document.getElementById(id);
  const byId = new Map(A.map((a) => [a.id, a]));

  // ---------- relations ----------
  const pairs = new Map(); // "a|b" -> { w, why: [] }
  const add = (a, b, w, why) => {
    if (a === b) return;
    const k = a < b ? `${a}|${b}` : `${b}|${a}`;
    const p = pairs.get(k) ?? { w: 0, why: [], kinds: new Set() };
    p.w += w; p.why.push(why.text); p.kinds.add(why.kind);
    pairs.set(k, p);
  };
  const index = (getter, kind, weight, label) => {
    const inv = new Map();
    A.forEach((a) => getter(a).forEach((x) => { if (!inv.has(x)) inv.set(x, []); inv.get(x).push(a.id); }));
    inv.forEach((ids, x) => {
      if (ids.length > 14) return; // too generic to mean anything
      const w = typeof weight === 'function' ? weight(x) : weight;
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) add(ids[i], ids[j], w, { kind, text: label(x) });
    });
  };
  index((a) => a.ac.filter((x) => x !== 'unknown'), 'actor', W_ACTOR, (x) => `same actor · ${x}`);
  index((a) => a.v, 'vuln', W_VULN, (x) => `same exploit · ${x.toLowerCase()}`);
  index((a) => a.tl, 'tool', (x) => (COMMON_TOOLS.has(x) ? W_TOOL_COMMON : W_TOOL), (x) => `shared tool · ${x}`);
  A.forEach((a) => a.rel.forEach(([t, type]) => { if (byId.has(t)) add(a.id, t, W_EXPLICIT, { kind: 'explicit', text: `${type.replace(/-/g, ' ')}` }); }));

  // keep each node's 3 strongest links + every explicit one → readable, still connected
  const perNode = new Map(A.map((a) => [a.id, []]));
  pairs.forEach((p, k) => { const [a, b] = k.split('|'); perNode.get(a).push([k, p.w]); perNode.get(b).push([k, p.w]); });
  const keep = new Set();
  perNode.forEach((list) => list.sort((x, y) => y[1] - x[1]).slice(0, 3).forEach(([k]) => keep.add(k)));
  pairs.forEach((p, k) => { if (p.kinds.has('explicit')) keep.add(k); });

  const kindOf = (p) => (p.kinds.has('explicit') ? 'explicit' : p.kinds.has('actor') ? 'actor' : 'tool');
  const links = [...keep].map((k) => { const [s, t] = k.split('|'); const p = pairs.get(k); return { source: s, target: t, w: p.w, why: [...new Set(p.why)], kind: kindOf(p) }; });

  // ---------- nodes + cluster parent ----------
  const nodes = A.map((a) => ({ id: a.id, a, hub: HUB_TIERS.has(a.t), r: 4 + Math.pow(a.s / 100, 2) * 26 }));
  const N = new Map(nodes.map((n) => [n.id, n]));
  nodes.forEach((n) => {
    if (n.hub) return;
    let best = null, bw = 0;
    pairs.forEach((p, k) => {
      const [x, y] = k.split('|'); const other = x === n.id ? y : y === n.id ? x : null;
      if (other && N.get(other).hub && p.w > bw) { bw = p.w; best = other; }
    });
    n.parent = best;
  });
  const parentLinks = nodes.filter((n) => n.parent).map((n) => ({ source: n.id, target: n.parent, parent: true }));
  const neighbors = new Map(A.map((a) => [a.id, new Set()]));
  links.forEach((l) => { neighbors.get(l.source).add(l.target); neighbors.get(l.target).add(l.source); });

  // ---------- svg ----------
  const host = $('net');
  const svg = select(host).append('svg').attr('class', 'net-svg').attr('role', 'img').attr('aria-label', 'Network of cyber attacks linked by shared actors, tools and exploits');
  const defs = svg.append('defs');
  defs.append('filter').attr('id', 'nglow').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%')
    .call((f) => { f.append('feGaussianBlur').attr('stdDeviation', 4).attr('result', 'b'); const m = f.append('feMerge'); m.append('feMergeNode').attr('in', 'b'); m.append('feMergeNode').attr('in', 'SourceGraphic'); });
  const root = svg.append('g');
  const gLinks = root.append('g').attr('class', 'links');
  const gNodes = root.append('g').attr('class', 'nodes');
  const gLabels = root.append('g').attr('class', 'labels').attr('aria-hidden', 'true'); // titles above every node

  const linkSel = gLinks.selectAll('path').data(links).join('path').attr('class', (l) => `lk lk-${l.kind}`).style('--w', (l) => Math.min(2.4, 1 + l.w * 0.2).toFixed(2));
  const nodeSel = gNodes.selectAll('g').data(nodes).join('g')
    .attr('class', (n) => `nd t-${n.a.t}${n.hub ? ' hub' : ''}${n.a.s >= LABEL_MIN ? ' named' : ''}`)
    .attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', (n) => `${n.a.n}, ${n.a.y}, tier ${n.a.t}, severity ${n.a.s}`);
  nodeSel.filter((n) => n.a.t === 'S').append('circle').attr('class', 'halo').attr('r', (n) => n.r + 7);
  nodeSel.append('circle').attr('class', 'dot').attr('r', (n) => n.r);
  const labelSel = gLabels.selectAll('g').data(nodes).join('g')
    .attr('class', (n) => `lg t-${n.a.t}${n.hub ? ' hub' : ''}${n.a.s >= LABEL_MIN ? ' named' : ''}`);
  const textSel = labelSel.append('text').attr('class', 'lbl').attr('x', (n) => n.r + 6).attr('dy', '0.35em').text((n) => (n.a.n.length > 36 ? n.a.n.slice(0, 34).trimEnd() + '…' : n.a.n));
  nodeSel.filter((n) => n.hub).append('text').attr('class', 'score').attr('text-anchor', 'middle').attr('dy', '0.36em').text((n) => n.a.s);

  // ---------- simulation ----------
  let mode = 'clusters';
  let width = host.clientWidth, height = host.clientHeight;
  const R = () => Math.min(width, height) * 0.46;
  const sim = forceSimulation(nodes)
    .force('link', forceLink(links).id((n) => n.id).distance((l) => 60 + 140 / (1 + l.w)).strength((l) => Math.min(0.25, 0.04 * l.w)))
    .force('parent', forceLink(parentLinks).id((n) => n.id).distance((l) => l.target.r + 26 + l.source.r).strength(0.55))
    .force('charge', forceManyBody().strength((n) => (n.hub ? -520 : -60)))
    .force('collide', forceCollide((n) => n.r + (n.hub ? 18 : 5)).iterations(2))
    .on('tick', ticked)
    .stop();

  function applyMode(alpha = 0.6, run = true) {
    if (mode === 'clusters') {
      sim.force('radial', forceRadial((n) => (n.hub ? (1 - n.a.s / 100) * R() * 1.25 : R() * 0.95), width / 2, height / 2).strength((n) => (n.hub ? 0.35 : 0.04)));
      sim.force('x', forceX(width / 2).strength(0.015)).force('y', forceY(height / 2).strength(0.02));
      sim.force('parent').strength(0.55);
    } else {
      const x0 = 70, x1 = width - 70;
      const yr = (y) => x0 + ((y - 1988) / (2026 - 1988)) * (x1 - x0);
      const lane = { S: 0.22, A: 0.4, B: 0.6, C: 0.8 };
      sim.force('radial', null);
      sim.force('x', forceX((n) => yr(n.a.y)).strength(0.9)).force('y', forceY((n) => lane[n.a.t] * height).strength(0.25));
      sim.force('parent').strength(0.02);
    }
    $('axis').hidden = mode !== 'timeline';
    if (mode === 'timeline') drawAxis();
    sim.alpha(alpha);
    if (run) { finishTween(); sim.restart(); } // land any tween first: the live sim and the tween must not both write positions
  }

  function drawAxis() {
    const x0 = 70, x1 = width - 70;
    $('axis').innerHTML = [1988, 1995, 2000, 2005, 2010, 2015, 2020, 2026].map((y) => `<span style="left:${x0 + ((y - 1988) / 38) * (x1 - x0)}px">${y}</span>`).join('')
      + ['S', 'A', 'B', 'C'].map((t, i) => `<em style="top:${[0.22, 0.4, 0.6, 0.8][i] * 100}%">${t} · ${TIER_LABEL[t]}</em>`).join('');
  }

  function curve(l) {
    const sx = l.source.x, sy = l.source.y, tx = l.target.x, ty = l.target.y;
    const dx = tx - sx, dy = ty - sy, len = Math.hypot(dx, dy) || 1;
    const bend = Math.min(40, len * 0.14);
    const mx = (sx + tx) / 2 - (dy / len) * bend, my = (sy + ty) / 2 + (dx / len) * bend;
    return `M${sx},${sy}Q${mx},${my} ${tx},${ty}`;
  }
  let tickN = 0;
  function ticked(force) {
    if (force !== true && sim.alpha() > 0.08 && (tickN++ & 1)) return; // halve SVG writes while the layout is hot
    linkSel.attr('d', curve);
    nodeSel.attr('transform', (n) => `translate(${n.x},${n.y})`);
    labelSel.attr('transform', (n) => `translate(${n.x},${n.y})`);
  }

  // ---------- relayout: solve the next layout off-screen, then one eased tween that only touches what moves ----------
  // (a live simulation here would rewrite every link/node each frame for seconds and re-raster the whole SVG).
  // `then` runs once the nodes have landed: camera moves go there, never alongside the tween, because SVG content
  // changing under the zoom's CSS scale forces a full re-raster of the scaled layer every frame (~9x the raster cost).
  let tween = 0, tweenEnd = null, tweenThen = null;
  function relayout(alpha, maxTicks, dur = 520, then = null, minAlpha = 0.02) {
    finishTween();
    if (!settled) { then?.(); return; } // the initial settle is still solving (and will honour any new pins)
    svg.interrupt(); // a camera move still in flight commits where it is (d3-zoom ends the gesture on interrupt)
    sim.stop();
    const from = nodes.map((n) => [n.x, n.y]);
    sim.alpha(alpha);
    for (let i = 0; i < maxTicks && sim.alpha() > minAlpha; i++) sim.tick();
    sim.alpha(0);
    if (sim.alphaTarget() > 0) { ticked(true); sim.restart(); then?.(); return; } // a drag is live: keep its simulation running
    const to = nodes.map((n) => [n.x, n.y]);
    const moved = new Set(nodes.filter((n, i) => Math.abs(to[i][0] - from[i][0]) + Math.abs(to[i][1] - from[i][1]) > 0.5));
    // every node goes back to where it is drawn: movers are tweened to `to`, the rest stay put so data never drifts from the DOM
    nodes.forEach((n, i) => { n.vx = n.vy = 0; n.x = from[i][0]; n.y = from[i][1]; });
    if (!moved.size) { then?.(); return; }
    const mNodes = nodeSel.filter((n) => moved.has(n)), mLabels = labelSel.filter((n) => moved.has(n));
    const mLinks = linkSel.filter((l) => moved.has(l.source) || moved.has(l.target));
    const draw = () => {
      mLinks.attr('d', curve);
      mNodes.attr('transform', (n) => `translate(${n.x},${n.y})`);
      mLabels.attr('transform', (n) => `translate(${n.x},${n.y})`);
    };
    const idx = new Map(nodes.map((n, i) => [n, i]));
    const t0 = performance.now();
    tweenThen = then;
    tweenEnd = () => { moved.forEach((n) => { const [x, y] = to[idx.get(n)]; n.x = x; n.y = y; }); draw(); tween = 0; tweenEnd = null; tweenThen = null; };
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      if (k >= 1) { const f = tweenThen; tweenEnd(); f?.(); return; }
      const e = 1 - Math.pow(1 - k, 3);
      moved.forEach((n) => { const i = idx.get(n); n.x = from[i][0] + (to[i][0] - from[i][0]) * e; n.y = from[i][1] + (to[i][1] - from[i][1]) * e; });
      draw();
      tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  }
  function finishTween() { if (tween) { cancelAnimationFrame(tween); tweenEnd(); } } // lands the nodes; skips `then`
  const camera = (t, dur) => () => svg.transition().duration(dur).call(zb.transform, t);

  // ---------- zoom / drag ----------
  // Zoom/pan is applied as a CSS transform on the <svg> (compositor-only, no SVG re-raster per frame)
  // and committed to the <g> transform when the gesture/transition ends.
  let committed = zoomIdentity;
  const zb = zoom().scaleExtent([0.35, 5])
    .on('start', (e) => {
      if (e.sourceEvent) tweenThen = null; // the user took the camera: don't yank it away when the tween lands
      svg.style('will-change', 'transform'); window.dispatchEvent(new CustomEvent('nnp:busy', { detail: true })); })
    .on('zoom', (e) => {
      const t = e.transform, k = t.k / committed.k;
      svg.style('transform', `translate(${t.x - committed.x * k}px,${t.y - committed.y * k}px) scale(${k})`);
    })
    .on('end', (e) => {
      committed = e.transform;
      root.attr('transform', committed);
      svg.style('transform', null).style('will-change', null);
      window.dispatchEvent(new CustomEvent('nnp:busy', { detail: false }));
    });
  svg.call(zb).on('dblclick.zoom', null);
  nodeSel.call(drag()
    .on('start', (e, n) => { finishTween(); n.fx = n.x; n.fy = n.y; })
    // heat the live simulation only once the pointer actually moves: a plain click must not re-raster the whole SVG
    .on('drag', (e, n) => { if (!sim.alphaTarget()) sim.alphaTarget(0.25).restart(); n.fx = e.x; n.fy = e.y; })
    .on('end', (e, n) => { if (!e.active) sim.alphaTarget(0); n.fx = null; n.fy = null; }));

  // ---------- focus / hover ----------
  let selected = null;
  const tip = $('tip');
  function highlight(id) {
    const nb = id ? neighbors.get(id) : null;
    host.classList.toggle('focusing', !!id);
    nodeSel.classed('on', (n) => !!id && (n.id === id || nb.has(n.id))).classed('me', (n) => n.id === id);
    labelSel.classed('on', (n) => !!id && (n.id === id || nb.has(n.id))).classed('me', (n) => n.id === id);
    linkSel.classed('on', (l) => !!id && (l.source.id === id || l.target.id === id));
  }
  nodeSel
    .on('mouseenter focus', (e, n) => {
      highlight(n.id);
      labelSel.classed('hov', (m) => m === n);
      const conns = links.filter((l) => l.source.id === n.id || l.target.id === n.id).sort((x, y) => y.w - x.w).slice(0, 5);
      tip.innerHTML = `<div class="tip-h"><span class="tier t-${n.a.t}">${n.a.t}</span><b>${esc(n.a.n)}</b><span class="num">${n.a.y} · ${n.a.s}/100</span></div>`
        + (conns.length ? `<ul>${conns.map((l) => { const o = l.source.id === n.id ? l.target : l.source; return `<li><i class="k-${l.kind}"></i>${esc(o.a.n)} <span>${esc(l.why.slice(0, 2).join(' · '))}</span></li>`; }).join('')}</ul>` : '<p>no strong links</p>');
      tip.hidden = false;
      moveTip(e);
    })
    .on('mousemove', moveTip)
    .on('mouseleave blur', () => { tip.hidden = true; labelSel.classed('hov', false); highlight(selected); })
    .on('click', (e, n) => focusNode(n.id, true))
    .on('keydown', (e, n) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusNode(n.id, true); } });
  function moveTip(e) {
    const b = host.getBoundingClientRect();
    const x = (e.clientX ?? b.left + b.width / 2) - b.left, y = (e.clientY ?? b.top + b.height / 2) - b.top;
    tip.style.left = `${Math.max(0, Math.min(x + 16, b.width - 340))}px`;
    tip.style.top = `${Math.max(0, Math.min(y + 16, b.height - 200))}px`;
  }
  svg.on('click', (e) => { if (e.target === svg.node() && (selected || ring.length)) clearFocus(); }); // nothing focused: don't re-heat the layout

  // ---------- ego ring: focused attack + its neighbours laid out so titles never collide ----------
  let ring = []; // nodes currently pinned into the ring (incl. the focused one)
  function releaseRing() {
    finishTween();
    ring.forEach((m) => { m.fx = null; m.fy = null; });
    textSel.attr('x', (m) => m.r + 6).attr('text-anchor', 'start');
    ring = [];
    host.classList.remove('ringed');
    labelSel.classed('ring', false);
  }
  function layoutRing(n) {
    releaseRing();
    const nb = [...neighbors.get(n.id)].map((id) => N.get(id)).filter((m) => tiers[m.a.t]);
    const cx = n.x, cy = n.y;
    // two columns: left half / right half by current x (minimal travel), each stacked by current y.
    // every node gets a vertical slot as tall as it needs, so titles never collide.
    nb.sort((p, q) => p.x - q.x);
    const half = Math.ceil(nb.length / 2);
    const sides = [nb.slice(0, half), nb.slice(half)].map((col) => col.sort((p, q) => p.y - q.y));
    const slot = (m) => Math.max(26, 2 * m.r + 8);
    const colH = sides.map((col) => col.reduce((h, m) => h + slot(m), 0));
    const R = Math.max(150, n.r + 70, Math.max(...colH, 0) / 2 + 30);
    const targets = [];
    sides.forEach((col, side) => {
      let y = cy - colH[side] / 2;
      col.forEach((m) => {
        const h = slot(m); const yy = y + h / 2; y += h;
        const dy = yy - cy;
        const dx = Math.sqrt(Math.max(R * R - dy * dy, (R * 0.35) ** 2));
        targets.push({ m, left: side === 0, x: cx + (side === 0 ? -dx : dx), y: yy });
      });
    });
    n.fx = cx; n.fy = cy;
    ring = [n, ...nb];
    host.classList.add('ringed');
    labelSel.classed('ring', (m) => ring.includes(m));
    // titles point outward from the ring
    targets.forEach(({ m, left }) => {
      textSel.filter((t) => t === m).attr('x', left ? -(m.r + 6) : m.r + 6).attr('text-anchor', left ? 'end' : 'start');
    });
    targets.forEach(({ m, x, y }) => { m.fx = x; m.fy = y; }); // pinned: the solve moves the rest out of their way
    return R;
  }

  function focusNode(id, zoomTo) {
    const n = N.get(id);
    if (!n) return;
    selected = id;
    history.replaceState(null, '', `#${id}`);
    highlight(id);
    renderDossier(n);
    renderSteps(n);
    if (n.x == null) return;
    const R = layoutRing(n);
    const visibleW = width - Math.min(420, width * 0.5);
    const k = Math.max(0.45, Math.min(1.4, visibleW / (2 * (R + 340)), height / (2 * (R + 40))));
    // ring forms first, then the camera glides in (n is pinned, so its position is final already)
    relayout(0.15, 90, 420, zoomTo ? camera(zoomIdentity.translate(visibleW / 2 - n.x * k, height / 2 - n.y * k).scale(k), 560) : null);
  }
  function clearFocus(then = null) {
    selected = null;
    history.replaceState(null, '', location.pathname);
    highlight(null);
    $('dossier').classList.remove('open');
    hideSteps();
    releaseRing();
    relayout(0.4, 120, 520, then);
  }

  // ---------- dossier ----------
  // "HOW IT WORKED": the attack's ordered steps, the tool/exploit used at each, and which other attacks used it too.
  const TK = d.tk || {};
  const usedBy = new Map(); // tooling id -> attacks (highest severity first) whose tools/vulns include it
  [...A].sort((x, y) => y.s - x.s).forEach((a) => [...a.tl, ...a.v].forEach((u) => { if (!usedBy.has(u)) usedBy.set(u, []); usedBy.get(u).push(a); }));
  const PHASE = { initial_access: 'initial access', propagation: 'propagation', persistence: 'persistence', payload_effect: 'payload / effect' };
  const shortName = (x) => x.replace(/\s*\(.*\)\s*$/, '');
  const clip = (x, n) => (x.length > n ? x.slice(0, n - 1).trimEnd() + '…' : x);
  const tagsFor = (uses) => { // one tag per tool; a CVE folds into the tool that exploits it (EternalBlue + CVE-2017-0144)
    const tags = uses.filter((u) => TK[u]?.[1] !== 'cve').map((u) => ({ key: u, ids: [u], name: shortName(TK[u]?.[0] || u), cve: null }));
    uses.filter((u) => TK[u]?.[1] === 'cve').forEach((u) => {
      const sn = shortName(TK[u]?.[0] || u), cve = /^CVE-/i.test(u) ? u : 'weak'; // non-CVE "vulns" are named weaknesses
      const t = tags.find((x) => !x.cve && x.name.toLowerCase() === sn.toLowerCase());
      if (t) { t.ids.push(u); t.cve = cve; } else tags.push({ key: u, ids: [u], name: sn, cve });
    });
    return tags;
  };
  // step-flow state: cached li offsets (relative to the scroller), active step, graph nodes lit for it
  const seq = { li: [], tops: [], peers: [], fill: null, span: 1, active: -1, dirty: true, raf: 0, hold: -1, viewH: 0, maxScroll: 0, lit: [] };
  const stepCount = (F) => (F.ch.length || (F.kc || []).length);
  function howItWorked(F) {
    const ordered = F.ch.length > 0;
    const steps = ordered
      ? F.ch.map(([, tac, title, layer, amp, uses]) => ({ label: `${tac.replace(/-/g, ' ')} · ${layer}`, text: title, amp, uses }))
      : (F.kc || []).map(([ph, text, uses]) => ({ label: PHASE[ph] || ph, text, amp: false, uses }));
    const full = `<a class="full" href="/attack/${F.id}">OPEN FULL CHAIN, EXPLOITS &amp; AMPLIFIERS →</a>`;
    if (!steps.length) return `<div class="sect"><span class="kicker">HOW IT WORKED · PENDING</span>${full}</div>`;
    const seen = new Set(); // peers are listed the first time a tool appears; later steps just name it
    seq.peers = steps.map(() => []); // per step: ids of other attacks sharing that step's tools (graph highlight)
    let cur = 0;
    const tag = (t) => {
      const first = t.ids.some((u) => !seen.has(u)); t.ids.forEach((u) => seen.add(u));
      const all = [...new Set(t.ids.flatMap((u) => usedBy.get(u) || []))].filter((a) => a.id !== F.id).sort((x, y) => y.s - x.s);
      all.forEach((a) => seq.peers[cur].push(a.id));
      const peers = first ? all : [];
      const label = clip(t.name, 40) + (t.cve && t.cve !== 'weak' ? ` · ${t.cve}` : '');
      const also = peers.length ? `<span class="also">also in ${peers.slice(0, 3).map((a) => `<button data-id="${a.id}" title="${esc(a.n)}">${esc(clip(a.n, 26))} '${String(a.y).slice(2)}</button>`).join(', ')}${peers.length > 3 ? ` +${peers.length - 3}` : ''}</span>` : '';
      return `<b class="${t.cve ? 'cve' : ''}" title="${esc(t.name)}">${esc(label)}</b>${also}`;
    };
    const step = (st, i) => {
      cur = i;
      const tags = tagsFor(st.uses);
      return `<li tabindex="0" class="${st.amp ? 'amp' : ''}"><span class="sr">Step ${i + 1} of ${steps.length}: </span><span class="sn" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><small>${esc(st.label)}${st.amp ? ' · <em>amplifier ▲</em>' : ''}</small>${esc(st.text)}${tags.length ? `<div class="tg">${tags.map(tag).join('')}</div>` : ''}</li>`;
    };
    const html = steps.map(step).join('');
    seq.peers = seq.peers.map((p) => [...new Set(p)]);
    return `<div class="sect"><span class="kicker">HOW IT WORKED · ${steps.length} STEPS</span>
        <div class="seq-flow"><i class="seq-rail"></i><i class="seq-fill"></i><ol class="seq">${html}</ol></div>
        ${ordered ? '' : '<p class="seq-note">Grouped by kill-chain phase; tools matched from the text. Stage-by-stage reconstruction pending.</p>'}
        ${full}</div>`;
  }
  function renderDossier(n) {
    const F = n.a;
    const span = (F.ds || '').slice(0, 7) + (F.de && F.de.slice(0, 4) !== (F.ds || '').slice(0, 4) ? ` → ${F.de.slice(0, 7)}` : '');
    const conns = links.filter((l) => l.source.id === n.id || l.target.id === n.id).sort((x, y) => y.w - x.w);
    $('dossier-body').scrollTop = 0;
    $('dossier-body').innerHTML = `
      <div class="d-top"><span class="tier t-${F.t}">${F.t} · ${TIER_LABEL[F.t]}</span><span class="num">${esc(span)}</span></div>
      <h1>${esc(F.n)}</h1>${F.al.length ? `<p class="al">a.k.a. ${esc(F.al.join(' · '))}</p>` : ''}
      <div class="score"><b>${F.s}</b><span>/100 severity</span></div>
      <div class="dims">${F.d.map((v, i) => `<div class="dim"><span>${DIMS[i]}</span><span class="blks" role="img" aria-label="${DIMS[i]} ${v} of 5">${[0, 1, 2, 3, 4].map((j) => `<i class="${j < v ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div>
      <dl><dt>LOSS</dt><dd>${fmtUsd(F.loss)}</dd><dt>ACTOR</dt><dd>${esc(F.an.join(', ') || 'unattributed')}</dd><dt>CONFIDENCE</dt><dd>${esc(F.conf)}</dd><dt>TYPE</dt><dd>${esc(F.ct.join(' · '))}</dd></dl>
      <p>${esc(F.sum)}</p>
      ${F.why ? `<div class="sect"><span class="kicker">WHY IT MATTERS</span><p>${esc(F.why)}</p></div>` : ''}
      <div class="sect"><button class="full" id="to-steps" type="button">HOW IT WORKED · ${stepCount(F) ? `${stepCount(F)} STEPS` : 'PENDING'} ↓</button>
        <a class="full" href="/attack/${F.id}">OPEN FULL CHAIN, EXPLOITS &amp; AMPLIFIERS →</a></div>
      <div class="sect"><span class="kicker">CONNECTED TO · ${conns.length}</span>${conns.map((l) => { const o = l.source.id === n.id ? l.target : l.source; return `<button class="conn" data-id="${o.id}"><i class="k-${l.kind}"></i><span class="cn">${esc(o.a.n)} <small>${o.a.y}</small></span><span class="cw">${esc(l.why.slice(0, 2).join(' · '))}</span></button>`; }).join('') || '<p>No strong links.</p>'}</div>
      <div class="sect"><span class="kicker">SOURCES · ${F.src}</span><ul>${F.sources.map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>${s.p ? ` <span class="pub">— ${esc(s.p)}</span>` : ''}</li>`).join('')}</ul></div>`;
    $('dossier').classList.add('open');
  }
  $('dossier-body').addEventListener('click', (e) => {
    if (e.target.closest('#to-steps')) { scrollToSteps(); stepsEl.querySelector('.seq > li')?.focus({ preventScroll: true }); return; }
    const b = e.target.closest('[data-id]'); if (b) focusNode(b.dataset.id, true);
  });

  // ---------- steps: full-width step flow under the graph (the graph is pinned above it while stepping) ----------
  const stepsEl = $('steps'), mz = host.closest('.mz');
  let sizedTo = ''; // the size syncSize() already applied: the ResizeObserver skips it (no live re-layout)
  function syncSize() {
    width = host.clientWidth; height = host.clientHeight;
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    sizedTo = `${width}x${height}`;
  }
  let stepsFor = null; // id of the attack whose steps are rendered
  function renderSteps(n) {
    const was = mz.classList.contains('stepping');
    if (was && stepsFor === n.id) return; // same attack re-focused: keep the reader's place
    stepsFor = n.id;
    stepsEl.innerHTML = howItWorked(n.a);
    stepsEl.hidden = false;
    mz.classList.add('stepping');
    if (!was) syncSize(); // graph just shrank: camera maths below must use the new height
    else if (scrollY > stepsTopDoc()) scrollToSteps(); // switching attacks mid-read: start the new flow at step 1
    seqReset();
  }
  function hideSteps() {
    if (!mz.classList.contains('stepping')) return;
    seqOff();
    stepsEl.hidden = true; stepsEl.innerHTML = ''; stepsFor = null;
    mz.classList.remove('stepping');
    syncSize();
    applyMode(sim.alpha(), false); // forces/axis may have been set for the pinned height (mode switch or resize while stepping)
  }
  const stepsTopDoc = () => stepsEl.getBoundingClientRect().top + scrollY - host.offsetHeight;
  function scrollToSteps() { window.scrollTo(0, Math.max(0, stepsTopDoc())); }
  stepsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) focusNode(b.dataset.id, true); });

  // ---------- step flow: scroll-driven highlight ----------
  // One passive window scroll listener coalesced into one rAF. Step offsets are measured once per render/resize
  // (document coords); each frame reads scrollY plus the pinned graph's bottom edge (layout is clean, so no forced
  // layout) and touches only the previous/next active <li>, one scaleY on the fill and the few peer nodes.
  const NODE_C = 16; // y of a step node's centre inside its <li> (matches .steps .seq .sn in index.astro)
  let nodeEl = null; // attack id -> <g.nd>, built on first use
  const stepping = () => mz.classList.contains('stepping');
  const readLine = () => { const top = Math.max(0, host.getBoundingClientRect().bottom); return top + (innerHeight - top) * 0.3; };
  function seqMeasure() {
    seq.dirty = false;
    const flow = stepsEl.querySelector('.seq-flow');
    seq.li = flow ? [...flow.querySelectorAll('.seq > li')] : [];
    seq.fill = flow ? flow.querySelector('.seq-fill') : null;
    if (!seq.li.length) return;
    const flowTop = flow.getBoundingClientRect().top + scrollY;
    seq.tops = seq.li.map((el) => el.getBoundingClientRect().top + scrollY + NODE_C);
    seq.maxScroll = document.documentElement.scrollHeight - innerHeight;
    const top = seq.tops[0] - flowTop, h = Math.max(1, seq.tops[seq.tops.length - 1] - seq.tops[0]);
    flow.style.setProperty('--rail-top', `${top}px`); flow.style.setProperty('--rail-h', `${h}px`);
    seq.span = h;
  }
  function seqLight(ids) {
    if (!nodeEl) { nodeEl = new Map(); nodeSel.each(function (n) { nodeEl.set(n.id, this); }); }
    seq.lit.forEach((el) => el.classList.remove('seq-peer'));
    seq.lit = ids.map((id) => nodeEl.get(id)).filter(Boolean);
    seq.lit.forEach((el) => el.classList.add('seq-peer'));
  }
  function seqSet(i) {
    if (i === seq.active) return;
    const prev = seq.li[seq.active];
    if (prev) { prev.classList.remove('on'); prev.removeAttribute('aria-current'); }
    seq.active = i;
    const next = seq.li[i];
    if (next) { next.classList.add('on'); next.setAttribute('aria-current', 'step'); }
    if (seq.fill) seq.fill.style.transform = `scaleY(${i < 0 ? 0 : (seq.tops[i] - seq.tops[0]) / seq.span})`;
    seqLight(i < 0 ? [] : seq.peers[i] || []);
  }
  function seqUpdate() {
    seq.raf = 0;
    if (!stepping()) return;
    if (seq.dirty) seqMeasure();
    if (!seq.li.length) return;
    if (seq.hold >= 0) { const h = seq.hold; seq.hold = -1; return seqSet(h); }
    const y = scrollY, off = readLine();
    let line = y + off;
    // near the end of the page, slide the line down so the last steps can still become active
    const last = seq.tops[seq.tops.length - 1], maxLine = seq.maxScroll + off;
    if (last > maxLine) line += (last - maxLine + 1) * Math.max(0, 1 - (seq.maxScroll - y) / (innerHeight * 0.5));
    let i = -1;
    while (i + 1 < seq.tops.length && seq.tops[i + 1] <= line) i++;
    seqSet(i);
  }
  const seqSchedule = () => { if (!seq.raf) seq.raf = requestAnimationFrame(seqUpdate); };
  function seqReset() { // after each steps render
    seq.li = []; seq.active = -1; seq.hold = -1; seq.dirty = true;
    seqLight([]); seqSchedule();
  }
  function seqOff() { seqLight([]); seq.active = -1; seq.hold = -1; seq.li = []; }
  addEventListener('scroll', seqSchedule, { passive: true });
  addEventListener('resize', () => { seq.dirty = true; seqSchedule(); }, { passive: true });
  document.fonts?.ready.then(() => { seq.dirty = true; seqSchedule(); });
  // keyboard: focusing a step (Tab) brings it to the reading line and makes it active. Only the step itself,
  // focused from the keyboard: a mouse press on its "also in" buttons must not scroll between mousedown and mouseup.
  stepsEl.addEventListener('focusin', (e) => {
    const li = e.target.closest('.seq > li');
    if (!li || e.target !== li || !li.matches(':focus-visible') || !stepping()) return;
    if (seq.dirty) seqMeasure();
    const i = seq.li.indexOf(li);
    if (i < 0) return;
    const want = Math.max(0, Math.min(seq.maxScroll, Math.round(seq.tops[i] - host.offsetHeight - (innerHeight - host.offsetHeight) * 0.3)));
    seq.hold = i; // consumed by the next frame whether or not the scroll below actually moves
    if (want !== Math.round(scrollY)) window.scrollTo(0, want);
    seqSchedule();
  });
  $('dossier-close').addEventListener('click', () => clearFocus());

  // ---------- controls ----------
  const tiers = { S: true, A: true, B: true, C: true };
  const applyTiers = () => {
    nodeSel.classed('gone', (n) => !tiers[n.a.t]);
    labelSel.classed('gone', (n) => !tiers[n.a.t]);
    linkSel.classed('gone', (l) => !tiers[l.source.a.t] || !tiers[l.target.a.t]);
  };
  $('tier-chips').innerHTML = Object.keys(tiers).map((t) => `<button class="chip" data-t="${t}" aria-pressed="true"><span class="sw t-${t}"></span>${t} · ${TIER_LABEL[t]}</button>`).join('');
  $('tier-chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; tiers[b.dataset.t] = !tiers[b.dataset.t]; b.setAttribute('aria-pressed', tiers[b.dataset.t]); applyTiers(); });
  $('mode').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    mode = b.dataset.m;
    document.querySelectorAll('#mode button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    releaseRing(); // unpin the ego ring so the focused node + neighbours follow the new layout
    applyMode(0.7, false);
    relayout(0.7, 300, 650, camera(zoomIdentity, 500), 0.004); // a whole new layout: solve it almost fully
  });
  $('reset').addEventListener('click', () => clearFocus(camera(zoomIdentity, 500)));

  const dl = $('attack-list');
  dl.innerHTML = A.map((a) => `<option value="${esc(a.n)}"></option>`).join('');
  $('q').addEventListener('change', (e) => {
    const v = e.target.value.trim().toLowerCase();
    if (!v) return; // '' would match every name via includes()
    const hit = A.find((a) => a.n.toLowerCase() === v) || A.find((a) => a.n.toLowerCase().includes(v) || a.id.includes(v) || a.ac.some((x) => x.includes(v)));
    if (hit) focusNode(hit.id, true);
  });

  // settle the layout off-screen (chunked so the main thread stays responsive), then show it already calm
  let settled = false;
  function settle() {
    for (let i = 0; i < 60 && sim.alpha() > 0.04; i++) sim.tick();
    if (sim.alpha() > 0.04) return requestAnimationFrame(settle);
    ticked(true);
    settled = true;
    host.classList.add('ready');
    sim.alphaTarget(0).alpha(0.03).restart();
    const h = location.hash.slice(1); if (N.has(h)) focusNode(h, true);
  }
  let first = true;
  new ResizeObserver(() => {
    if (!first && `${host.clientWidth}x${host.clientHeight}` === sizedTo) return; // our own stepping toggle, already applied
    width = host.clientWidth; height = host.clientHeight; sizedTo = `${width}x${height}`;
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    if (first) { first = false; applyMode(0.9, false); requestAnimationFrame(settle); }
    else applyMode(0.3);
  }).observe(host);

  // initial: let it settle, then honour #hash
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (N.has(h) && h !== selected) focusNode(h, true); });
}
