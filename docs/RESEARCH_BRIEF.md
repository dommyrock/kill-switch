# Research brief — not-not-petya dataset

Goal: one richly sourced JSON file per major cyber attack, in `data/attacks/<id>.json`,
conforming to `schema/attack.schema.json` and using ids from `taxonomy/vocab.json`.
Future views: network graph (attacks linked by actor / tool / exploit / layer / lineage),
world map (target vs origin, developed vs developing world), severity tiers, timeline.

## Rules

1. **Source everything.** Minimum 3 sources per attack, prefer primary: government advisories
   (CISA, NCSC, ANSSI, CERT-UA, BSI), indictments/DOJ, vendor technical reports (Mandiant, ESET,
   Kaspersky, Symantec, Dragos, Microsoft, CrowdStrike, Talos, Unit 42), academic papers,
   company 10-K/8-K disclosures, then quality journalism (Wired, Reuters, Ars, The Record,
   BleepingComputer). Real URLs only — never invent a URL. If you could not open it, don't cite it.
2. **Numbers:** put a range in `impact.economic_loss_usd` (low/high/best_estimate) and say who
   estimated it in `basis`. Unknown = `null`, never 0. Contested figures go in `disputed` too.
3. **Countries:** ISO 3166-1 alpha-2 (GB not UK). `role`: primary = intended target;
   secondary = deliberately also targeted; collateral = spillover.
4. **Severity:** score the six dimensions 0-5 using the rubric in `vocab.json`
   (`severity_dimensions`). Be calibrated — a 5 is rare. Write a rationale. Do NOT set a tier;
   the build computes it.
5. **Relations:** only explicit, meaningful links to other attack ids from the master list below
   (shared actor/tool/CVE edges are auto-derived, add them only when the link is specifically
   noteworthy, e.g. "NotPetya reused EternalBlue leaked by Shadow Brokers" → `enabled-by`).
6. **Tool ids:** kebab-case family name (`eternalblue`, `mimikatz`, `blackenergy-3`, `industroyer`,
   `cobalt-strike`, `psexec`). Exploits that are named tools (EternalBlue) go in BOTH `malware`
   (kind `exploit`) and `vulnerabilities` (with CVE).
7. **MITRE ATT&CK:** include group ids (Gxxxx), software ids (Sxxxx), technique ids (Txxxx) where
   you are confident.
8. `data_quality.last_reviewed` = `2026-11-30`.
9. Validate your files: `node scripts/build.mjs --check` (from repo root). Fix all errors in your files.
10. Write files with plain JSON, 2-space indent, UTF-8.

## Canonical actor ids (use these; propose new kebab ids only if none fits)

| id | who |
|---|---|
| sandworm | GRU Unit 74455 (Voodoo Bear, Seashell Blizzard, ELECTRUM, Telebots, IRIDIUM) |
| apt28 | GRU Unit 26165 (Fancy Bear, Forest Blizzard, Sofacy) |
| apt29 | SVR (Cozy Bear, Midnight Blizzard, Nobelium, UNC2452) |
| turla | FSB Center 16 (Snake, Venomous Bear) |
| gamaredon | FSB (Primitive Bear) |
| dragonfly | FSB Center 16 energetic bear (Berserk Bear, TEMP.Isotope) |
| xenotime | TRITON operators (TEMP.Veles, linked to Russian CNIIHM) |
| moonlight-maze-actor | 1990s Russian actor (possible Turla ancestor) |
| lazarus | DPRK RGB umbrella (Hidden Cobra, Diamond Sleet); use `unit` for BlueNoroff/APT38/TraderTraitor/Andariel |
| apt1 | PLA Unit 61398 (Comment Crew) |
| apt3 | MSS-linked Boyusec (Gothic Panda) |
| apt10 | MSS Tianjin (Stone Panda, menuPass) |
| apt41 | Chengdu 404 (Double Dragon, Winnti, Brass Typhoon) |
| apt40 | MSS Hainan (Gingham Typhoon) |
| hafnium | Silk Typhoon |
| volt-typhoon | Volt Typhoon (Bronze Silhouette, Vanguard Panda) |
| salt-typhoon | Salt Typhoon (GhostEmperor, FamousSparrow, Earth Estries) |
| elderwood | Aurora operators (Elderwood group, APT17 overlap) |
| china-state-unknown | PRC-attributed, unspecified group |
| equation-group | NSA TAO-linked |
| olympic-games | US–Israel joint program (Stuxnet/Flame/Duqu) — use with sponsor_country US and note Israel |
| unit-8200 | Israel |
| shadow-brokers | leak persona |
| apt33 | Iran (Elfin, Peach Sandstorm) |
| apt34 | Iran (OilRig, Hazel Sandstorm) |
| apt35 | Iran (Charming Kitten, Mint Sandstorm) |
| cutting-sword-of-justice | Shamoon 2012 persona (Iran) |
| izz-ad-din-al-qassam-cyber-fighters | Operation Ababil persona (Iran) |
| homeland-justice | Iran persona vs Albania (MOIS, Hazel Sandstorm/Void Manticore) |
| cyberav3ngers | IRGC-CEC persona |
| predatory-sparrow | Gonjeshke Darande (anti-Iran, likely Israel-linked) |
| conti | Conti / Wizard Spider |
| darkside | DarkSide |
| revil | REvil / Sodinokibi / Gold Southfield |
| clop | Cl0p / FIN11 / TA505 |
| lockbit | LockBit |
| alphv | BlackCat / ALPHV |
| scattered-spider | Scattered Spider / UNC3944 / Octo Tempest / 0ktapus |
| shinyhunters | ShinyHunters / UNC5537 (Snowflake) |
| lapsus | LAPSUS$ |
| qilin | Qilin / Agenda |
| evil-corp | Evil Corp / Indrik Spider |
| killnet | KillNet |
| fsociety-style-individual | (don't use; use `individual` type with a real name/handle id like `robert-morris`) |
| unknown | unattributed |

Countries' development status is NOT stored in attack files — it lives in
`data/shared/countries.json` and is joined at build time.

## Master attack list (ids are fixed — use them for `id` and in `relations`)

### Batch A — origins & first worms (1988–2008)
morris-worm-1988, moonlight-maze-1996, solar-sunrise-1998, iloveyou-2000, code-red-2001,
sql-slammer-2003, blaster-2003, titan-rain-2003, mydoom-2004, estonia-2007, georgia-2008,
conficker-2008, buckshot-yankee-2008, ghostnet-2009, operation-aurora-2009

### Batch B — the cyber-weapon era (2010–2015)
stuxnet-2010, rsa-securid-2011, diginotar-2011, sony-psn-2011, flame-2012, shamoon-2012,
operation-ababil-2012, dark-seoul-2013, target-2013, yahoo-2013, sony-pictures-2014,
german-steel-mill-2014, opm-2015, ukraine-grid-2015, cloud-hopper-2016

### Batch C — Shadow Brokers to NotPetya (2016–2018)
bangladesh-bank-2016, industroyer-2016, dnc-hack-2016, mirai-dyn-2016, shadow-brokers-2016,
wannacry-2017, notpetya-2017, bad-rabbit-2017, equifax-2017, triton-2017,
olympic-destroyer-2018, marriott-starwood-2018, norsk-hydro-2019, kudankulam-2019,
pemex-2019

### Batch D — supply chain & ransomware boom (2020–2022)
solarwinds-2020, exchange-proxylogon-2021, colonial-pipeline-2021, jbs-2021, kaseya-2021,
hse-ireland-2021, transnet-2021, log4shell-2021, ukraine-wipers-2022, viasat-kasat-2022,
industroyer2-2022, ronin-bridge-2022, costa-rica-2022, albania-2022, medibank-2022,
aiims-delhi-2022, predatory-sparrow-steel-2022

### Batch E — the present (2023–2026)
moveit-2023, 3cx-2023, mgm-caesars-2023, volt-typhoon-2023, kyivstar-2023, british-library-2023,
change-healthcare-2024, synnovis-2024, cdk-global-2024, snowflake-2024, xz-utils-2024,
indonesia-pdn-2024, salt-typhoon-2024, bybit-2025, marks-spencer-2025, jaguar-land-rover-2025,
collins-aerospace-2025, sharepoint-toolshell-2025

(Batch E researchers: also search for any 2025–2026 attack of comparable or greater severity
not on this list and add it with an id in the same format; report additions.)
