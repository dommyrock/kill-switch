#!/usr/bin/env node
// not-not-petya build: validates data/attacks/*.json and emits dist/ for the views.
//   node scripts/build.mjs --check   validate only (exit 1 on errors)
//   node scripts/build.mjs           validate + write dist/
// Zero dependencies: implements the JSON-Schema subset used by schema/attack.schema.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJSON = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const CHECK_ONLY = process.argv.includes('--check');

const schema = readJSON('schema/attack.schema.json');
const vocab = readJSON('taxonomy/vocab.json');
const countriesPath = 'data/shared/countries.json';
const countries = fs.existsSync(path.join(ROOT, countriesPath)) ? readJSON(countriesPath).countries : null;
const actorsPath = 'data/shared/actors.json';
const actorRegistry = fs.existsSync(path.join(ROOT, actorsPath)) ? readJSON(actorsPath).actors : null;

// ---------- minimal JSON-Schema validator ----------
function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (Number.isInteger(v)) return 'integer';
  return typeof v;
}
function typeMatches(v, t) {
  const actual = typeOf(v);
  const ts = Array.isArray(t) ? t : [t];
  return ts.some((x) => x === actual || (x === 'number' && actual === 'integer'));
}
function validate(node, v, at, errs) {
  if (node.type && !typeMatches(v, node.type)) return errs.push(`${at}: expected ${node.type}, got ${typeOf(v)}`);
  if (node.enum && !node.enum.includes(v)) errs.push(`${at}: "${v}" not in [${node.enum.join(', ')}]`);
  if (node.pattern && typeof v === 'string' && !new RegExp(node.pattern).test(v)) errs.push(`${at}: "${v}" fails pattern ${node.pattern}`);
  if (typeof v === 'number') {
    if (node.minimum !== undefined && v < node.minimum) errs.push(`${at}: ${v} < ${node.minimum}`);
    if (node.maximum !== undefined && v > node.maximum) errs.push(`${at}: ${v} > ${node.maximum}`);
  }
  if (Array.isArray(v)) {
    if (node.minItems && v.length < node.minItems) errs.push(`${at}: needs >= ${node.minItems} items`);
    if (node.maxItems !== undefined && v.length > node.maxItems) errs.push(`${at}: needs <= ${node.maxItems} items`);
    if (node.items) v.forEach((x, i) => validate(node.items, x, `${at}[${i}]`, errs));
  }
  if (typeOf(v) === 'object' && node.properties) {
    for (const r of node.required || []) if (!(r in v)) errs.push(`${at}: missing "${r}"`);
    for (const [k, x] of Object.entries(v)) {
      if (node.properties[k]) validate(node.properties[k], x, `${at}.${k}`, errs);
      else if (node.additionalProperties === false) errs.push(`${at}: unknown field "${k}"`);
    }
  }
}

// ---------- load + validate ----------
const dir = path.join(ROOT, 'data/attacks');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const attacks = [];
const errors = [];
const warnings = [];

for (const f of files) {
  let a;
  try { a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); }
  catch (e) { errors.push(`${f}: invalid JSON — ${e.message}`); continue; }
  const errs = [];
  validate(schema, a, a.id || f, errs);
  if (a.id && `${a.id}.json` !== f) errs.push(`${f}: id "${a.id}" does not match filename`);
  const inVocab = (list, key, at) => (list || []).forEach((x) => { if (!(x in vocab[key])) errs.push(`${a.id}.${at}: unknown ${key} "${x}"`); });
  inVocab(a.categories, 'categories', 'categories');
  inVocab(a.layers, 'layers', 'layers');
  (a.targets?.sectors || []).forEach((s) => { if (!vocab.sectors.includes(s)) errs.push(`${a.id}.targets.sectors: unknown sector "${s}"`); });
  (a.relations || []).forEach((r) => { if (!(r.type in vocab.relation_types)) errs.push(`${a.id}.relations: unknown type "${r.type}"`); });
  if (a.attribution && !(a.attribution.confidence in vocab.attribution_confidence)) errs.push(`${a.id}.attribution.confidence: unknown "${a.attribution.confidence}"`);
  (a.sources || []).forEach((s, i) => {
    if (!vocab.source_types.includes(s.type)) errs.push(`${a.id}.sources[${i}].type: unknown "${s.type}"`);
    if (!/^https?:\/\//.test(s.url)) errs.push(`${a.id}.sources[${i}].url: not a URL`);
  });
  const iso = (c, at) => {
    if (!/^[A-Z]{2}$/.test(c)) errs.push(`${a.id}.${at}: "${c}" is not ISO2`);
    else if (countries && !countries[c]) warnings.push(`${a.id}.${at}: country ${c} missing from countries.json`);
  };
  (a.geography?.origin_countries || []).forEach((c) => iso(c, 'geography.origin_countries'));
  (a.geography?.target_countries || []).forEach((t) => iso(t.country, 'geography.target_countries'));
  if (actorRegistry) (a.attribution?.actors || []).forEach((x) => { if (!actorRegistry[x.id]) warnings.push(`${a.id}: actor "${x.id}" not in actors.json`); });
  if (a.attack_chain) {
    const toolIds = new Set([...(a.tooling?.malware || []).map((m) => m.id), ...(a.tooling?.vulnerabilities || []).map((v) => v.id)]);
    const seqs = new Set();
    a.attack_chain.stages.forEach((st, i) => {
      if (!(st.tactic in vocab.chain_tactics)) errs.push(`${a.id}.attack_chain.stages[${i}].tactic: unknown "${st.tactic}"`);
      if (!(st.layer in vocab.layers)) errs.push(`${a.id}.attack_chain.stages[${i}].layer: unknown "${st.layer}"`);
      (st.uses || []).forEach((u) => { if (!toolIds.has(u)) errs.push(`${a.id}.attack_chain.stages[${i}].uses: "${u}" not in tooling`); });
      (st.source_refs || []).forEach((r) => { if (r >= (a.sources || []).length) errs.push(`${a.id}.attack_chain.stages[${i}].source_refs: ${r} out of range`); });
      if (seqs.has(st.seq)) errs.push(`${a.id}.attack_chain: duplicate seq ${st.seq}`); seqs.add(st.seq);
    });
    (a.attack_chain.exploit_combos || []).forEach((c, i) => c.components.forEach((u) => { if (!toolIds.has(u)) errs.push(`${a.id}.attack_chain.exploit_combos[${i}]: "${u}" not in tooling`); }));
    (a.attack_chain.amplifiers || []).forEach((m, i) => (m.stages || []).forEach((q) => { if (!seqs.has(q)) errs.push(`${a.id}.attack_chain.amplifiers[${i}]: stage ${q} does not exist`); }));
  } else warnings.push(`${a.id}: no attack_chain yet`);
  if ((a.sources || []).length < 3) warnings.push(`${a.id}: only ${(a.sources || []).length} sources`);
  errors.push(...errs.map((e) => `${f}: ${e}`));
  attacks.push(a);
}

// attacker profiles: data/actors/<id>.json (schema/actor-profile.schema.json)
const profileSchema = readJSON('schema/actor-profile.schema.json');
const profDir = path.join(ROOT, 'data/actors');
const profiles = {};
for (const f of fs.existsSync(profDir) ? fs.readdirSync(profDir).filter((x) => x.endsWith('.json')).sort() : []) {
  let p;
  try { p = JSON.parse(fs.readFileSync(path.join(profDir, f), 'utf8')); }
  catch (e) { errors.push(`actors/${f}: invalid JSON — ${e.message}`); continue; }
  const errs = [];
  validate(profileSchema, p, p.id || f, errs);
  if (p.id && `${p.id}.json` !== f) errs.push(`id "${p.id}" does not match filename`);
  if (actorRegistry && !actorRegistry[p.id]) errs.push(`id "${p.id}" not in actors.json`);
  const n = (p.sources || []).length;
  const refs = [...(p.signature_ttps || []), ...(p.secops_takeaways || [])].flatMap((x) => x.source_refs || []);
  refs.forEach((r) => { if (r >= n) errs.push(`source_refs ${r} out of range (${n} sources)`); });
  (p.sources || []).forEach((s, i) => { if (!/^https?:\/\//.test(s.url)) errs.push(`sources[${i}].url: not a URL`); });
  errors.push(...errs.map((e) => `actors/${f}: ${e}`));
  profiles[p.id] = p;
}

// research disagreements log: data/research_disagreements.json (docs/CONSENSUS_RULES.md)
const disPath = 'data/research_disagreements.json';
if (fs.existsSync(path.join(ROOT, disPath))) {
  let dis = { items: [] };
  const errs = [], seen = new Set();
  try { dis = readJSON(disPath); } catch (e) { errs.push(`invalid JSON — ${e.message}`); }
  if (!errs.length) validate(readJSON('schema/research-disagreements.schema.json'), dis, 'research_disagreements', errs);
  (dis.items || []).forEach((it) => {
    if (seen.has(it.id)) errs.push(`${it.id}: duplicate id`); seen.add(it.id);
    (it.subjects || []).forEach((s) => { if (!fs.existsSync(path.join(ROOT, 'data', `${s}.json`))) errs.push(`${it.id}: subject ${s} does not exist`); });
    if (it.status !== 'open' && !(it.consensus && it.basis && it.claims?.length)) errs.push(`${it.id}: ${it.status} needs consensus, basis and claims`);
    if (it.status === 'open') warnings.push(`${it.id}: disagreement still open (${it.topic})`);
  });
  errors.push(...errs.map((e) => `${disPath}: ${e}`));
}

// relation targets must exist
const ids = new Set(attacks.map((a) => a.id));
for (const a of attacks) for (const r of a.relations || []) if (!ids.has(r.target)) warnings.push(`${a.id}: relation → unknown attack "${r.target}"`);

for (const w of warnings) console.warn('WARN ', w);
for (const e of errors) console.error('ERROR', e);
console.log(`${files.length} files, ${Object.keys(profiles).length} attacker profiles, ${errors.length} errors, ${warnings.length} warnings`);
if (errors.length) process.exit(1);
if (CHECK_ONLY) process.exit(0);

// ---------- severity ----------
const dims = Object.entries(vocab.severity_dimensions).filter(([k]) => !k.startsWith('$'));
const tiers = Object.entries(vocab.tiers).filter(([k]) => !k.startsWith("$")).sort((a, b) => b[1].min - a[1].min);
function score(a) {
  const d = a.severity.dimensions;
  const raw = dims.reduce((s, [k, cfg]) => s + (d[k] / 5) * cfg.weight, 0);
  // peak bonus: an attack that maxes any one dimension shouldn't be averaged into obscurity
  const peak = Math.max(...dims.map(([k]) => d[k])) / 5;
  const composite = Math.round(100 * (0.85 * raw + 0.15 * peak));
  const [tier, t] = tiers.find(([, t]) => composite >= t.min);
  return { composite, tier, tier_label: t.label };
}

// ---------- registries ----------
const registry = () => new Map();
const actors = registry(), tools = registry(), vulns = registry();
const add = (map, key, base, attackId) => {
  if (!map.has(key)) map.set(key, { ...base, attacks: [] });
  const e = map.get(key);
  for (const [k, v] of Object.entries(base)) if (e[k] === undefined || e[k] === '') e[k] = v;
  if (!e.attacks.includes(attackId)) e.attacks.push(attackId);
};
const devOf = (c) => countries?.[c] ? { development: countries[c].development, income: countries[c].income, region: countries[c].region } : {};

const index = attacks.map((a) => {
  const s = score(a);
  a.attribution.actors.forEach((x) => add(actors, x.id, { id: x.id, name: x.name, type: x.type, sponsor_country: x.sponsor_country, ...(actorRegistry?.[x.id] || {}) }, a.id));
  a.tooling.malware.forEach((m) => add(tools, m.id, { id: m.id, name: m.name, kind: m.kind, mitre_software: m.mitre_software }, a.id));
  a.tooling.vulnerabilities.forEach((v) => add(vulns, v.id, { id: v.id, name: v.name, vendor: v.vendor, product: v.product }, a.id));
  const targets = a.geography.target_countries.map((t) => ({ ...t, ...devOf(t.country) }));
  const primary = targets.filter((t) => t.role === 'primary');
  return {
    id: a.id, name: a.name, year: parseInt(a.dates.start.slice(0, 4), 10), dates: a.dates,
    summary: a.summary, categories: a.categories, layers: a.layers, sectors: a.targets.sectors,
    actors: a.attribution.actors.map((x) => x.id), attribution_confidence: a.attribution.confidence,
    origin_countries: a.geography.origin_countries || [], target_countries: targets,
    primary_target_development: [...new Set(primary.map((t) => t.development).filter(Boolean))],
    global: !!a.geography.global,
    tools: a.tooling.malware.map((m) => m.id), vulnerabilities: a.tooling.vulnerabilities.map((v) => v.id),
    economic_loss_usd: a.impact.economic_loss_usd?.best_estimate ?? a.impact.economic_loss_usd?.high ?? null,
    physical_damage: !!a.impact.physical_damage, critical_infrastructure: !!a.targets.critical_infrastructure,
    severity: { ...a.severity.dimensions, ...s },
  };
}).sort((x, y) => y.severity.composite - x.severity.composite);

// ---------- graph ----------
const edges = [];
const edgeKey = new Set();
const pushEdge = (source, target, type, via, note) => {
  const [s, t] = type === 'enabled-by' || type === 'successor' || type === 'precursor' || type === 'retaliation' || type === 'code-lineage' || type === 'inspired' || type === 'false-flag' ? [source, target] : [source, target].sort();
  const k = `${s}|${t}|${type}|${via || ''}`;
  if (edgeKey.has(k) || s === t) return;
  edgeKey.add(k);
  edges.push({ source: s, target: t, type, via, note, derived: !note });
};
for (const a of attacks) for (const r of a.relations || []) if (ids.has(r.target)) pushEdge(a.id, r.target, r.type, undefined, r.note || r.type);
const derive = (map, type) => {
  for (const e of map.values()) {
    if (e.id === 'unknown') continue;
    for (let i = 0; i < e.attacks.length; i++) for (let j = i + 1; j < e.attacks.length; j++) pushEdge(e.attacks[i], e.attacks[j], type, e.id);
  }
};
derive(actors, 'same-actor');
derive(tools, 'shared-tool');
derive(vulns, 'shared-exploit');

const graph = {
  nodes: [
    ...index.map((a) => ({ id: a.id, kind: 'attack', label: a.name, year: a.year, tier: a.severity.tier, composite: a.severity.composite, categories: a.categories })),
    ...[...actors.values()].map((x) => ({ id: `actor:${x.id}`, kind: 'actor', label: x.name, sponsor_country: x.sponsor_country, type: x.type })),
    ...[...tools.values()].map((x) => ({ id: `tool:${x.id}`, kind: 'tool', label: x.name, toolKind: x.kind })),
    ...[...vulns.values()].map((x) => ({ id: `vuln:${x.id}`, kind: 'vulnerability', label: x.name || x.id })),
    ...Object.entries(vocab.layers).filter(([k]) => !k.startsWith('$')).map(([k, d]) => ({ id: `layer:${k}`, kind: 'layer', label: k, description: d })),
  ],
  edges: [
    ...edges,
    // bipartite edges: attack → entity (for force layouts / filtering)
    ...index.flatMap((a) => [
      ...a.actors.map((x) => ({ source: a.id, target: `actor:${x}`, type: 'attributed-to' })),
      ...a.tools.map((x) => ({ source: a.id, target: `tool:${x}`, type: 'uses' })),
      ...a.vulnerabilities.map((x) => ({ source: a.id, target: `vuln:${x}`, type: 'exploits' })),
      ...a.layers.map((x) => ({ source: a.id, target: `layer:${x}`, type: 'hits-layer' })),
    ]),
  ],
};

// ---------- aggregates for map / matrix views ----------
const byCountry = {};
for (const a of index) for (const t of a.target_countries) {
  const c = (byCountry[t.country] ??= { country: t.country, ...devOf(t.country), attacks: [], as_primary: 0, max_composite: 0 });
  c.attacks.push(a.id); if (t.role === 'primary') c.as_primary++;
  c.max_composite = Math.max(c.max_composite, a.severity.composite);
}
const layerMatrix = {};
for (const a of index) for (const l of a.layers) for (const c of a.categories) {
  layerMatrix[l] ??= {}; layerMatrix[l][c] = (layerMatrix[l][c] || 0) + 1;
}
const tierCounts = index.reduce((m, a) => ((m[a.severity.tier] = (m[a.severity.tier] || 0) + 1), m), {});
const devSplit = index.reduce((m, a) => { for (const d of a.primary_target_development.length ? a.primary_target_development : ['unknown']) m[d] = (m[d] || 0) + 1; return m; }, {});

const out = (name, data) => fs.writeFileSync(path.join(ROOT, 'dist', name), JSON.stringify(data, null, 2) + '\n');
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const meta = { generated: new Date().toISOString(), attacks: index.length, tiers: tierCounts, primary_target_development: devSplit };
out('index.json', { meta, attacks: index });
out('graph.json', { meta, ...graph });
out('actors.json', [...actors.values()].sort((a, b) => b.attacks.length - a.attacks.length));
out('tools.json', [...tools.values()].sort((a, b) => b.attacks.length - a.attacks.length));
out('vulnerabilities.json', [...vulns.values()].sort((a, b) => b.attacks.length - a.attacks.length));
out('countries.json', Object.values(byCountry).sort((a, b) => b.attacks.length - a.attacks.length));
out('layer-category-matrix.json', layerMatrix);
console.log('dist/ written', meta);
