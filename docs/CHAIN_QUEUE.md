# Attack-chain queue

Status of the technical `attack_chain` reconstruction per attack (rules: [CHAIN_BRIEF.md](CHAIN_BRIEF.md)).
Regenerate this file with `node scripts/chain-queue.mjs`.

**85 / 85 done.** Unchecked items are queued for a later research pass.

## How to resume

1. Spawn one research agent per batch below with only its unchecked ids, pointing it at `docs/CHAIN_BRIEF.md`,
   `schema/attack.schema.json` (`properties.attack_chain`) and `taxonomy/vocab.json` (`chain_tactics`, `layers`).
2. Each agent validates with `node scripts/build.mjs --check` (0 errors in its files).
3. Run `node scripts/chain-queue.mjs`, rebuild the site (`cd site && npm run build`), spot-check `/attack/<id>`, commit.

Priority when resuming: S/A-tier attacks first (notpetya-2017, wannacry-2017, stuxnet-2010, viasat-kasat-2022,
change-healthcare-2024, solarwinds-2020, ukraine-grid-2015, industroyer-2016, triton-2017, colonial-pipeline-2021…).

### Batch A · origins & first worms (1988–2009) — 15/15 done

- [x] `morris-worm-1988` — 6 stages, 3 amplifying, 1 combos
- [x] `moonlight-maze-1996` — 7 stages, 1 amplifying, 1 combos
- [x] `solar-sunrise-1998` — 5 stages, 2 amplifying, 1 combos
- [x] `iloveyou-2000` — 7 stages, 3 amplifying, 1 combos
- [x] `code-red-2001` — 8 stages, 2 amplifying, 1 combos
- [x] `sql-slammer-2003` — 6 stages, 3 amplifying, 1 combos
- [x] `blaster-2003` — 8 stages, 3 amplifying, 1 combos
- [x] `titan-rain-2003` — 5 stages, 1 amplifying, 0 combos
- [x] `mydoom-2004` — 8 stages, 2 amplifying, 2 combos
- [x] `estonia-2007` — 7 stages, 4 amplifying, 2 combos
- [x] `georgia-2008` — 7 stages, 3 amplifying, 2 combos
- [x] `conficker-2008` — 7 stages, 4 amplifying, 2 combos
- [x] `buckshot-yankee-2008` — 6 stages, 2 amplifying, 1 combos
- [x] `ghostnet-2009` — 6 stages, 2 amplifying, 1 combos
- [x] `operation-aurora-2009` — 8 stages, 3 amplifying, 2 combos

### Batch B · cyber-weapon era (2010–2016) — 15/15 done

- [x] `stuxnet-2010` — 14 stages, 4 amplifying, 4 combos
- [x] `rsa-securid-2011` — 6 stages, 3 amplifying, 1 combos
- [x] `diginotar-2011` — 8 stages, 3 amplifying, 3 combos
- [x] `sony-psn-2011` — 5 stages, 1 amplifying, 0 combos
- [x] `flame-2012` — 9 stages, 2 amplifying, 2 combos
- [x] `shamoon-2012` — 7 stages, 2 amplifying, 1 combos
- [x] `operation-ababil-2012` — 8 stages, 3 amplifying, 1 combos
- [x] `dark-seoul-2013` — 7 stages, 3 amplifying, 2 combos
- [x] `target-2013` — 9 stages, 4 amplifying, 1 combos
- [x] `yahoo-2013` — 9 stages, 3 amplifying, 0 combos
- [x] `sony-pictures-2014` — 7 stages, 1 amplifying, 2 combos
- [x] `german-steel-mill-2014` — 4 stages, 2 amplifying, 0 combos
- [x] `opm-2015` — 9 stages, 4 amplifying, 1 combos
- [x] `ukraine-grid-2015` — 10 stages, 3 amplifying, 2 combos
- [x] `cloud-hopper-2016` — 9 stages, 3 amplifying, 2 combos

### Batch C · Shadow Brokers to NotPetya (2016–2019) — 15/15 done

- [x] `bangladesh-bank-2016` — 9 stages, 3 amplifying, 2 combos
- [x] `industroyer-2016` — 9 stages, 2 amplifying, 3 combos
- [x] `dnc-hack-2016` — 11 stages, 3 amplifying, 2 combos
- [x] `mirai-dyn-2016` — 8 stages, 3 amplifying, 2 combos
- [x] `shadow-brokers-2016` — 7 stages, 4 amplifying, 2 combos
- [x] `wannacry-2017` — 12 stages, 3 amplifying, 3 combos
- [x] `notpetya-2017` — 16 stages, 7 amplifying, 5 combos
- [x] `bad-rabbit-2017` — 8 stages, 3 amplifying, 2 combos
- [x] `equifax-2017` — 8 stages, 3 amplifying, 2 combos
- [x] `triton-2017` — 10 stages, 2 amplifying, 3 combos
- [x] `olympic-destroyer-2018` — 8 stages, 3 amplifying, 2 combos
- [x] `marriott-starwood-2018` — 7 stages, 4 amplifying, 1 combos
- [x] `norsk-hydro-2019` — 7 stages, 2 amplifying, 1 combos
- [x] `kudankulam-2019` — 5 stages, 1 amplifying, 1 combos
- [x] `pemex-2019` — 6 stages, 1 amplifying, 1 combos

### Batch D · supply chain & ransomware boom (2020–2022) — 17/17 done

- [x] `solarwinds-2020` — 11 stages, 2 amplifying, 3 combos
- [x] `exchange-proxylogon-2021` — 8 stages, 3 amplifying, 2 combos
- [x] `colonial-pipeline-2021` — 7 stages, 1 amplifying, 1 combos
- [x] `jbs-2021` — 4 stages, 1 amplifying, 0 combos
- [x] `kaseya-2021` — 8 stages, 1 amplifying, 2 combos
- [x] `hse-ireland-2021` — 9 stages, 2 amplifying, 2 combos
- [x] `transnet-2021` — 4 stages, 1 amplifying, 0 combos
- [x] `log4shell-2021` — 9 stages, 4 amplifying, 3 combos
- [x] `ukraine-wipers-2022` — 9 stages, 4 amplifying, 3 combos
- [x] `viasat-kasat-2022` — 7 stages, 3 amplifying, 2 combos
- [x] `industroyer2-2022` — 7 stages, 2 amplifying, 2 combos
- [x] `ronin-bridge-2022` — 5 stages, 1 amplifying, 1 combos
- [x] `costa-rica-2022` — 8 stages, 4 amplifying, 2 combos
- [x] `albania-2022` — 10 stages, 5 amplifying, 2 combos
- [x] `medibank-2022` — 7 stages, 3 amplifying, 1 combos
- [x] `aiims-delhi-2022` — 5 stages, 2 amplifying, 0 combos
- [x] `predatory-sparrow-steel-2022` — 5 stages, 3 amplifying, 1 combos

### Batch E · the present (2023–2026) — 23/23 done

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
- [x] `indonesia-pdn-2024` — 6 stages, 2 amplifying, 0 combos
- [x] `salt-typhoon-2024` — 9 stages, 4 amplifying, 3 combos
- [x] `bybit-2025` — 9 stages, 3 amplifying, 2 combos
- [x] `marks-spencer-2025` — 8 stages, 3 amplifying, 2 combos
- [x] `jaguar-land-rover-2025` — 7 stages, 2 amplifying, 2 combos
- [x] `collins-aerospace-2025` — 7 stages, 3 amplifying, 1 combos
- [x] `sharepoint-toolshell-2025` — 10 stages, 4 amplifying, 4 combos
- [x] `binance-2026` — 8 stages, 5 amplifying, 2 combos
- [x] `poland-energy-2025` — 10 stages, 3 amplifying, 4 combos
- [x] `france-refrigeration-2026` — 7 stages, 4 amplifying, 1 combos
- [x] `stryker-2026` — 5 stages, 3 amplifying, 1 combos
- [x] `salesloft-drift-2025` — 9 stages, 4 amplifying, 3 combos
