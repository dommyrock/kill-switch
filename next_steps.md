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

## 2. Source disagreements: resolved (69 / 69)

Every conflict the research agents found is logged in `data/research_disagreements.json`, with the competing
claims, their sources and source tier, the consensus the site now shows, the rule that decided it, and the exact
field edits. Rules: `docs/CONSENSUS_RULES.md` (court records and official findings > vendor and academic analysis
> journalism > Wikipedia and attacker claims; unsupported details are removed; attribution never upgrades).
The visible fields carry only the consensus; `node scripts/build.mjs --check` warns while any item is still open.

Worth a human look:

- **predatory-sparrow-steel-2022**: `physical_damage: true` and physical severity 3 rest on footage the group
  published; the plant's CEO denied damage. Kept, but it is the weakest physical-damage claim in the index.
- **olympic-destroyer-2018**: 19:42 KST and the 21 Dec 2017 compromise date come from the DOJ indictment, whose
  PDF could not be text-read during the review.
- **Blocked primary sources** (ICO Marriott and PSN notices, several DOJ pages, OPM House report images) were
  read through law-firm or press summaries; each item's `basis` says so.

## 3. Deploying

The Cloudflare Pages project `kill-switch` is **not connected to git**: pushing `main` does not deploy.
After merging:

```bash
cd site && npm run build
git -C .. checkout dist/graph.json dist/index.json   # the build rewrites their timestamps
npx wrangler pages deploy dist --project-name kill-switch --branch main --commit-hash $(git rev-parse HEAD)
```
