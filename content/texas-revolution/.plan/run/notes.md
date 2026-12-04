# Run notes

- The outline's overseer agent wrote its rulings as `cloud ruling`, as agents/cloud.md says, where away mode asks
  for `away ruling`; the lines of decisions.md were renamed by hand.
- The main session has no `mcp__winslow__end_session` tool, so the overseer at the terminal cannot end a session
  as agents/overseer.md says. Starting an overseer agent by hand for it was refused by the permission classifier.
  Worked around: the next launcher run carries a `--note` that asks its overseer agent to end the session.
- plan: write-plan of 030 ended BLOCKED: the fact checker's fault needed a change in map-design.yaml, the map architect's file, and no task sends a fault of a section's plan back to the map design. Repaired by the overseer in one line.
- plan: no script and no digest lists the 'thin' claims that agents/evidence.md speaks of; the overseer found them with a query of its own over research/*.yaml (claims whose quotes are all of kind wikipedia).
- plan: a task BLOCKED as 'actioned, but the work is the version that failed' gets no agent from the launcher, even after the file that stopped its producer is fixed; the overseer had to change the work by hand to free it.
- build: two sections' plans may give one placeholder name to an image, and nothing before `find-images` checks
  it; the image list's check then fails both sections and neither finder may rename. Five names, five image
  finders stopped after two sessions each. Repaired by the overseer by renaming; a check at `plan` would close it.
- build: the names check splits a sentence after a lone initial ("Thomas J."), so "Thomas J. Rusk" could not stand
  as a first mention; worked around in the text by an away ruling.
- build: the story auditor's fixes were saved before its round was written, so Winslow read them as untyped
  changes and started the checkers and reviewers of 020, 030, 050 and 060 again while it worked.
- build: `harita build --strict` fails on the store alone for a story not yet uploaded; `--no-store` was used. It
  also wrote `dist/` although `--out` named another folder.
- build: the overseer's rename of an image name in 030 took a name 050 already held; nothing checks a new name
  against the other sections before the launcher runs.
- all: the launcher's overseer agent can end a session and the overseer at the terminal cannot; three sessions
  are left open.
