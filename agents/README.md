# The notes for agents

The notes are split by job. Read the file of each job you were given.

| Job | Read |
|---|---|
| Plan a collection of stories, to a brief for each | the command `/plan-collection` |
| Plan and build a story, from its brief to the finished pages | `agents/overseer.md` |
| Build a story in a cloud session, unattended: the overseer alone | `agents/overseer.md`, then `agents/cloud.md` |
| Size a story: its pages and their count | `agents/outline.md` |
| Gather, plan from or check the sources | `agents/evidence.md` |
| Work on the tasks of a Winslow workflow | `agents/winslow.md` |
| Take a story over from another machine, or hand it on | "Packs" in `agents/overseer.md` |
| Make work that a reviewer reads, and answer its review | `agents/making.md` |
| Review another agent's work in Winslow | `agents/reviews.md` |
| Rule on a failure that a producer declined: the overseer | `agents/declined.md` |
| Check a fix you made of the build's or the glossary's work | `agents/build-fixes.md` |
| Meet an image placeholder in a page, a text or a card | `agents/placeholders.md` |
| Start an agent by hand, or work as one: its dispatch and its report | `agents/by-hand.md` |
| Build or change pages: maps, battles and zones | `agents/pages.md` |
| Write or edit a page's English text | `agents/text.md` |
| Find, add or change images | `agents/images.md` |
| Translate a story for the first time, as its overseer | "Translations" in `agents/overseer.md` |
| Update a story's translations by hand | `node_modules/@openbooknetwork/kitap/agents/translating.md` |
| Make or change the glossary of a finished story | `agents/glossary.md` |
| Make or change the entries about a story's people | `agents/people.md` |
| Translate a story's glossary | `agents/glossary.md`, then `agents/glossary-translation.md` |

The roles of `.claude/agents/`. Each role's file names its task files in `workflows/`:

| Agent | Work |
|---|---|
| `surveyor` | lists what happened in one part of a collection's subject, with the proof of each day |
| `collection-planner` | divides the events among the stories, and answers the writers' corrections |
| `collection-historian` | reviews the proofs of each part, the events of all parts together, then the stories |
| `brief-writer`, `brief-reviewer` | the brief of one story of a collection |
| `collection-reader` | reads every brief of a collection as one work |
| `research-coordinator` | finds a story's sources, has them fetched, and writes what covers each chapter |
| `source-reviewer` | says for each listed article whether it is about what its line's note says |
| `researcher` | researches one chapter and writes its claims |
| `research-reviewer` | checks a researcher's claims against their quotes |
| `names` | decides the form of each person's and place's name |
| `map-architect` | designs a story's map: its extent, families and shared zones |
| `zone-planner` | draws a rough shape of each zone of the design, which the plan's check holds each page against |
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
| `translator`, `translation-reviewer` | a story's translations: all of one, or its strings where a model drafted the pages |
| `glossary-picker` | picks the words of a finished story that get a glossary entry, and the page that binds each |
| `glossary-writer`, `glossary-reviewer` | the entries and the words bound to them |
| `glossary-image-finder` | the entries' images |
| `people-picker` | picks the five people at most a finished story rests on, and the page that binds each name |
| `people-namer`, `people-name-reviewer` | what each person is called: the entry's title, its id, the identifier |
| `people-writer` | the people's entries and the names bound to them |
| `people-image-finder` | the people's images |
| `people-reviewer` | reviews the picker's list, and at the end the entries, the bindings and the images |
| `glossary-name-finder` | looks up each entry's term in sources of one language and keeps `i18n/terms/<lang>.yaml` |
| `glossary-translator`, `glossary-translation-reviewer` | a glossary's translations, in the workflow `translation`: all of one, or its titles and bindings where a model drafted the entries |
