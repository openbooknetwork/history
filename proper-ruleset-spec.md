# Spec: a proper ruleset before the build starts

Status: design, 3 Dec 2026. Not built. By `rules-restart-spec.md` (accepted) a rule changed after the build starts
costs 80 to 121 USD. The owner: "we gotta have proper ruleset": right and complete before the build starts.

## Problem
`rules.json` (job folder) lists the 53 rules of the four stories' `.plan/rules.md`.
- **Nothing checks the file.** `WriteRules` (`workflows/outline/tasks/overseer/tasks.py:91`) checks only that it
  is written, and has no reviewer. No script reads it: `rules_lint` reads texts and pages, never `rules.md`.
- **Most rules are not the story's.** 24 of 53 hold for every story, 8 are a general rule with a story's list,
  21 are the story's own. Copies: page counts and cards (`brief.yaml`), the calendar (`names.yaml` `rules:`),
  "names no author" (`agents/text.md:60`), "the careful side" (`agents/evidence.md`), the dev server.
- **Six rules contradict `agents/text.md:60` or `:110`** (the brief of this spec counted four): Alexander's notes
  and "told with his name"; Joan's "older scholars", "the careful side", "a disputed day", "told with its author".
  Genpei's and Expedition's first author rules did too; that late fix made 11 scattered reviewer fixes.
- **26 of 53 came late**: Alexander's whole file (17), four Joan rulings, Genpei's Fujito date (a research fact).
  32 are checked by agents only. Three were never decided: "may get them", "the researcher's to settle".

## Design
### 1. What belongs in rules.md
Only what is true of this story and has no other home. **The test, three questions in order:**
1. Would it hold in a story about another war? Then it is general and lives once in `agents/*.md`. If it is
   missing there, add it there. Never copy it.
2. Does a plan file have a field for it? Then it lives there: page counts, cards and phases in `brief.yaml`,
   name forms and the calendar in `names.yaml`, zones and sides in `map-design.yaml`, a fact in the claims.
3. Is it how to work (a server, a tool, a path)? Then it is `agents/pages.md` or `agents/cloud.md`.

What is left is a rule. A general rule with a story's list keeps the list alone: "In doubt: the numbers of each
side", not "what is in doubt is said as doubt". Five fixed sections: `## Scope`, `## Battles`, `## Dates`,
`## Telling`, `## Left out`. `write_rules.md` gets the test; its example loses "41 pages", a copy of the brief.

### 2. The script: `story/validators/rules_check.py`
`python -m story.validators.rules_check <story> [--final]`. It runs in `WriteRules.check`, in the check of
`settle-rules` (below) and in the launcher before a new `build` session, the last two with `--final`.
- **Shape.** The title, the five sections and no other, each item with a bold lead, 80 words at most.
- **Repeats, by near-equal wording.** Each sentence of six words or more against each sentence of `agents/*.md`
  and of `names.yaml` `rules:`, by the word measure of `close_wording.py`, at 0.6. Against `brief.yaml`, where a
  story has one: "N pages in M sections", and an item on cards or phases that names only the brief's battles.
- **Contradictions: known patterns only.** A script cannot judge meaning. The list, each from a real case:

| Pattern | Words it finds | The general rule |
|---|---|---|
| names an author | "with his name", "with its author", "names its author", "with the authors" | `text.md:60` |
| asks for notes | "go into notes", "each account with its author" | `text.md:110` |
| how to work | "dev server", `--out`, "scratchpad", `/tmp/`, `.cjs`, `--no-store` | `pages.md`, `cloud.md` |
| not decided, `--final` only | "may get", "unless a strong source", "to settle" | none: rule on it |

One line a finding; any line fails the check:
```
rules.md:22 repeats agents/text.md:60: "the text names no author and no book"
rules.md:31 names an author ("told with his name"); agents/text.md:60 forbids it
rules.md:14 is not decided ("may get them"): rule on it before the build
```

### 3. The review: the editor, in a review cycle at the end of `plan`
- **The role is `editor`**: one agent for the story, on the strong model, already the reviewer of the page lists.
- **A review cycle, in `plan`.** A new producer `SettleRules` (overseer) and a reviewer `ReviewRules` (editor),
  after every `CheckPlan` passed. Winslow keeps the rounds and wakes the editor when the file changes. Not on
  `WriteRules`: at `outline` the research, the names and the map do not exist, so a review there passes half a
  ruleset and is paid again. `WriteRules` gets the script alone.
- **What the editor checks**, each rule in turn:
  1. Against `agents/text.md`, `evidence.md`, `pages.md`, `images.md`: a contradiction the script's words missed.
  2. Who checks it: a script (which one) or a reviewer (which role). A rule nobody can check is reworded or goes.
  3. Every date and figure in a rule against the reviewed claims (the Fujito case).
  4. Each ruling of `rulings.yaml`, `decisions.md` and the brief that binds later work is a rule or has a home.
  5. The five questions every story answers, with a rule or "nothing here" under each: how a disputed date is
     given and which are fixed; which claims are in doubt (no authors: `text.md` holds); which battles are told
     in the text only; what is left out; which calendar the sources use (answered in `names.yaml`).
- **Who fixes.** The editor deletes a copy and rewords a contradiction itself. A missing ruling is a failure:
  the overseer rules. **Cost, a guess:** 700 lines read, no sources: 1 to 2 USD a round, 2 to 4 USD a story.

### 4. Rulings during plan, and the freeze
- **Free until the end of `plan`.** The overseer adds a ruling the moment it is made (`agents/overseer.md:122`),
  through the test of point 1: most land in the claims, `names.yaml` or `map-design.yaml`. Then `settle-rules`,
  its last task of `plan`: read `decisions.md` and the thin and disputed claims, and answer the five questions.
- **The freeze is `agree-rules`**, after `ReviewRules` passed, as `AgreePageLists` follows `ReviewPageLists`. It
  writes `rules: agreed: <rules_digest>` to `rulings.yaml`, the digest of `rules-restart-spec.md`.
  `Rulings.agrees(value, "rules")` reads it as it is today. This is the last moment of free change.
- **The build's first gate.** `RulesAgreed`, a constraint beside `BriefAgreed` on every build task: the file's
  digest is the agreed one. The launcher starts no `build` session where it or `rules_check --final` fails.
  `RulesAsStarted` (rules-restart) then holds the file still. A later change: agree again, then restart.

### 5. Cleaning the four files: of 53 rules about 21 stay
- **Alexander (17).** Deleted: 7 map rules (`pages.md` has them), captions (`images.md:25`), dev server, report
  length, the `/tmp` path. Moved: "retake an old frame" to `pages.md`, the Persian Gate to `names.md`. The notes
  rule and "told with his name" go. Stay: the lands kept out of the zones, Arrian's 40,000.
- **Joan (18).** Deleted: page count, "the careful side", "a disputed day", 2 Working. Moved: OCR to
  `evidence.md`, "an image stands once" to `images.md`, markers and generators to `pages.md`, Charles VII to
  `names.md`. "Older scholars" and "told with its author" become in-doubt lists with no author. Stay: closing
  page, voices, two trials, Thin list, left out, Patay's field.
- **Expedition (8).** Deleted: page count, cards, "names no author". Moved: "legend as legend" to `text.md`,
  "rather than guess" to `evidence.md`. "May get" is decided. Stay: scope, told in text, in doubt, Caiazzo, Teano.
- **Genpei (10).** Deleted: page count, phases list, 2 calendar rules (in `names.yaml`), army sizes, "said as
  doubt". "Fixed dates" loses its open words, as built. Stay: told in the text, one war, dates, famous scenes.

**Digests.** Cleaning changes the digest of Genpei and Expedition, whose reviews are done. So: clean first, then
`python -m story.rules --adopt <story>` once, which names the folder with the digest of that day and writes
`rules: agreed:`. No review runs again: only copies go, and words `text.md` overrode (`audit_story.md:16`).

## Alternatives, and why not
- **Review at `outline` too.** Twice the cost for half a file; the script covers that moment.
- **The fact-checker, or a new role.** The fact-checker is one per section; the editor reads the whole.
- **Rules as YAML data.** 32 of 53 are judgements in prose; the fields a script reads exist (`names.yaml`).

## Tests (in `tests/`, each run alone; never the whole of `tests/validators/`)
- `rules_check` on fixtures: each report line; a clean file prints nothing; open words fail only with `--final`.
- Step 0, before the code is kept: on the four files as they are it reports the six contradictions and the
  copies above, and nothing on a rule that stays. Tune 0.6 and 80 words on that.
- `RulesAgreed` passes on the agreed digest, and rejects after a change. `agree-rules` is blocked until
  `ReviewRules` passed. `test_launcher.py`: no new `build` session where `rules_check --final` fails.

## Risks
- **A research fact found late** (Fujito). No check of the ruleset finds a wrong claim; it still costs a restart.
- **A wrong rule lives through `pre-plan` and `plan`** until the review: the script catches only known words.
- **False repeats**: a story's list that quotes a general rule's words. Step 0 measures it.

## Done when
- The four files pass `rules_check --final`; Genpei and Expedition start with every task `COMPLETED_PREVIOUSLY`.
- Over the next two builds: 0 changes of `rules.md` after the build starts; 0 reviewer fixes that cite a late rule.
