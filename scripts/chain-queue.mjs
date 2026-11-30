#!/usr/bin/env node
// Regenerates docs/CHAIN_QUEUE.md: which attacks have an attack_chain and which are still queued.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BATCHES = {
  'A · origins & first worms (1988–2009)': ['morris-worm-1988', 'moonlight-maze-1996', 'solar-sunrise-1998', 'iloveyou-2000', 'code-red-2001', 'sql-slammer-2003', 'blaster-2003', 'titan-rain-2003', 'mydoom-2004', 'estonia-2007', 'georgia-2008', 'conficker-2008', 'buckshot-yankee-2008', 'ghostnet-2009', 'operation-aurora-2009'],
  'B · cyber-weapon era (2010–2016)': ['stuxnet-2010', 'rsa-securid-2011', 'diginotar-2011', 'sony-psn-2011', 'flame-2012', 'shamoon-2012', 'operation-ababil-2012', 'dark-seoul-2013', 'target-2013', 'yahoo-2013', 'sony-pictures-2014', 'german-steel-mill-2014', 'opm-2015', 'ukraine-grid-2015', 'cloud-hopper-2016'],
  'C · Shadow Brokers to NotPetya (2016–2019)': ['bangladesh-bank-2016', 'industroyer-2016', 'dnc-hack-2016', 'mirai-dyn-2016', 'shadow-brokers-2016', 'wannacry-2017', 'notpetya-2017', 'bad-rabbit-2017', 'equifax-2017', 'triton-2017', 'olympic-destroyer-2018', 'marriott-starwood-2018', 'norsk-hydro-2019', 'kudankulam-2019', 'pemex-2019'],
  'D · supply chain & ransomware boom (2020–2022)': ['solarwinds-2020', 'exchange-proxylogon-2021', 'colonial-pipeline-2021', 'jbs-2021', 'kaseya-2021', 'hse-ireland-2021', 'transnet-2021', 'log4shell-2021', 'ukraine-wipers-2022', 'viasat-kasat-2022', 'industroyer2-2022', 'ronin-bridge-2022', 'costa-rica-2022', 'albania-2022', 'medibank-2022', 'aiims-delhi-2022', 'predatory-sparrow-steel-2022'],
  'E · the present (2023–2026)': ['moveit-2023', '3cx-2023', 'mgm-caesars-2023', 'volt-typhoon-2023', 'kyivstar-2023', 'british-library-2023', 'change-healthcare-2024', 'synnovis-2024', 'cdk-global-2024', 'snowflake-2024', 'xz-utils-2024', 'indonesia-pdn-2024', 'salt-typhoon-2024', 'bybit-2025', 'marks-spencer-2025', 'jaguar-land-rover-2025', 'collins-aerospace-2025', 'sharepoint-toolshell-2025', 'binance-2026', 'poland-energy-2025', 'france-refrigeration-2026', 'stryker-2026', 'salesloft-drift-2025'],
};
const read = (id) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data/attacks', `${id}.json`), 'utf8')); } catch { return null; } };
let done = 0, total = 0, out = [];
for (const [name, ids] of Object.entries(BATCHES)) {
  const rows = ids.map((id) => { const a = read(id); const c = a?.attack_chain; total++; if (c) done++;
    return c ? `- [x] \`${id}\` — ${c.stages.length} stages, ${c.stages.filter((s) => s.amplifier).length} amplifying, ${(c.exploit_combos || []).length} combos` : `- [ ] \`${id}\``; });
  const left = rows.filter((r) => r.startsWith('- [ ]')).length;
  out.push(`### Batch ${name} — ${ids.length - left}/${ids.length} done`, '', ...rows, '');
}
const md = `# Attack-chain queue

Status of the technical \`attack_chain\` reconstruction per attack (rules: [CHAIN_BRIEF.md](CHAIN_BRIEF.md)).
Regenerate this file with \`node scripts/chain-queue.mjs\`.

**${done} / ${total} done.** Unchecked items are queued for a later research pass.

## How to resume

1. Spawn one research agent per batch below with only its unchecked ids, pointing it at \`docs/CHAIN_BRIEF.md\`,
   \`schema/attack.schema.json\` (\`properties.attack_chain\`) and \`taxonomy/vocab.json\` (\`chain_tactics\`, \`layers\`).
2. Each agent validates with \`node scripts/build.mjs --check\` (0 errors in its files).
3. Run \`node scripts/chain-queue.mjs\`, rebuild the site (\`cd site && npm run build\`), spot-check \`/attack/<id>\`, commit.

Priority when resuming: S/A-tier attacks first (notpetya-2017, wannacry-2017, stuxnet-2010, viasat-kasat-2022,
change-healthcare-2024, solarwinds-2020, ukraine-grid-2015, industroyer-2016, triton-2017, colonial-pipeline-2021…).

${out.join('\n')}`;
fs.writeFileSync(path.join(ROOT, 'docs/CHAIN_QUEUE.md'), md);
console.log(`docs/CHAIN_QUEUE.md: ${done}/${total} done`);
