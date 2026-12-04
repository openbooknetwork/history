# Notes of the run

- `story.yaml` came without `countries` and `families`, and `harita build` refused it: added a first form of both.
- The first build of every cloud session cannot run before the story has a page: `harita build --story` ends with "no pages".
- To fix in the process (the user's ruling, 2026-12-04): `/build-story` should validate `story.yaml` before any workflow starts, and stop where a field the build asks for is missing, such as `countries` and `families`. In this run the fault showed only at the first build, and the overseer repaired the file by hand.
- The main session has no `mcp__winslow__end_session` tool, so the overseer of a cloud run cannot end a session: each is left open.
- Each agent's result file opens with a line of stderr ("Ignoring 5 permissions.allow entries ... this workspace has not been trusted"), so the file is no JSON as it stands and `costs.jsonl` holds `usd: null`. The cost is summed by skipping to the first `{`.
- plan: a fact checker's failure that only `map-design.yaml` can answer has no way back to the map architect. The coordinator of 080 could only reply with `actioned: true`, the task stood BLOCKED ("actioned, but the work is the version that failed"), and the overseer wrote the design's basis by hand. The task's file does not say what a coordinator does in that case.
- build: the first start of the build launcher, with `setsid nohup`, ended after its session line and started no agent; started again on the same session with plain `nohup`, it ran.
- build: the Winslow server, started as a background command of the session, was stopped at the two-hour limit while the map keeper worked. The launcher waited ("the server does not answer; trying again"); the server was started again detached with `nohup` and the session went on.
- build: correction to the line above on `setsid nohup`: that first launcher had not ended, it ran beside the second on the same session for about fifteen minutes with no agent of its own, and was stopped by hand.
