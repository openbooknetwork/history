# Run notes: ww1-verdun-and-the-somme, from scratch on 10 Dec 2026

- plan: a battle plan's `commander` field held unit names; `name-battle-people` counts their words as unnamed people, the names agent may not write the plan, and the battle coordinator's task was completed. The launcher gave up after two sessions. Repair by hand: the overseer rewrote four texts. Missing check: the battle plan's own check does not refuse a `commander` that names a unit, and no task sends this fault back to the battle coordinator.
- build: the plans of 010 and 020 gave one placeholder name, `crown-prince-wilhelm-1916`. The image finders of the two sections ran in turn three times each, and with `--alone image-finder` the launcher never reached 040, 060 and 070; it then went on asking the server for 46 minutes with no agent at work and did not end. Repair by hand: the overseer renamed 020's. Missing check, the second story in a row: the plan check must refuse a placeholder name that two sections give. And the launcher must end when every asking agent is stuck.
- build: a reviewer's wording used a name the names file lacks ("Third", for the British Third Army). The writer may not write names.yaml, set `actioned` and left the text, and the task blocked for a person. Repair by hand: the overseer added the name and the wording. Missing: a way for a build task to ask the names agent for a name.
- build: `audit-battle` (020) reached the limit of five rounds: rounds 2 to 4 on the fort not showing, round 5 on a new marker set 1.6 km off. The implementor then moved it to 1.4 km off. Repair by hand: the overseer set it on the fort. Nothing in the notes says how a person lifts a limit.

## Left open in the story

- 070: `new-men-in-command` tells mid- and late December (Nivelle named on 12 or 13 December, Joffre a marshal on 26 December) and `verdun-15-december` then goes back to 15 December. The reader and the story auditor both name it as a fault of the page list; the auditor proposes to swap the two pages.
- 050: the card `somme-september-1916` runs 3–27 September and its lead page tells the fighting of 3–12 September, against "the lead page stops where the fighting starts". The auditor proposes to date the card 15–27 September. The lead-page check of the branch `lead-page-check` would have caught it at plan time; this branch does not hold it.
- 070 `map.yaml`: `the-two-battlefields` leaves out `belgium-free-1915`, so free Belgium is bare on one page.
- names.yaml has no row for "Pals", so the text writes "pals battalions" where rules.md writes "a Pals battalion".
- The image `souilly-town-hall` shows on two pages, `petain-takes-command` and `the-sacred-way`: it is the image of the marker `souilly`, which stands on both.
- Three sources the brief's list leaves out as refused at the fetch were not read, by the user's ruling: Prost and Krumeich on Chemins de mémoire, and two pages of the Imperial War Museums.
- The story is not uploaded: the strict build passes only with `--no-store`. `name-forms` and `translation` were not run.
