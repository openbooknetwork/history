# Port the workflows to Winslow 0.10: reviews by fingerprint

Winslow 0.10 binds a review to a fingerprint of the work, and its `Producer` and `Reviewer` mixins set the statuses of
review tasks themselves. history runs Winslow 0.8.2 in its lock and the 0.9 review API in its code. This plan moves
every workflow to 0.10, and closes two notes of `story/validators/known-bugs.md` on the way: a reviewer's own fixes
not seen by the other reviewers, and images-place writing into the files of producers. Winslow itself does not
change.

## 1. The context of a task stays in history

The mixins signal with a fixed context: `failures` for a producer, `tasks` for a reviewer. They signal before the
task's own `check`, through the task's `require_action`, `fail` and `block` (and `block_if`, which calls `block`).
Winslow keeps an override of those methods legal (`task.py:589`).

`StoryTask` gets `agent_context()`, `{}` by default, and overrides `block`, `fail` and `require_action` to send
`{**self.agent_context(), **context}`: the signal's own keys win. Each task's `agent_context()` returns what its
`check` gives today in every signal (`instructions` and its files), and its checks stop repeating it. A reviewer's
adds `review_context(self)`, a producer's `reviews`. An `agent_context()` that raises is caught and reported in the
context as `context_error`, so a broken file never hides the status. The instructions keep reading their keys from
the context.

## 2. One fingerprint per producer

Each record class of `story/` gets `fingerprint()`. `story/reviews.py` gets `digest(parts, paths)`: a SHA-256 of
the canonical JSON of the parsed parts, then `winslow.fingerprint(*paths)`. Parts are used where producers share a
file. Records such as `built-from.yaml`, `zones.checked` and `<battle>.checked` stay out.

| Producer | Workflow | Its work |
|---|---|---|
| WritePageList | pre-plan | the `PARTS` of the pages of `pages.yaml` that are not phase pages, as `PageLists.digest` reads them |
| WriteClaims | plan | `.plan/research/<n>.yaml` |
| WritePlan | plan | the plan's files that `fullplan.py` names, without `pages.yaml`; the `rests_on` of each page in `pages.yaml`; the cards of the section's battles that have only a card |
| WriteBattlePlan | plan | `battles/<battle>.yaml`, the pages of `pages.yaml` with `phase_of` the battle, its card |
| DrawZones | build | `shared/zones/`, `shared/zones.yaml`, `.plans/zones.mjs`, `.plan/ground.yaml` |
| DrawMaps | build | `group.yaml` and the page folders that are not phase pages, without `text/`; `.plans/pages<n>.mjs`; the entries of `shared/markers.yaml` and the files of `shared/routes/` that its pages name |
| WriteTexts | build | `text/en.md` of the pages that are not phase pages, and the cards of battles with only a card where the writer writes them |
| BuildBattle | build | `.plans/<battle>.mjs`, the phase page folders with only `text/en.md` of `text/`, `shared/battles/<battle>/battle.yaml` |
| FindImages | build | `.plan/images/<n>.yaml` and each image folder `shared/images/<id>/` it names |

Translations (`text/<lang>.md` beyond `en`) stay out of every set. The exact sets are read from the record classes
when they are written; a test checks that no two producers of one workflow share a file or a part.

## 3. place-images writes the image index

`images_place` writes each image id into the texts, markers, battle cards and generators. Under 0.10 that changes
the fingerprint of every WriteTexts, DrawMaps and BuildBattle at the end of the build. kitap 0.9.4 resolves a name
through `content/<story>/shared/images.yaml` instead.

- PlaceImages's run merges the finder's `.plan/images/<n>.yaml` files into the index, with every key quoted.
- "Placed" becomes "every standing name has an entry in the index", for EditStory's gate (`standing()`),
  PlaceImages's check and `generated_check`'s placeholder half.
- The page generators `.plans/pages<n>.mjs` are DrawMaps's work, and DrawMaps's check runs them once per change
  with a record, as BuildBattle does with its generator. `generated_check` then keeps no run of its own.
- The Python port of `images_place` stays for the stories of the old pipeline.

## 4. The review tasks

- `story/reviews.py` keeps:
  - `digest(parts, paths)`, from section 2;
  - `review_context(reviewer)`: `write` (the next round's folder), `fingerprints` (`get_fingerprints()`, read when
    the signal is made, which is when the review starts), `review` (the last round's folder, where there is one);
  - `reviewer_passed(reviewer)`: for each producer in `reviewed_tasks`, the last file holds the producer's
    fingerprint now and no failures;
  - `round_passed(task, reviewer, parameters, fingerprints)`: the same, read by the reviewer's name and parameters,
    for `ClaimsReviewed`, which does not depend on the reviewer;
  - `depended(task, kind)`.
  - `block_at_limit`, `ask_for_failures`, `block_while_pending` and `ask_for_review` go: the mixins set those
    statuses.
- AgreePageLists and WritePlan, which depend on their reviewer, use `reviewer_passed(depended(...))`.
- Each `check` keeps only the task's own conditions (`lacks`, the editor's `first_named`, the page lists'
  `across`). A reviewer's `can_check` keeps only gates on reviewers and plain tasks: ReviewTexts on the fact check,
  EditStory on the sections' reviewers and the index, DrawMaps on the zones' audit. A reviewer now waits for its
  producers to be complete, so the gates that repeat a producer's check go: TextsWritten, ReviewClaims's lacks,
  AuditBattle's rerun record, and the same in AuditZones, AuditMaps, CheckImages and CheckPlan.
- EditStory's `reviews()` override goes: the default reviews the same producers.
- ReviewPageLists counts its rounds with `review_folder.last_round`.
- `max_reviews` is 8 for ReviewClaims, CheckTexts, ReviewTexts and EditStory, which every fix of three reviewers
  counts against. In the Expedition run review-claims used 7 rounds. The others keep the default of 5.

## 5. The instructions

- Producers: a failure is answered by changing the work, and nothing is written to the review file. A producer
  that holds the work right as it stands sets `actioned: true` in the reviewer's file, from `reviews`, with a
  `reply` on the failure, and a person decides.
- Reviewers: the file holds `fingerprint`, the value `fingerprints` gives for its producer, in place of `seen`. The
  round is written into `.review-<n>.tmp` in the reviewer's folder and moved to `review-<n>`, so Winslow never reads
  half a round. The paragraph on accepting a producer's `reply` goes. A round after a reviewer's own fixes checks
  those fixes and what changed since.
- `agents/winslow.md`: a context may hold `failures` and `tasks` beside the task's own keys, and a reviewer that is
  `BLOCKED` waiting for producers stops.
- The two notes in `known-bugs.md` close.

## 6. Migration and checks

- `pyproject.toml` and `uv.lock` move to Winslow 0.10.0.
- The Expedition's review folders are 0.9 files, which Winslow refuses. A one-off script reads each reviewer's
  `fingerprints` through the `review_files` read, which parses no file, writes them into the last round's files
  that have no failures, and `fingerprint: ""` into every other file. It lists the reviewers whose last round had
  failures.
- The checks: the unit tests, then `launcher.py --dry-run` on the Expedition for each workflow, which checks every
  task and starts no agent. Every review task should come out completed, except those the script listed.

## As built

- BuildBattle's fingerprint leaves out the battle's card: `build_battle.md` gives the card to the plan, and the
  implementor writes only its generator and phase pages.
- PlaceImages no longer runs `generated_check`. Its placeholder half would report every name the index resolves, and
  its run half is DrawMaps's, section by section.
- The maps' check runs the page generator in a copy of the story under `.winslow/local/` and compares the copy's
  output with the story's files, so it writes nothing in the story. Winslow checks the sections at once: run in place,
  one section's check took another's half-written file and put it back empty in the first dry run.
- The migration script is not kept in the repository: the Expedition was the only story with 0.9 review files.
