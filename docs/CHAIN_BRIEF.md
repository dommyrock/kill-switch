# Attack-chain brief

Goal: add an `attack_chain` object to each attack file in `data/attacks/`. It is the technical reconstruction
of **how** the attack worked: the ordered stages, the exact exploits/tools at each stage, how they were
**combined**, and which steps or conditions **amplified** the impact. Shape is in `schema/attack.schema.json`
(`properties.attack_chain`); tactic ids are in `taxonomy/vocab.json` → `chain_tactics`; layers → `layers`.

## Rules

1. **Order matters.** `stages` run in real chronological / causal order, `seq` 1..n. Typically 5–12 stages.
   Cover the whole chain: preparation (if known) → initial access → execution → persistence / priv-esc →
   credential access → lateral movement / propagation → actions (exfil, wipe, encrypt, process manipulation)
   → monetization or cover-up where relevant.
2. **Be technically specific.** Name the CVE, the protocol, the binary, the API abuse, the misconfiguration.
   "Used EternalBlue (CVE-2017-0144, SMBv1 buffer overflow) against hosts the stolen credentials could not reach"
   beats "spread using exploits".
3. **`uses` must reference ids in the file's own `tooling.malware[].id` or `tooling.vulnerabilities[].id`.**
   If a stage needs a tool/CVE that is not in `tooling` yet, ADD it to `tooling` (with kind / CVE metadata) —
   don't invent ids that only exist in the chain. Techniques (Txxxx) go in `techniques`, not `uses`.
4. **`exploit_combos`**: the combinations that made it work (≥ 2 components each) and *why* the combination
   worked when parts alone would not have (e.g. "Mimikatz-harvested credentials + PsExec/WMIC reached fully
   patched hosts; EternalBlue/EternalRomance covered the unpatched ones; together nothing on a flat network was safe").
5. **`amplifiers`**: what multiplied impact — design choices of the attacker AND conditions of the victim
   (flat networks, shared admin credentials, single points of failure, trusted update channels, timing, VPN links
   to subsidiaries, lack of offline backups, slow disclosure). Reference stage `seq` numbers. Mark those stages
   `amplifier: true` with an `amplifier_note`.
6. **`defender_gaps`**: concrete missing controls that let the chain succeed.
7. **Confidence per stage**: `confirmed` (vendor/government technical analysis or court record), `reported`
   (credible journalism / single vendor), `assessed` (analyst inference). Don't present assessed as confirmed.
8. **Sources**: use `source_refs` (indexes into the file's existing `sources` array). If you rely on a new technical
   source (vendor teardown, CISA advisory, ICS-CERT, academic paper), APPEND it to `sources` and reference its index.
   Real URLs you actually opened only. Never reorder existing sources (indexes must stay stable).
9. Thin public record (e.g. some espionage cases, very recent events)? Still write the chain, mark stages
   `assessed`/`reported`, and note the gaps in `data_quality.gaps`. Minimum 3 stages.
10. Don't change other fields except: adding to `tooling`, appending `sources`, appending to `data_quality.gaps`.
    Keep 2-space JSON formatting.
11. Validate: `node scripts/build.mjs --check` from the repo root — fix every ERROR in your files.

## Mini example (shape only — abridged)

```json
"attack_chain": {
  "summary": "Sandworm hijacked M.E.Doc's update server ... the worm combined credential theft with two leaked NSA SMB exploits ...",
  "stages": [
    { "seq": 1, "tactic": "initial-access", "title": "Backdoored M.E.Doc update", "description": "...", "techniques": ["T1195.002"],
      "uses": ["medoc-backdoor"], "layer": "software-supply-chain", "when": "2017-06-27 ~09:15 UTC", "amplifier": true,
      "amplifier_note": "Trusted update channel to ~1M Ukrainian business PCs incl. multinational subsidiaries", "confidence": "confirmed", "source_refs": [0, 3] }
  ],
  "exploit_combos": [ { "name": "Credential reuse + SMB exploits", "components": ["mimikatz", "psexec", "eternalblue"], "why_it_worked": "..." } ],
  "amplifiers": [ { "factor": "Flat networks with domain-wide admin credentials", "explanation": "...", "stages": [4, 5] } ],
  "defender_gaps": ["SMBv1 enabled and MS17-010 unpatched", "..."]
}
```
