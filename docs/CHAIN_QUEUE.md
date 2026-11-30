# Attack-chain queue

Status of the technical `attack_chain` reconstruction per attack (rules: [CHAIN_BRIEF.md](CHAIN_BRIEF.md)).
Regenerate this file with `node scripts/chain-queue.mjs`.

**27 / 85 done.** Unchecked items are queued for a later research pass.

## How to resume

1. Spawn one research agent per batch below with only its unchecked ids, pointing it at `docs/CHAIN_BRIEF.md`,
   `schema/attack.schema.json` (`properties.attack_chain`) and `taxonomy/vocab.json` (`chain_tactics`, `layers`).
2. Each agent validates with `node scripts/build.mjs --check` (0 errors in its files).
3. Run `node scripts/chain-queue.mjs`, rebuild the site (`cd site && npm run build`), spot-check `/attack/<id>`, commit.

Priority when resuming: S/A-tier attacks first (notpetya-2017, wannacry-2017, stuxnet-2010, viasat-kasat-2022,
change-healthcare-2024, solarwinds-2020, ukraine-grid-2015, industroyer-2016, triton-2017, colonial-pipeline-2021…).

### Batch A · origins & first worms (1988–2009) — 1/15 done

- [ ] `morris-worm-1988`
- [ ] `moonlight-maze-1996`
- [ ] `solar-sunrise-1998`
- [ ] `iloveyou-2000`
- [ ] `code-red-2001`
- [ ] `sql-slammer-2003`
- [ ] `blaster-2003`
- [ ] `titan-rain-2003`
- [ ] `mydoom-2004`
- [ ] `estonia-2007`
- [ ] `georgia-2008`
- [ ] `conficker-2008`
- [ ] `buckshot-yankee-2008`
- [ ] `ghostnet-2009`
- [x] `operation-aurora-2009` — 8 stages, 3 amplifying, 2 combos

### Batch B · cyber-weapon era (2010–2016) — 1/15 done

- [x] `stuxnet-2010` — 14 stages, 4 amplifying, 4 combos
- [ ] `rsa-securid-2011`
- [ ] `diginotar-2011`
- [ ] `sony-psn-2011`
- [ ] `flame-2012`
- [ ] `shamoon-2012`
- [ ] `operation-ababil-2012`
- [ ] `dark-seoul-2013`
- [ ] `target-2013`
- [ ] `yahoo-2013`
- [ ] `sony-pictures-2014`
- [ ] `german-steel-mill-2014`
- [ ] `opm-2015`
- [ ] `ukraine-grid-2015`
- [ ] `cloud-hopper-2016`

### Batch C · Shadow Brokers to NotPetya (2016–2019) — 1/15 done

- [ ] `bangladesh-bank-2016`
- [ ] `industroyer-2016`
- [ ] `dnc-hack-2016`
- [ ] `mirai-dyn-2016`
- [ ] `shadow-brokers-2016`
- [ ] `wannacry-2017`
- [x] `notpetya-2017` — 16 stages, 7 amplifying, 5 combos
- [ ] `bad-rabbit-2017`
- [ ] `equifax-2017`
- [ ] `triton-2017`
- [ ] `olympic-destroyer-2018`
- [ ] `marriott-starwood-2018`
- [ ] `norsk-hydro-2019`
- [ ] `kudankulam-2019`
- [ ] `pemex-2019`

### Batch D · supply chain & ransomware boom (2020–2022) — 6/17 done

- [x] `solarwinds-2020` — 11 stages, 2 amplifying, 3 combos
- [x] `exchange-proxylogon-2021` — 8 stages, 3 amplifying, 2 combos
- [x] `colonial-pipeline-2021` — 7 stages, 1 amplifying, 1 combos
- [x] `jbs-2021` — 4 stages, 1 amplifying, 0 combos
- [x] `kaseya-2021` — 8 stages, 1 amplifying, 2 combos
- [x] `hse-ireland-2021` — 9 stages, 2 amplifying, 2 combos
- [ ] `transnet-2021`
- [ ] `log4shell-2021`
- [ ] `ukraine-wipers-2022`
- [ ] `viasat-kasat-2022`
- [ ] `industroyer2-2022`
- [ ] `ronin-bridge-2022`
- [ ] `costa-rica-2022`
- [ ] `albania-2022`
- [ ] `medibank-2022`
- [ ] `aiims-delhi-2022`
- [ ] `predatory-sparrow-steel-2022`

### Batch E · the present (2023–2026) — 18/23 done

- [x] `moveit-2023` — 8 stages, 3 amplifying, 2 combos
- [x] `3cx-2023` — 10 stages, 2 amplifying, 3 combos
- [x] `mgm-caesars-2023` — 9 stages, 4 amplifying, 2 combos
- [x] `volt-typhoon-2023` — 10 stages, 4 amplifying, 2 combos
- [x] `kyivstar-2023` — 7 stages, 2 amplifying, 1 combos
- [x] `british-library-2023` — 9 stages, 3 amplifying, 2 combos
- [x] `change-healthcare-2024` — 8 stages, 4 amplifying, 1 combos
- [x] `synnovis-2024` — 6 stages, 2 amplifying, 0 combos
- [x] `cdk-global-2024` — 7 stages, 2 amplifying, 1 combos
- [x] `snowflake-2024` — 6 stages, 2 amplifying, 2 combos
- [x] `xz-utils-2024` — 8 stages, 4 amplifying, 2 combos
- [ ] `indonesia-pdn-2024`
- [x] `salt-typhoon-2024` — 9 stages, 4 amplifying, 3 combos
- [x] `bybit-2025` — 9 stages, 3 amplifying, 2 combos
- [x] `marks-spencer-2025` — 8 stages, 3 amplifying, 2 combos
- [x] `jaguar-land-rover-2025` — 7 stages, 2 amplifying, 2 combos
- [ ] `collins-aerospace-2025`
- [x] `sharepoint-toolshell-2025` — 10 stages, 4 amplifying, 4 combos
- [ ] `binance-2026`
- [x] `poland-energy-2025` — 10 stages, 3 amplifying, 4 combos
- [ ] `france-refrigeration-2026`
- [ ] `stryker-2026`
- [x] `salesloft-drift-2025` — 9 stages, 4 amplifying, 3 combos
