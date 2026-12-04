# Spec: the launcher tells an agent what it was started for, and records what it cost

Status: design accepted with changes, 3 Dec 2026, not built. History only: `launcher.py`, `agents/winslow.md`, and
`story/tools/rework.py` (`rework.py` below; today in the checkout `history-computed-types`). Never into a live run.

## Problem

**A. An agent starts blind.** Each round the launcher holds every asking task's key, signal message and signal
context (`launcher.py:127-132`), and uses them only to see whether an agent asks the same twice (`launcher.py:136`).
`start()` sends the story, the session, the agent name and one task's parameters (`launcher.py:74-75`, `:141`). So
the agent asks Winslow for what the launcher just read (`agents/winslow.md:9-12`, `:46-47`).
- The cheapest session that writes a round costs 0.23-0.36 USD. These calls are part of that floor.
- 13 later fact-checker sessions checked a whole section again (`free.json` T2; `facts.md` says 11), 2.3-3.1 USD
  each; the median later round costs 0.55-0.62. Each worked while Winslow's check still ran, and learned only
  afterwards that it had a last round: `review` in the context (`story/reviews.py:48`), which the launcher held.
- **Those accidents found things:** 7 of the 13 did, 11 finds, 4 of them old faults. A removes these re-checks and
  their finds. Whether a later round re-checks a section in full on purpose is the owner's ruling, and is open.

**B. The cost of a round is a guess.** `ended()` prints a session's cost and keeps nothing (`launcher.py:109-115`).
`rework.py` joins by time in `costs_of`: a round belongs to the first result file of its agent that ended after it,
within the hour, and is priced only where that file holds no other round; the rest are "shared" or "none", counted
and not priced (`rework.py:144-156`). Measured: 73 of 653 sessions have no result file. One cause is the file's
number, `sum(self.tried.values())` (`launcher.py:83`). A count falls back to 1 when an agent's asks change (`:137`),
and a new launcher starts from an empty counter (`:58`). So a number comes again, and `"w"` drops a result (`:84`).

## Design

### A. The dispatch carries the asks
`round()` passes `start()` the agent's asks and the keys of all its tasks, the roster entries whose `agent_name` is
the name (`launcher.py:119-120`). The dispatch keeps its two paragraphs (`launcher.py:75-77`), then adds:

```
Your task keys: ["check-texts-1f0c22aa", "check-plan-77d0b1c3", "check-images-0a9e4f51"]
What Winslow asked of you at 2026-12-03T14:02:11Z, one task a line:
{"key": "check-texts-1f0c22aa", "message": "...", "context": {"write": ".../review-7", "review": ".../review-6"}}
Start your first task from its line: do not ask Winslow for your tasks or check them first. A context with `review`
is a later round. The lines can be minutes old and serve that first task only: once you check a task, Winslow's
answer replaces them all. Where the folder under `write` exists already, check the task first. You MUST check all
your task keys after your work and before you report: that check decides what is done, never these lines.
```

- **Data, format, cap.** One line of JSON per ask: its key, and the outcome's `signal_message` and `signal_context`
  unchanged, as `batch` gives them (`agents/winslow.md:25-26`). The whole block is at most 60 000 bytes of UTF-8:
  Linux allows about 128 KB for one argument, and seven long asks pass that. Over the cap, the longest context
  becomes `"too long: check this task"`, then the next longest, until the block fits. Keys and messages stay.
- **Where.** In the prompt alone. `agents/winslow.md` changes in two places: "Your tasks" says the dispatch gives
  the keys and the asks, and steps 1-2 of "The loop" (lines 46-47) start from them where the dispatch has them.
- **Stale context.** The lines can be minutes old: between the check and the start the launcher runs the failed
  tasks, a fetch for one (`launcher.py:121-124`, `:141`). Where a producer changed since, the round carries an old
  fingerprint and the closing check asks again: one cheap round, never a wrong pass (`agents/winslow.md:55-56`).
- **`running_elsewhere`** matches `agent name: x` anywhere in a command line today (`launcher.py:101`), and a
  context can hold that text. It will match only up to the line's first blank line: the dispatch's first paragraph.

### B. One line per finished agent
`ended()` appends to `.winslow/local/agents/costs.jsonl` for every agent whose process ended, also where its
result cannot be read. It opens the file with `"a"` and writes the whole line, with its line break, in one `write`:

```
{"time": "2026-12-03T14:24:40Z", "story": "genpei-war", "session": "<winslow session>", "agent": "fact-checker-040",
"tasks": ["check-texts-1f0c22aa"], "rounds": ["build-genpei-war-ff5b6496/check-texts-1f0c22aa/review-7"], "usd": 0.58,
"seconds": 1349, "session_id": "<claude's id>", "exit": 0, "log": "genpei-war-fact-checker-040-20261203T140211Z.json"}
```

- `tasks`: the asks' keys. `time`: the end, UTC. `seconds`: by the launcher's clock (`launcher.py:111-112`). `usd`:
  the result's `total_cost_usd`, or `null` where the result is no JSON: unknown, never 0 (`launcher.py:112` says 0).
- `rounds`: the round folders new since the start. The launcher lists the folders `review-<n>` of every task key of
  the name, asking or not, under `.winslow/local/reviews/*/<key>/`, at the start and at the end. So a task that
  opens in the session counts (`check-images` after `check-texts`), and a file touched in an old round does not (a
  retype, an `actioned`). The build confirms a folder's name is the roster's key (Winslow, `review/mixins.py:79`).

**Result files get a name used once:** `<story>-<name>-<start, as 20261203T140211Z>.json`. Where that file exists
the stamp gains a letter, `...Zb`: nothing stops, nothing is overwritten, and `rework.py:139` still finds the name.

**`rework.py`** reads `costs.jsonl` of its `--agents` folder first, and keeps its three kinds (`rework.py:154`):
- A round that a line names alone is "alone", with the line's `usd`. With `usd: null` it is "none": no price.
- A line that names several rounds makes them "shared", as today: one cost that no file splits. That is still a
  guess, only a known one. The report gives the count and the USD of such sessions.
- A round no line names is joined by time, as today. The report gives the spend of the lines with no round on a
  line of its own, and counts the lines with `usd: null`.

## What does not change

- Winslow, the workflows, the task and role files, `story/reviews.py` and `agents/reviews.md`. Who is started,
  when, and the limit of two tries (`launcher.py:133-141`).
- The result files' folder and content. `agents/overseer.md:190` and `agents/cloud.md:38` read `*.json` as now;
  `cloud.md:38` gains `costs.jsonl` in its copy. The two finished builds have no costs file and are joined by time.

## Tests

`tests/test_launcher.py` tests only the role files and `command()`; `tests/tools/test_rework.py` is beside `rework.py`.
New cases, with a fake `call` and a patched `subprocess.Popen`, on `tmp_path`:

- **Dispatch.** Two asks for one name: one JSON line each, which `json.loads` reads back to the outcome's message
  and context; the keys line also lists a third, completed task of that name; the first paragraph is today's text.
- **Cap.** Seven asks of 20 000 characters: a block under 60 000 bytes, each line JSON, every key and message kept.
- **A name in a context.** `running_elsewhere("x-040")` is False for an agent whose context holds "agent name: x-040".
- **File names.** Two starts of one name in one second give two files, the second with a letter; the first is intact.
- **Costs line.** A result of 1.25 USD: one line with that `usd` and the task keys. No JSON: `usd` is `null`, not 0.
- **Rounds.** A new round folder under a key of the name that was not among the asks is in `rounds`. A file
  rewritten in a round folder that was there at the start (a retype) adds nothing.
- **Two lines appended.** Two agents end in one call of `ended()`: two whole lines, each read back by `json.loads`.
- **rework.** A line naming one round: "alone" with its `usd`. A line naming two: both "shared", no price. A line
  with `usd: null`: its round is "none", and the count of unknown costs is 1. No costs file: the report is unchanged.

## Risks

- **A loses finds.** Until the owner rules, a fault only a second full read finds reaches the story audit, or no one.
- **An agent that outlives its launcher** (`launcher.py:97-99`) gets no costs line. `rework.py` joins its rounds
  by time, as today, and reports how many result files no line names.
- **A stale line** wastes one round. **A long prompt** is long in `ps` too (`launcher.py:92`), to the cap. **The
  saving of A is unmeasured:** the floor will not fall to zero, as an agent still reads its rules.

## Done when

- `start()` sends the block, `agents/winslow.md` agrees with it in both places, no result file is overwritten,
  `ended()` writes a line for every ended agent, `rework.py` prices from the lines, and the tests above pass.
- After the next build, against the two before it: the start-up floor, the full re-checks of later rounds (expected
  0), the finds of later rounds and of the story audit beside their cost, and no round "none" for want of a line.
