# Spec: the section reviewers read only the changed pages

Status: proposed, 3 Dec 2026. History, plus one public method in Winslow. Replaces phase 2 of `keep-or-undo-spec.md`.
Phase 1 of that spec (the tool computes the types of a change) is live; this builds on it.

## Problem

Review rounds are 42% of Genpei's agent spend (144 rounds, 126 USD of 302) and 15% of Expedition's (73 rounds,
51 USD of 335). Measured with `rework.py` (now in a scratch folder; step 0 makes it `story/tools/rework.py`):

| Rounds of the five text reviewers | Genpei | Expedition |
|---|---|---|
| Woken only by other reviewers' fixes ("fix-only rounds") | 53, 38 USD | 16, 8 USD |
| Re-rounds (any round after a reviewer's first) that found nothing | 93, 61 USD | 35, 21 USD |

The 69 fix-only rounds raised 0 failures: 55 found nothing and 14 fixed again. 31 of them are inferred from `fixed`
before typed changes existed, so this is a strong hint, not proof. 48 of Genpei's 53 belong to the fact checker
(`check-texts`) and the section reviewer (`review-texts`): a fix makes the other re-read its whole section, though one
page changed. 17 of those were woken by the story auditor's own fixes.

**Size.** A fix-only round costs 0.79 USD (fact checker) and 0.52 USD (section reviewer). The cheapest sessions of
these roles cost 0.31-0.36 USD, the price of starting an agent and reading its rules. Reading only the changed pages
can save at most the difference. Step 1 leaves the 17 rounds woken by the story auditor as full reviews, so about 31
of Genpei's rounds qualify: **about 10 USD per Genpei-sized build, some 3% of its spend.** Step 1 is about a day of
agent work (some 20-40 USD), so it pays back within two to four builds.

## Alternatives, and why not yet

- **Skip fix-only rounds: the pass carries over a reviewer's fix.** It would save the whole 38 USD, and 0 failures in
  69 argues for it. But 31 of the 69 are inferred, and a fix by the story auditor has no review after it. Not on this
  evidence. Step 1 records it: if, over the next two builds, at least 50 changed-pages rounds raise no failure that a
  fix caused, a later spec may carry the pass for those.
- **A cheaper model for fix-only rounds.** A role's model is set in its role file (`.claude/agents/<role>.md`), one per
  role, not per round, and these two roles guard facts. Not without a per-round model in the launcher.
- **Settle (wake a reviewer once, after the others).** Dropped: in pipeline order the fact checker comes first and the
  section reviewer already waits for it (`ReviewTexts.can_check`); the fixes that wake both come from later reviewers.
  A settle rule would never fire.

## Step 0: keep the measure

`story/tools/rework.py`, with a test, reports per build: the table above, USD per fix-only round, fix-only rounds per
page (so builds of different size compare), and failures raised in fix-only rounds. It reads the changed-pages case
through the same function as step 1, `changed_pages`.

## Step 1: changed pages only, for the two section reviewers

The editor, the reader and the story auditor keep full reviews: their job is how sections fit together, and a changed
page can repeat or contradict another section.

### When: one pure function

```python
def changed_pages(file, edges, fingerprint, reviewer) -> list[Path] | None
```

`file` is the reviewer's last round file for the producer, `edges` the producer's edges, `fingerprint` the
producer's fingerprint as `review_context` reads it. `None` means a full review. It returns the changed pages only when
the walk from `file.fingerprint` to `fingerprint` over `edges`, as Winslow's `carried_from` walks it, reaches the end,
and every edge on it is:

- by another reviewer, or the reviewer's own accepted edge (it starts the walk, as in Winslow);
- not by the story auditor or the reader, which no later review checks;

and at least one edge on the walk wakes the reviewer (`wakes` in `winslow/review/state.py`). A walk of edges that
wake nobody (the reviewer's own edge alone, or another's `wording` edge for `check-texts`) gives `None`: Winslow's
pass carries there, so there is nothing to read.

Every other input gives `None`: no file; a last file with failures; a refused own edge; a gap, a fork, a revert or two
authors from one fingerprint (Winslow refuses the last two itself); a snapshot missing; an empty list (the walk
changed no page text, only a part or another file, so the reviewer reads in full). The pages are those whose text
differs between the snapshots of `file.fingerprint` and `fingerprint`. Whenever `changed_pages` gives a list, Winslow's
`ReviewState` for the pair is REVIEW; a test asserts it for every row.

### One read

`review_context` reads `get_fingerprints()` once already. `changed_pages` takes that value and one call to
`producer.edges()`, so the list and the fingerprint the round must name cannot disagree. If a page changes on disk
while the agent reads, the fingerprint it writes no longer matches, and Winslow asks again, as today.

### What it gets

Under the producer's entry in `files`:

```yaml
files:
  "050":
    file: write-texts-df76e19e.yaml
    fingerprint: "F3"
    changed_pages: [pages/050-ichi-no-tani/022-the-cliff/text/en.md]
```

Paths only: the context travels with every signal, through the session and the terminal UI, so no text goes in it.

### What it does

One paragraph in `agents/reviews.md`, said once: when your entry lists `changed_pages`, read only those pages, whole,
against your rules and the sources; pass, fail or fix as in any round. The round file is the usual one.

### Winslow: `Producer.edges()`

A public, read-only method beside `review_states()`, returning the producer's edges, each with its `accepted` flag,
through its own cached `accepts`. `changed_pages` uses only the accepted ones. The public
`producer_edges(folders, key, accepts, content_types)` needs every caller to gather the folders,
the callback and the types, and has no cache. Documented in `docs/review-cycle.md`'s method table, with a test.

## Tests

- `changed_pages`, one table of rows built from real round files and snapshots on tmp paths: one edge by another
  reviewer; two edges by two reviewers; the reviewer's own accepted edge then another's; an edge by the story auditor;
  no file; a last file with failures; a refused own edge; an untyped change; a fork; a revert; a missing snapshot;
  the reviewer's own edge alone and a `wording` edge for `check-texts` (both `None`: the pass carries); a walk that
  changes no page text (`None`: full review).
  Each row gives a list or `None`, and every list row asserts `ReviewState` REVIEW.
- `review_context` lists the pages for a changed-pages case and nothing for a full one, from one read.
- `Producer.edges()` (Winslow) returns what `producer_edges` returns for the same producer.

## Rollout and measure

Build in a clone; merge between builds, never into a live run. After the next two builds, `rework.py` decides. Step 1
stays if both hold:

- USD per round of the two section reviewers falls by at least a quarter, compared over changed-pages rounds against
  the fix-only rounds that would have qualified before (the full reviews woken by the story auditor are left out, so
  they do not dilute it);
- the story audit finds no fault in or beside a changed part of a page whose last review was a changed-pages round.

Otherwise revert it; it is additive. The test is per round, not total USD, so small builds judge it as fairly as
large ones.

## Done when

- Step 0: `story/tools/rework.py` with a test, and its report on the two current builds added to this spec.
- Step 1: `changed_pages`, the context entry, the `agents/reviews.md` paragraph and `Producer.edges()`, with the
  tests above passing.
