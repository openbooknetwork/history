# Notes of the run

- Wikipedia's API refuses about every tenth request ("too many requests"): fetch one at a time, with a pause.
- The brief changed during the survey, at the user's word: the research coordinator learned of it only from a failed
  check of its map.
- Infopedia pages come back empty to the fetcher: the coordinator used the Web Archive's copies.
- `settle_brief.md` holds a day that only Wikipedia gives for ids that end in `-first` or `-last` alone; the month of
  Deng's visit was the same case under another id.
- `find_references.md` asks for the "same least number" of scholarly sources a section and names no number.
- No note says how a page title is capitalised: the five coordinators split two ways, and the editor passed both.
- The overseer's agent of `pre-plan` spent 13 minutes on a search that hit its time limit.
- The research found a month that changes the order of two pages, and no task of `plan` moved the page: every check
  passed with a page of September 1968 before one of April. The overseer moved it by hand and ran `pre-plan` again.
- The fact checker proposes that `plan_check` compare the `when` of each page with that of the page before it.
- The plan's form took a tally as text and refused a list, the engine takes a number or `[low, high]`, and the build
  wants the two equal: a range could never pass, and three sessions of the cartographer of 020 ended on it. Fixed in
  `story/forms/plan.py`, with a test and a line in `write_plan.md`. `main` has the same fault.
- A check of `build-battle` failed once on `election-1968-968d87/image.jpg`, which another agent's image work had not
  written yet or had taken away. The next check passed.
- The form of the tally stood in two places, `story/forms/plan.py` and `scripts/plan-schemas/map.schema.json`: the
  overseer's first fix changed one, and two sessions of the coordinator of 020 ended on the other.
- The server keeps the code of `story/` from its start: a fix of the pipeline needs the server started again, and no
  note says so.
- The section reviewer of 030 left an empty `.cache/` in `pages/030-war-and-self-rule/`, and the built page list
  showed it as a heading. Eight later sessions name the folder, none took it away, and no check finds it.
- Two checks of one server wrote `.stages.checked.<pid>.tmp` at once (`story/stages.py`), one failed on the missing file
  and `draw-maps` of 040 stayed `COMPLETED_WITH_ERROR`: the temporary name needs the thread too.
- The overseer wrote tally notes that name their source, against agents/text.md, "Notes". No check found it before the
  story's auditor, after the whole build.
