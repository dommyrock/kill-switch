# Attack-chain research notes (for queued items)

Pre-research gathered by agents before the pass was paused. URLs below were opened by the agent that logged them.
Reuse these when resuming the queue in [CHAIN_QUEUE.md](CHAIN_QUEUE.md).

## Batch A (1988–2009)

- **morris-worm-1988** — Eichin & Rochlis, "With Microscope and Tweezers", routine-by-routine: https://web.mit.edu/eichin/www/virus/program.html (l1.c bootstrap, password-cracking phases, port-23357 reinfection check skipped 1-in-7, `netstat -r -n` target discovery). RFC 1135 already in file. Spafford PDF sits behind an accessibility interstitial.
- **code-red-2001** — eEye full analysis on Bugtraq: https://seclists.org/bugtraq/2001/Jul/359 (`/default.ida` overflow, 100 threads, `c:\notworm` check, 0x409 language check, TcpSockSend IAT hook defacement). ⚠ eEye says the White House flood is time-of-day triggered; CAIDA (in file) says days 20–28 of the month — reconcile.
- **sql-slammer-2003 / blaster-2003** — IEEE S&P papers already cited parse fine with pypdf: Slammer PRNG bugs and bandwidth-limited spread; Blaster TCP/135 RPC DCOM, 60% random / 40% local /16 targeting, shell on 4444, TFTP UDP/69. ISC diary (in file) gives the `windows auto update` Run key.
- **conficker-2008** — SRI Conficker C addendum: https://www.csl.sri.com/users/vinod/papers/Conficker/addendumC/index.html (50k domains/day, 500 queried, 110 TLDs, 1 Apr 2009 activation, P2P channel, DNS-API hooks, services killed).
- **mydoom-2004** — F-Secure: https://www.f-secure.com/v-descs/novarg.shtml and https://www.f-secure.com/v-descs/doomjuice.shtml
- **estonia-2007 / georgia-2008** — Tikk et al. (CCDCOE) full PDF: https://ccdcoe.org/uploads/2018/10/legalconsiderations_0.pdf. Estonia: ping floods via .bat files, 128 attacks (Arbor), 85k-bot wave, attacks on Elion DNS/routers. Georgia: TCP/ICMP/HTTP floods from C&C, `war.bat`, SQLi target lists, 211/814 Mbps peaks.
- **ghostnet-2009** — Infowar Monitor / Citizen Lab report PDF: https://citizenlab.ca/wp-content/uploads/2025/12/iwm-ghostnet.pdf (two-stage infection, HTTP check-in to PHP/CGI, commands hidden in JPEGs, gh0st RAT via "Send Command").
- **solar-sunrise-1998** — GlobalSecurity four-step attack profile (reachable via curl; WebFetch got 403).
- **buckshot-yankee-2008** — Kaspersky Securelist post (in file): thumb.dd, XOR key, Turla overlap.
- **operation-aurora-2009** (done) — open questions: Hydraq svchost-service/C2 detail only `reported` (Symantec/McAfee write-ups not opened); initial lure vector sparse (possible earlier PDF vector CVE-2009-1862 unverified); engineer → Perforce path from Computerworld/iSEC, unconfirmed by a victim.

## Batch E (2023–2026)

- **indonesia-pdn-2024** — IDN Times profile of Brain Cipher: https://www.idntimes.com/news/indonesia/profil-brain-cipher-hacker-pdns-00-bbwlv-jt2dgh (Defender-disable attempts from 17 Jun 23:15 WIB; ransomware 20 Jun 00:54 WIB). detik: https://inet.detik.com/security/d-7409149/bssn-ungkap-investigasi-terkini-usai-ransomware-serang-pusat-data (BSSN: LockBit 3.0 derivative).
- **collins-aerospace-2025** — heise: https://heise.de/-10900183 (Everest claims 10 Sep 2025 login to ftp.arinc.com with "aiscustomer"/"muse-insecure"; Hudson Rock traces creds to a 2022 infostealer infection).
- **binance-2026, france-refrigeration-2026, stryker-2026** — no pre-research yet.
- Open questions in done files: Kyivstar stages 2/4/6 borrow CERT-UA's account of Sandworm vs 11 smaller telcos (assessed); MGM stages 3/5/7 rest on ALPHV's own statement (reported); JLR entry vector (SAP NetWeaver CVE-2025-31324/42999) is analyst inference; 3CX CVE-2013-3900 use from early teardowns; Salt Typhoon access path to lawful-intercept systems unpublished; CDK 19 Jun second incident as incomplete eviction is inference.

## Batch D (2020–2022)

- **viasat-kasat-2022** — Viasat's own incident overview + BleepingComputer confirming AcidRain (both opened). SentinelLabs AcidRain page returned HTTP 429 twice — retry.
- **ronin-bridge-2022** — The Block, Jul 2022, fake job offer to Sky Mavis engineer (opened). Sky Mavis post-mortem 404s everywhere; web.archive.org blocked from agent.
- **albania-2022** — CISA AA22-264A + Microsoft's Albania blog (opened): CVE-2019-0604 in May 2021, EWS mail theft Oct 2021–Jan 2022, GoXml.exe ransomware, cl.exe wiper using RawDisk driver.
- **transnet-2021** — TechCentral + ISS (opened); ISS says Navis terminal system disrupted.
- **log4shell-2021, ukraine-wipers-2022, industroyer2-2022, costa-rica-2022, medibank-2022, aiims-delhi-2022, predatory-sparrow-steel-2022** — no pre-research yet.
- Open questions in done files: Colonial stage 4 (~100 GB exfil) has no source_ref; Kaseya KUpload/eval bugs → DIVD CVE mapping unconfirmed (tech- ids used); ProxyLogon pre-patch APT group list from memory of ESET report.
- ⚠ **Data conflict to fix:** hse-ireland-2021 summary says "~700 GB stolen" but PwC found no conclusive evidence of exfiltration — summary needs correcting.

## Batch B (2010–2016)

- Already read in full by an agent (re-fetch when resuming): Fox-IT DigiNotar report, Yahoo indictment, Park Jin Hyok (Sony) complaint, APT10 indictment, E-ISAC/SANS Ukraine report, House OGR OPM report (exec summary, image PDF), Microsoft Flame collision post, Kaspersky "Gadget in the middle" (Flame), Krebs on Verizon/Target, Kaspersky Shamoon part II, SecurityWeek on Symantec's Dark Seoul Linux wiper.
- Blocked/failed: Senate Target kill-chain report, PwC Cloud Hopper report, F-Secure RSA-file post, original Symantec Shamoon post.
- (Extracted text was left in a session scratchpad that will not persist.)
- **stuxnet-2010** (done) — note: record-and-replay of sensor values was used only in the S7-417 overpressure attack (Langner), not the S7-315 rotor-speed attack. Open: 0.5 entry via insider Step 7 project (AIVD reporting), ~1,000 centrifuges replaced (ISIS/IAEA correlation), overpressure timing ~2007–08.
- ⚠ **Data conflicts to fix:** diginotar-2011 says ~99% of MITM victim IPs Iranian — Fox-IT final report says 95%. opm-2015 timeline puts background-investigation theft in 2015-03 — House report says Jul–Aug 2014 (fingerprints early 2015).

## Batch C (2016–2019)

- **bangladesh-bank-2016** — NOT Dridex. DOJ complaint (Park Jin Hyok): fake-TLS backdoor Mar 2015, lateral movement 29 Jan 2016 toward SWIFTLIVE. BAE + DOJ: evtdiag.exe patched 2 bytes in liboradb.dll, SQL message deletion, doctored confirmations printed via nroff.exe; BAE sample set to run until 06:00 on 6 Feb.
- **triton-2017** — CISA HatMan report (Triconex firmware 10.0–10.4 zero-day; implant obeys commands regardless of key-switch position) + Mandiant 2019 actor-tooling report.
- **equifax-2017** — House report + DOJ indictment: SSL inspection cert expired 31 Jan 2016 (House: 19 months unnoticed; GAO said 10 months — conflicting).
- **wannacry-2017, industroyer-2016, dnc-hack-2016 (indictment via Wikisource), bad-rabbit-2017, olympic-destroyer-2018, shadow-brokers-2016, mirai-dyn-2016** — sources opened and checked, nothing written yet.
- **marriott-starwood-2018, norsk-hydro-2019, kudankulam-2019, pemex-2019** — no pre-research yet.
- **notpetya-2017** (done, 16 stages) — open: perfc.dat delivered via backdoor command is ESET inference (+ Microsoft EzVit.exe telemetry); two AV-process hashes (0x6403527E, 0x651B3005) unmapped, only 0x2E214B44 = Kaspersky avp.exe (Talos); VPN-link spread per victim only documented for Maersk (Odesa machine, WIRED).
