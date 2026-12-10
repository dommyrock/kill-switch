# Attacker profile brief

Goal: one file `data/actors/<id>.json` per attacker, shaped by `schema/actor-profile.schema.json`.
`<id>` is the actor id in `data/shared/actors.json` (registry: name, type, sponsor, unit, MITRE group, aliases —
do not edit that file). The site shows these on the ATTACKERS page for security-operations readers: who the
actor is, what they specialise in, their signature techniques, and what a defender should do about them.

Patterns that come from OUR data (tools and CVEs reused across our attacks, tactic counts, targets) are computed
at build time — do not repeat them by hand. Read the actor's attack files (`grep -l '"id": "<id>"' data/attacks/*.json`)
first so the profile is consistent with them, and so `signature_ttps` adds what is publicly known BEYOND them.

## Rules

1. **Sources first.** Open every page you cite. Prefer MITRE ATT&CK group pages, government advisories
   (CISA/NCSC/FBI joint advisories, DOJ indictments, Treasury sanctions), and primary vendor reports
   (Mandiant, Microsoft, ESET, Kaspersky, CrowdStrike, Talos, Symantec, Unit 42, Secureworks). Journalism is fine
   for individuals and context. At least 2 sources; 3–6 is typical. Never cite a page you could not open.
2. **No invention.** Every `signature_ttps` entry cites `source_refs`. If something is only claimed by the actor
   or one outlet, say so in the note. `attribution_note` states who attributed them and how firmly.
3. **Specific beats generic.** "Pushes wipers through Group Policy from a compromised domain controller
   (Industroyer2, CaddyWiper)" beats "uses malware". Name CVEs, tools, protocols.
4. **SecOps takeaways are actionable and tied to the actor's behaviour** — a detection, a hardening step or a
   preparation, with `why` pointing at what the actor does. No generic "patch everything" unless the actor's
   signature IS mass exploitation of n-days within days of disclosure (then say that).
5. **Individuals and one-off crews** (e.g. a worm author, a teenage hacker) get a short honest profile:
   2 specialization lines, 1–3 TTPs, 2 takeaways, status (arrested / convicted) in `active`.
6. Plain English, short lines (see maxLength hints in the schema). No marketing tone.
7. 2-space JSON. Validate with `node scripts/build.mjs --check` (0 errors in your files).
