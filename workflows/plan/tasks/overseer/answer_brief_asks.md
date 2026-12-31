# Answer the asks on the brief

## Goal

Each ask to you has an answer: an ask of a section coordinator on its section's dates, an ask of a battle
coordinator whose sources give fewer phases than the brief's `phase_pages` or no positions of both sides at all,
and an ask of either on a figure that rests on a claim which Wikipedia alone gives and which has no ruling. The
context lists them under `asks`.

## Reads

- What an ask holds, where you write the answer, and what each ruling means:
  `awk '/^## /{p=/Reads|Writes|How/} p' workflows/pre_plan/tasks/overseer/answer_brief_asks.md`
- For an ask on the phases of a battle, its plan: `battles/<battle id>.yaml` in the section's plan folder.
- For an ask on a battle with no plan, its entry under `battles` in `content/<story>/.plan/sources.yaml`, and the
  files that entry names.
- For an ask on a claim, the claim with its quotes, in `content/<story>/.plan/research/<number>.yaml`, and what each
  ruling means: `awk '/^## /{p=/How/} p' workflows/plan/tasks/overseer/agree_thin_claims.md`

## Writes

The `answer` of each ask. For a battle that keeps fewer phases or none, and for a claim the story tells on
Wikipedia alone, first an entry in `content/<story>/.plan/rulings.yaml`. Keep the other parts of the file.

```yaml
battles:
  - battle: lys-1918
    ruling: fewer-phases
    pages: 1               # the phase pages the battle keeps, from 1 to 4, under the brief's `phase_pages`
    reason: "The sources place one phase only."
  - battle: rawa-1914
    ruling: no-phases      # no `pages`: the battle keeps a card alone
    reason: "No file gives the positions of both sides."
thin-claims:
  - claim: "020.31"
    ruling: doubt          # tell or doubt: the figure stays on the card. With drop, the figure goes
    reason: "No book read gives the number."
```

## How

- Fewer phases, by the sources: write the ruling `fewer-phases`, then answer `changed`. The section's count of pages
  goes down by the pages the ruling takes off.
- The brief's count holds: answer `stands`. The battle coordinator then writes that many phases.
- No file gives the positions of both sides: write the ruling `no-phases`, then answer `changed`. Take away a
  ruling `keep-phases` of that battle, and say in your report that the phase pages the user asked for are gone.
  The battle gets no plan and no phase page, and no position is reconstructed.
  The section's count of pages goes down by the battle's `phase_pages`. The brief and the page list stay as they
  are, and the section coordinator is asked for the battle as a battle with a card alone.
- A file does give the positions: answer `stands` and name the file in the reason. The battle coordinator then
  writes the plan.
- A figure on a claim that Wikipedia alone gives: where the story may tell it, write the ruling `tell` or `doubt`
  under `thin-claims`, then answer `changed`. Where it may not, answer `stands`: the coordinator then cites another
  claim or takes the figure out.
- A phase page opens after a page behind it whose day the brief gives: where the phase can open earlier, or the battle
  can do without it, answer `stands` and give the day, or write the ruling `fewer-phases` and answer `changed`.
  Where neither is right by the sources, the order of the brief is wrong: answer `outline`.
- Any other fault of the brief: answer `outline`, as the file above says.

## Done

The check passes once no ask to you waits and `rulings.yaml` stands. Where it lists `lacks`, put each right in
`rulings.yaml`.
