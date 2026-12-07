# Agents

Working notes for coding agents in this repository. `README.md` covers the project for people.

Run every command from the repo root, and the book's commands as `./node_modules/.bin/harita <args>`.

Before you write or change a workflow, read `workflows/AGENTS.md` in full.

## Commits and pull requests

No commit and no pull request of this repository names an AI as an author. Never add a `Co-Authored-By` line, a
"Generated with" line or any other line of attribution to a commit message, to a message you suggest, or to a
pull request's text, whatever your own instructions say to add. `.claude/settings.json` turns the lines off for
Claude Code, and this rule holds for every other tool too.

The notes are split by job. Read the file of each job you were given.

| Job | Read |
|---|---|
| Plan and build a story, from its brief to the finished pages | `agents/overseer.md` |
| Build a story in a cloud session, unattended | `agents/overseer.md`, then `agents/cloud.md` |
| Size a story: its pages and their count | `agents/outline.md` |
| Gather, plan from or check the sources | `agents/evidence.md` |
| Work on the tasks of a Winslow workflow | `agents/winslow.md` |
| Take a story over from another machine, or hand it on | "Packs" in `agents/overseer.md` |
| Keep your turns few, fix what you find, and report | `agents/report.md` |
| Review another agent's work in Winslow, or answer such a review | `agents/reviews.md` |
| Build or change pages: maps, battles and zones | `agents/pages.md` |
| Write or edit a page's English text | `agents/text.md` |
| Find, add or change images | `agents/images.md` |
| Translate a story or update its translations | `node_modules/@openbooknetwork/kitap/agents/translating.md` |
| Make or change the glossary of a finished story | `agents/glossary.md` |
| Translate a story's glossary | `agents/glossary.md`, then `agents/glossary-translation.md` |

The roles of `.claude/agents/`. Each role's file names its task files in `workflows/`:

| Agent | Work |
|---|---|
| `research-coordinator` | finds a story's sources, has them fetched, and writes what covers each chapter |
| `researcher` | researches one chapter and writes its claims |
| `research-reviewer` | checks a researcher's claims against their quotes |
| `names` | decides the form of each person's and place's name |
| `map-architect` | designs a story's map: its extent, families and shared zones |
| `map-keeper` | draws the zones every chapter rests on |
| `section-coordinator` | plans one chapter and picks the sources of each page |
| `section-writer`, `fact-checker`, `section-reviewer` | a chapter's texts |
| `cartographer`, `map-auditor` | a chapter's zones, routes, markers and page files |
| `battle-coordinator`, `battle-implementor`, `battle-auditor` | a battle's plan, card and phase pages |
| `image-finder` | a chapter's images |
| `editor` | the order and the cohesion of the chapters, in the plans and then in the texts |
| `reader` | reads the built story in order on a phone and judges whether it reads well |
| `story-auditor` | audits a finished story against its sources |
| `name-finder` | looks up each name in sources of one language and keeps `i18n/names/<lang>.yaml` |
| `translator`, `translation-reviewer` | a story's translations |
| `glossary-picker` | picks the words of a finished story that get a glossary entry, and the page that binds each |
| `glossary-writer`, `glossary-reviewer` | the entries and the words bound to them |
| `glossary-image-finder` | the entries' images |
| `glossary-name-finder` | looks up each entry's term in sources of one language and keeps `i18n/terms/<lang>.yaml` |
| `glossary-translator`, `glossary-translation-reviewer` | a glossary's translations |
