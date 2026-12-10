// HOW IT WORKED — numbered step flow of one attack (stage order, tool/exploit tags, other attacks that used them),
// with a page-scroll-driven active step. Used on the INDEX page.
//
// Performance: one passive window scroll listener coalesced into one rAF. Step offsets are measured once per
// render/resize (document coords); each frame reads only scrollY and touches only the previous/next active <li>
// plus one scaleY on the fill. No transitions, no animations, no observers left running while idle.
import { esc } from './data.js';

const PHASE = { initial_access: 'initial access', propagation: 'propagation', persistence: 'persistence', payload_effect: 'payload / effect' };
const shortName = (x) => x.replace(/\s*\(.*\)\s*$/, '');
const clip = (x, n) => (x.length > n ? x.slice(0, n - 1).trimEnd() + '…' : x);
const NODE_C = 16; // y of a step node's centre inside its <li>: .how .seq .sn in tiers.astro (top 2px + 28px / 2)
const LINE = 0.4; // reading line, as a fraction of the viewport height

export const stepCount = (F) => F.ch.length || (F.kc || []).length;

export function mountSteps(el, d, { onSelect } = {}) {
  const box = el.closest('section') || el; // the page hides the whole section until an attack is chosen
  const isOff = () => el.hidden || box.hidden;
  const TK = d.tk || {};
  const usedBy = new Map(); // tooling id -> attacks (highest severity first) whose tools/vulns include it
  [...d.attacks].sort((x, y) => y.s - x.s).forEach((a) => [...a.tl, ...a.v].forEach((u) => { if (!usedBy.has(u)) usedBy.set(u, []); usedBy.get(u).push(a); }));
  const tagsFor = (uses = []) => { // one tag per tool; a CVE folds into the tool that exploits it (EternalBlue + CVE-2017-0144)
    const tags = uses.filter((u) => TK[u]?.[1] !== 'cve').map((u) => ({ ids: [u], name: shortName(TK[u]?.[0] || u), cve: null }));
    uses.filter((u) => TK[u]?.[1] === 'cve').forEach((u) => {
      const sn = shortName(TK[u]?.[0] || u), cve = /^CVE-/i.test(u) ? u : 'weak'; // non-CVE "vulns" are named weaknesses
      const t = tags.find((x) => !x.cve && x.name.toLowerCase() === sn.toLowerCase());
      if (t) { t.ids.push(u); t.cve = cve; } else tags.push({ ids: [u], name: sn, cve });
    });
    return tags;
  };

  function html(F) {
    const ordered = F.ch.length > 0;
    const steps = ordered
      ? F.ch.map(([, tac, title, layer, amp, uses]) => ({ label: `${tac.replace(/-/g, ' ')} · ${layer}`, text: title, amp, uses }))
      : (F.kc || []).map(([ph, text, uses]) => ({ label: PHASE[ph] || ph, text, amp: false, uses }));
    const head = `<div class="hw-h"><span class="tier t-${F.t}">${F.t}</span><h3>${esc(F.n)} <small>${F.y} · ${F.s}/100</small></h3>
      <a class="full" href="/#${F.id}">OPEN IN THE MAZE →</a><a class="full" href="/attack/${F.id}">FULL CHAIN, EXPLOITS &amp; AMPLIFIERS →</a></div>`;
    if (!steps.length) return `${head}<p class="seq-note">Stage-by-stage reconstruction pending for this attack.</p>`;
    const seen = new Set(); // "also in" is listed the first time a tool appears; later steps just name it
    const tag = (t) => {
      const first = t.ids.some((u) => !seen.has(u)); t.ids.forEach((u) => seen.add(u));
      const peers = first ? [...new Set(t.ids.flatMap((u) => usedBy.get(u) || []))].filter((a) => a.id !== F.id).sort((x, y) => y.s - x.s) : [];
      const label = clip(t.name, 40) + (t.cve && t.cve !== 'weak' ? ` · ${t.cve}` : '');
      const also = peers.length ? `<span class="also">also in ${peers.slice(0, 4).map((a) => `<button data-id="${a.id}" title="${esc(a.n)}">${esc(clip(a.n, 30))} '${String(a.y).slice(2)}</button>`).join(', ')}${peers.length > 4 ? ` +${peers.length - 4}` : ''}</span>` : '';
      return `<b class="${t.cve ? 'cve' : ''}" title="${esc(t.name)}">${esc(label)}</b>${also}`;
    };
    const items = steps.map((st, i) => {
      const tags = tagsFor(st.uses);
      return `<li tabindex="0" class="${st.amp ? 'amp' : ''}"><span class="sr">Step ${i + 1} of ${steps.length}: </span><span class="sn" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><small>${esc(st.label)}${st.amp ? ' · <em>amplifier ▲</em>' : ''}</small>${esc(st.text)}${tags.length ? `<div class="tg">${tags.map(tag).join('')}</div>` : ''}</li>`;
    }).join('');
    return `${head}<span class="kicker">${steps.length} STEPS${ordered ? '' : ' · GROUPED BY KILL-CHAIN PHASE'}</span>
      <div class="seq-flow"><i class="seq-rail"></i><i class="seq-fill"></i><ol class="seq">${items}</ol></div>
      ${ordered ? '' : '<p class="seq-note">Tools matched from the text. Stage-by-stage reconstruction pending.</p>'}`;
  }

  // ---------- scroll-driven active step ----------
  const seq = { li: [], tops: [], fill: null, span: 1, active: -1, dirty: true, raf: 0, hold: -1, maxScroll: 0 };
  function measure() {
    seq.dirty = false;
    const flow = el.querySelector('.seq-flow');
    seq.li = flow ? [...flow.querySelectorAll('.seq > li')] : [];
    seq.fill = flow ? flow.querySelector('.seq-fill') : null;
    if (!seq.li.length) return;
    const flowTop = flow.getBoundingClientRect().top + scrollY;
    seq.tops = seq.li.map((li) => li.getBoundingClientRect().top + scrollY + NODE_C);
    seq.maxScroll = document.documentElement.scrollHeight - innerHeight;
    const h = Math.max(1, seq.tops[seq.tops.length - 1] - seq.tops[0]);
    flow.style.setProperty('--rail-top', `${seq.tops[0] - flowTop}px`); flow.style.setProperty('--rail-h', `${h}px`);
    seq.span = h;
  }
  function set(i) {
    if (i === seq.active) return;
    const prev = seq.li[seq.active];
    if (prev) { prev.classList.remove('on'); prev.removeAttribute('aria-current'); }
    seq.active = i;
    const next = seq.li[i];
    if (next) { next.classList.add('on'); next.setAttribute('aria-current', 'step'); }
    if (seq.fill) seq.fill.style.transform = `scaleY(${i < 0 ? 0 : (seq.tops[i] - seq.tops[0]) / seq.span})`;
  }
  function update() {
    seq.raf = 0;
    if (isOff()) return;
    if (seq.dirty) measure();
    if (!seq.li.length) return;
    if (seq.hold >= 0) { const h = seq.hold; seq.hold = -1; return set(h); }
    const y = scrollY, off = innerHeight * LINE;
    let line = y + off;
    // near the end of the page, slide the line down so the last steps can still become active
    const last = seq.tops[seq.tops.length - 1], maxLine = seq.maxScroll + off;
    if (last > maxLine) line += (last - maxLine + 1) * Math.max(0, 1 - (seq.maxScroll - y) / (innerHeight * 0.5));
    let i = -1;
    while (i + 1 < seq.tops.length && seq.tops[i + 1] <= line) i++;
    set(i);
  }
  const schedule = () => { if (!seq.raf) seq.raf = requestAnimationFrame(update); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => { seq.dirty = true; schedule(); }, { passive: true });
  document.fonts?.ready.then(() => { seq.dirty = true; schedule(); });
  // keyboard: Tab to a step brings it to the reading line and makes it active (keyboard focus on the step only,
  // so a mouse press on an "also in" button never scrolls the page between mousedown and mouseup)
  el.addEventListener('focusin', (e) => {
    const li = e.target.closest('.seq > li');
    if (!li || e.target !== li || !li.matches(':focus-visible') || isOff()) return;
    if (seq.dirty) measure();
    const i = seq.li.indexOf(li);
    if (i < 0) return;
    const want = Math.max(0, Math.min(seq.maxScroll, Math.round(seq.tops[i] - innerHeight * LINE)));
    seq.hold = i; // consumed by the next frame whether or not the scroll below actually moves
    if (want !== Math.round(scrollY)) scrollTo(0, want);
    schedule();
  });
  el.addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) onSelect?.(b.dataset.id); });

  let shown = null;
  return {
    show(F) {
      if (shown === F.id) return;
      shown = F.id;
      el.innerHTML = html(F);
      el.hidden = false;
      seq.li = []; seq.active = -1; seq.hold = -1; seq.dirty = true;
      schedule();
    },
  };
}
