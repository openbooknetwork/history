# Notes on the run

- 2027-01-01: the one build before the first launcher run, which `/build-story` asks for, ends with status 1 and "Cannot convert undefined or null to object". `story.yaml` has no `families` or `extent` yet and the story has no pages, which is the likely cause: the warm-up build can do nothing before `plan` and `build`.
- 2027-01-01: the coordinators wrote the spans of dates two ways, since the en dash rule of `agents/text.md` does not say which form two days of one month take. The editor put them right. An example in the rule would end it.
