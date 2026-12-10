// Packs ../dist + ../data into one compact public/data.json for the client views.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const idx = rd('dist/index.json').attacks;
const C = rd('data/shared/countries.json').countries;
// Kill-chain buckets in the order the data lists them (used when an attack has no ordered attack_chain).
const KC_PHASES = ['initial_access', 'propagation', 'persistence', 'payload_effect'];
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Conservative tool/exploit detection in free-text kill-chain entries: only this attack's own tooling,
// matched by full name, name without its "(...)" suffix, the bracketed bulletin id (MS17-010) or the CVE id.
const matchers = (f) => [...(f.tooling.malware || []), ...(f.tooling.vulnerabilities || [])].map((t) => {
  const nm = t.name || ''; // some vulnerabilities carry only id/vendor/product
  const pats = new Set([nm, nm.replace(/\s*\(.*\)\s*$/, '')]);
  if (/^CVE-/i.test(t.id)) pats.add(t.id);
  const bull = /\((MS\d\d-\d+)\)/.exec(nm); if (bull) pats.add(bull[1]);
  const res = [...pats].filter((x) => x && x.length >= 4).map((x) => new RegExp(`(^|[^\\w-])${reEsc(x)}($|[^\\w-])`, 'i'));
  return [t.id, res];
});
const usesIn = (text, M) => M.filter(([, res]) => res.some((r) => r.test(text))).map(([id]) => id);
const attacks = idx.map((x) => {
  const f = rd(`data/attacks/${x.id}.json`);
  const s = x.severity;
  return {
    id: x.id, n: x.name, y: x.year, t: s.tier, s: s.composite,
    d: ['economic', 'physical', 'scale', 'societal', 'strategic', 'novelty'].map((k) => s[k]),
    ac: x.actors, tl: x.tools, v: x.vulnerabilities, ly: x.layers, ct: x.categories,
    tc: x.target_countries.map((t) => [t.country, t.role[0]]), oc: x.origin_countries,
    loss: x.economic_loss_usd, conf: x.attribution_confidence,
    an: f.attribution.actors.map((a) => a.name), al: (f.aliases || []).slice(0, 3),
    sum: f.summary, why: f.why_it_matters || '', src: f.sources.length,
    sources: f.sources.slice(0, 6).map((z) => ({ t: z.title, u: z.url, p: z.publisher || '' })),
    ds: f.dates.start, de: f.dates.end || null,
    rel: (f.relations || []).map((r) => [r.target, r.type]),
    // compact chain for the network drawer (full detail lives on /attack/<id>)
    ch: f.attack_chain ? [...f.attack_chain.stages].sort((p, q) => p.seq - q.seq).map((st) => [st.seq, st.tactic, st.title, st.layer, !!st.amplifier, st.uses || []]) : [],
    // fallback sequence from the kill_chain buckets: [phase, text, uses (derived by name match)]
    kc: f.attack_chain ? [] : (() => { const M = matchers(f); return KC_PHASES.flatMap((ph) => (f.kill_chain?.[ph] || []).map((t) => [ph, t, usesIn(t, M)])); })(),
  };
});
const countries = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, [v.name, v.development[0], v.lat, v.lon, v.subregion]]));
// tooling id -> [display name, kind] for every tool/exploit/CVE id referenced by attacks
const tk = {};
rd('dist/tools.json').forEach((t) => { tk[t.id] = [t.name, t.kind]; });
rd('dist/vulnerabilities.json').forEach((v) => { tk[v.id] = [v.name || v.id, 'cve']; });
// attacker registry, compact for search: id -> [name, type, sponsor country, aliases]
const REG = rd('data/shared/actors.json').actors;
const used = new Set(attacks.flatMap((a) => a.ac));
const ag = Object.fromEntries(Object.values(REG).filter((r) => used.has(r.id)).map((r) => [r.id, [r.name, r.type || '', r.sponsor_country || '', r.aliases || []]]));
const out = { attacks, countries, tk, ag, matrix: rd('dist/layer-category-matrix.json') };
// full attacker profiles for /actors (separate file so other pages don't pay for it)
const profDir = path.join(ROOT, 'data/actors');
const prof = fs.existsSync(profDir) ? Object.fromEntries(fs.readdirSync(profDir).filter((f) => f.endsWith('.json')).map((f) => { const p = rd(`data/actors/${f}`); return [p.id, p]; })) : {};
const actorsOut = Object.values(REG).filter((r) => used.has(r.id)).map((r) => ({ ...r, profile: prof[r.id] || null }));
fs.writeFileSync(path.join(here, '../public/actors.json'), JSON.stringify(actorsOut));
fs.writeFileSync(path.join(here, '../public/data.json'), JSON.stringify(out));
console.log(`public/data.json: ${attacks.length} attacks · public/actors.json: ${actorsOut.length} attackers, ${Object.keys(prof).length} profiles`);
