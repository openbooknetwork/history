# Answer the asks on the held places

## Goal

Each ask to you has an answer. Once the maps are drawn, a check holds each marker to the land of its `holder`, the
family the plan says holds the place. The map keeper writes an ask where it finds its zones right and the marker's point
or the plan's `holder` wrong. Its task waits until you answer. The context lists the asks under `asks`.

## Reads

- Each ask of the context: `asks` is its file, from `content/<story>/`; `line` its key, with the marker, the page and
  the holder; `lacks` the line of the check; `file` and `entry` what the keeper finds wrong, and `says` why.
- The marker in the section's `map.yaml`, under the page: its `what` and its `holder`.
- The section's claims, `content/<story>/.plan/research/<number>.yaml`, and the `land` of the page's zones in
  `content/<story>/.plan/map-design.yaml`.
- The marker's point: `markers.yaml` in the page's folder, else `content/<story>/shared/markers.yaml`, and the article
  that gives its coordinates.

## Writes

- The `answer` of each ask, in its asks file. Change no other part of the file.

  ```yaml
  answer:
    ruling: plan         # stands, changed or plan
    reason: "The claim 020.14 gives the town to the other side from the day before."
  ```
- For a wrong point, the marker's `lnglat`, where it is written: the page generator `.plans/pages<number>.mjs` and the
  file it writes, where the page's files name one, else `markers.yaml`.

## How

- The point is wrong: correct it by the article, and answer `changed`. The map auditor of the section reads the change.
- The `holder` is wrong: answer `plan`, with the right word and its source in the reason. Change no plan while the
  launcher runs: the keeper's task stays `BLOCKED`, and nobody is asked again. Once the launcher has ended, whoever
  started it changes the word in `map.yaml`, runs `plan`, whose fact checker reads the change, and then `build`. The
  line is then gone, and a line on the new word is the keeper's. Where the plan keeps the word, put `stands` in
  the place of `plan`.
- Neither is wrong: answer `stands`, with the source. The line is the keeper's again, and the zone is redrawn.

An answer is given once: the keeper may not ask a second time on a line you answered. With the user present, show each
ask with the answer you propose, and ask. Write each answer and its reason to `decisions.md` too. Where an ask of the
context has a `fault`, your answer has a fault of form: put it right.

## Done

The check passes once no ask to you waits.
