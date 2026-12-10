# Next steps

## 1. Attack chains: done (85 / 85)

All 85 attacks now have a stage-by-stage `attack_chain`: 659 stages in all (449 confirmed, 161 reported,
49 assessed). The 58 chains added on 10 Dec 2026 hold 424 of them (279 confirmed, 117 reported, 28 assessed)
and cite 53 new sources, every one checked reachable. `docs/CHAIN_QUEUE.md` is regenerated.
Uncertain steps are marked `reported` / `assessed` and the unknowns are in each file's `data_quality.gaps`.

Two limits to keep in mind:

- **Sources that were blocked during research** are cited through alternates (named in each file's gaps):
  SentinelLabs AcidRain (HTTP 429), the PwC Cloud Hopper report, the Senate Target PDF (read via the govinfo
  hearing record), the ICO Marriott notice (via law-firm summaries), the Sky Mavis Ronin post-mortem (404),
  OAIC/ASD pages for Medibank (403), the RSA blog, Symantec's Shamoon and Dark Seoul posts.
- **168 of the 659 stages have no tool tag** (`uses` empty). These are steps like reconnaissance, attribution or
  impact where no named tool applies, or where the source names none.

## 2. Data conflicts found in existing fields (not yet fixed)

The research agents only added chains; they reported these conflicts in fields they were not allowed to edit.
Each needs a human decision or a re-read of the cited source before changing the record.

| Attack | Field | Conflict |
|---|---|---|
| hse-ireland-2021 | summary | "~700 GB stolen", but PwC found no conclusive evidence of exfiltration |
| blaster-2003 | kill_chain.propagation | "/24 scanning"; IEEE S&P paper: local /16 start, 60% random / 40% local |
| conficker-2008 | kill_chain | svchost service DLL and "Open folder" autorun lure not in the SRI analysis |
| mydoom-2004 | tooling | port range 3127–3198, `shimgapi.dll`, "andy" string unverified by F-Secure / CISA |
| georgia-2008 | tooling | "Machbot / BlackEnergy-family" naming and DoSHTTP not backed by CCDCOE |
| dark-seoul-2013 | impact | ~48,000 machines vs ~30,000 in the McAfee-based source |
| diginotar-2011 | summary | "~99% of MITM IPs in Iran"; Fox-IT final report says 95% |
| sony-psn-2011 | tooling | "unpatched server" stated as fact; Sony testified the servers were patched |
| olympic-destroyer-2018 | timeline | detonation ~20:00 KST vs 19:42 KST in the DOJ indictment |
| flame-2012 | tooling notes | operator-issued self-destruct is only shown to exist, not shown to have run |
| opm-2015 | timeline, tooling | background-investigation theft dated 2015-03 vs Jul–Aug 2014; Hikit unconfirmed; `opmsecurity.org` vs `opm-security.org` |
| equifax-2017 | — | expired SSL inspection certificate: 19 months (House) vs 10 (GAO) |
| dnc-hack-2016 | kill_chain | ~10 DCCC computers vs ~29 in the Mueller report |
| marriott-starwood-2018 | impact, timeline | ~339M records (ICO) vs 500M / 383M; alert date 09-07 vs 09-08 |
| target-2013 | — | drop servers in Miami and Brazil (Krebs), not Russia |
| cloud-hopper-2016 | tooling | PsExec listed but not described in the MSP campaign sources |
| medibank-2022 | timeline, summary | credentials stolen ~7 Aug, first used 12 Aug; intrusion ran Aug–Oct, not only October |
| operation-ababil-2012 | timeline | Phase 3 dated 2013-03 vs Feb 2013 (Arbor) |
| triton-2017 | tooling notes, summary | "left in PROGRAM mode" is a recommendation in the source; June / 4 Aug trip dates unsourced |
| log4shell-2021 | tooling | `zero_day: true` but CSRB found no exploitation before disclosure |
| ukraine-wipers-2022 | attribution | WhisperGate: GRU Unit 29155 (DOJ) vs Sandworm (ESET); "~70 defacements" unsourced |
| albania-2022 | tooling | "ROADSWEEP / ZeroCleare" naming; CISA names ZeroCleare only, Microsoft calls the wiper `cl.exe` |
| costa-rica-2022 | kill_chain | VPN credentials "harvested earlier"; ESET: stolen after Cobalt Strike was placed |
| stryker-2026 | tooling, summary | Palo Alto "non-malware file" and WSJ defaced-login claims not in opened sources |
| france-refrigeration-2026 | tooling | FOFA "per French attribution" not in the MFA or CERT-FR statements |
| binance-2026 | kill_chain | "pre-signed authorizations" vs one batched signing (TRM); AI-tool owner unclear |
| collins-aerospace-2025 | impact | data volume 50+ GB (Everest) vs 9 GB dump / 1.5M records (Hudson Rock) |
| aiims-delhi-2022 | impact | "five servers" vs the servers Scroll names; ransom figures conflict |
| kudankulam-2019 | sources | Arms Control Today (source 0) never mentions DTrack |
| bad-rabbit-2017 | summary | stresses Ukraine; ESET telemetry: Russia 65%, Ukraine 12% |
| titan-rain-2003 | impact | Sandia verdict $4.3M vs ~$4.7M |
| bangladesh-bank-2016 | tooling notes | "US$10 switches" only reported by Bangladeshi investigators |
| mirai-dyn-2016 | disputed | Dyn attack tied to a different C2 cluster than the Krebs/OVH botnet |

Plan: one agent per ~10 rows re-reads the cited source and proposes a one-line fix; a human approves before
the record changes.

## 3. Deploying

The Cloudflare Pages project `kill-switch` is **not connected to git**: pushing `main` does not deploy.
After merging:

```bash
cd site && npm run build
git -C .. checkout dist/graph.json dist/index.json   # the build rewrites their timestamps
npx wrangler pages deploy dist --project-name kill-switch --branch main --commit-hash $(git rev-parse HEAD)
```
