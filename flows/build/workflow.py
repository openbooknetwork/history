"""One section of a story built from its plans to its pages, as a Winslow workflow.

`flows/section.sh <story> <section>` runs it until nothing is left to do. To run it once, from the folder
`flows`, for a story that is on the log (agents/log.md):

    uv run winslow run --mode headless --workflow old-build --story joan-of-arc --section 020

`tasks.py` holds the tasks, and `cache.py` the section's plan, which says how many of them there are.

One task is one job of one role, done by a session of its own, `claude -p --agent <role>`: no agent starts
another. A task declares three things, and they are all there is to know of the order:

- its name is the role and the job: the class `MapAuditorAudit` is the task `map-auditor-audit`, which starts
  the agent `map-auditor` with the task `audit`,
- `groups` is its step: `--filter '!g maps'` runs the maps alone,
- `dependencies` are the tasks its work is made from, or that it checks.

No task has a `check()` of its own, and no task asks another anything. What says a task is done is a rule of
`constraints.py`, each one fact read from the story's log, so a second run of the workflow does only what is
left. A first job is done once the log holds its end. A `fix` is done once its role has no open asks. A
`recheck` is done once nobody has changed a file its role has the last word on since it last looked.
"""

from winslow import ConfigOption, Workflow


class Build(Workflow):
    # The old pipeline's port: the build of `workflows/build` takes the name `build`.
    name = "old-build"
    story = ConfigOption(identifier=True, help_text="The story's folder name.")
    section = ConfigOption(identifier=True, help_text="The section's three digits.")
    scratchpad = ConfigOption(default=".cache/scratch", help_text="Where each agent keeps its own files.")
