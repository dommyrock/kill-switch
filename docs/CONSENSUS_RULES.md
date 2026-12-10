# Resolving source disagreements

When sources disagree about a fact in an attack or attacker record, the site shows ONE agreed version: the one
the most authoritative sources support. Every disagreement, the competing claims with their sources, and the
decision are logged in `data/research_disagreements.json` (shape: `schema/research-disagreements.schema.json`).
Readers see only the consensus; the log is the audit trail.

## Source tiers (higher wins)

1. **Tier 1 — primary authority.** Court records (indictments, complaints, judgments, plea agreements);
   official statements by the investigating government (CISA/FBI/NCSC joint advisories, DOJ, Treasury, ministry
   statements); regulators' findings (ICO, SEC, OAIC); the victim's own official post-mortem or filing; the
   technical report of the incident responder that had access (Fox-IT for DigiNotar, Mandiant for TRITON).
2. **Tier 2 — expert analysis.** Technical write-ups by major security vendors, peer-reviewed or conference
   papers (USENIX, IEEE S&P), MITRE ATT&CK, parliamentary/congressional reports.
3. **Tier 3 — reporting.** Established journalism (Reuters, AP, KrebsOnSecurity, The Record, Wired, …).
4. **Tier 4 — weak.** Wikipedia, aggregators, blogs, attacker claims, anonymous sourcing.

## Decision rules

1. **Higher tier wins.** Use the claim of the highest-tier source that addresses the point directly.
2. **Same tier, different numbers:** prefer the later, final figure when it supersedes an earlier one
   (final report over interim); otherwise show the range both support ("30,000–35,000") or the floor they agree on
   ("at least 30,000").
3. **Unsupported claims go.** If no source we can open supports a detail, remove it from the visible text or
   reduce it to what is supported. Do not keep it "just in case".
4. **Attacker claims stay claims.** "Handala claimed 200,000 devices" — never as fact.
5. **Attribution never upgrades.** Use the firmest wording the Tier 1 source actually used ("supported",
   "assessed with moderate confidence"), and make the record's confidence fields match it.
6. **No conflict text on the page.** The visible fields (summary, why_it_matters, kill_chain, tooling
   descriptions, impact, timeline, attack_chain, attacker profiles) carry only the consensus. Do not write
   "sources differ" into them. Remove `disputed` / `data_quality.gaps` entries the resolution makes stale;
   keep a `disputed` line only if the point is genuinely unresolved AND material.
7. **Minimal edits.** Change only the words the decision requires; leave unrelated text alone.
8. **Unresolvable:** if top-tier sources truly disagree and no range or floor works, set status
   `unresolvable`, show the most conservative wording, and say why in `basis`.
9. **Open what you cite.** Every source in a claim must have been opened and read.
