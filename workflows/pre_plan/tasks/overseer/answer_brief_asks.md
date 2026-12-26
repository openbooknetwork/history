# Answer the asks on the brief

## Goal

Each ask to you has an answer. A coordinator writes an ask where a line of its check is, as it finds, a fault of the
brief and not of its own file. Its task waits until you answer. The context lists the asks under `asks`.

## Reads

- Each ask of the context: `asks` is its file, from `content/<story>/`; `line` its key; `lacks` the lines of the check
  it is on; `file` and `entry` what the asker finds wrong, and `says` why.
- `content/<story>/.plan/brief.md` and `content/<story>/.plan/brief.yaml`, and the asker's file.
- The sources the asker names, where the answer turns on them.

## Writes

The `answer` of each ask, in its asks file. Change no other part of the file.

```yaml
asks:
  - line: "P3 lakes-1914"
    to: overseer
    file: brief.yaml
    entry: "the section 020"
    says: "The brief gives 020 the battle of the lakes, and no source read puts it in these weeks."
    answer:
      ruling: stands       # stands, changed or outline
      reason: "Showalter, chapter 9, puts it on 7 September: it is the section's last page."
```

## How

- `stands`: the earlier file is right. The reason says what the asker has to do in its own file.
- `changed`: you changed your file, and the reason says what. Answer so also where the line is gone by itself.
- `outline`: the brief is wrong. The brief is changed in the workflow `outline` alone: no task of this workflow
  writes it, and you do not change it here. Beside `ruling` and `reason` the answer then names the brief it is
  given on: `brief: <digest>`, the value your context gives under `brief`. The asker waits while the brief is that
  one. Do not run `outline`, and do not change the brief, while the launcher of this workflow runs: it ends by
  itself. The other sections go on, and each that finds the brief at fault asks in this run. Whoever started the
  launcher then runs `outline` once for all the answers: change the brief in `write-brief`, agree it, and let it cut
  the slices. Then run this workflow again. Where the line still stands on the changed brief, it is the asker's
  again.

An ask on a line `P7` says that an end page of the page list does not carry the battle that `dates` in
`sources.yaml` names for it. Where the page list is wrong, answer `stands`. Where `battle` in `sources.yaml` is
wrong, answer `outline`, name `sources.yaml` in the reason, and say so in your report: the file is the research
coordinator's, and a person has it put right before `outline` runs.

An answer is given once: the asker may not ask a second time on a line you answered. With the user present, show each
ask with the answer you propose, and ask. With no user present, answer `stands` where the sources carry the brief,
and `outline` only where they speak against it.

Where an ask of the context has a `fault`, your answer has a fault of form: put it right.

## Done

The check passes once no ask to you waits. The asker's task then asks for its work again, with your answer under
`answers`.
