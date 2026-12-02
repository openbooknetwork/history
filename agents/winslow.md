# Working through Winslow

The work of a story is held by Winslow, a workflow engine. It holds the tasks, their order, and which of them
are done. You reach it through the tools `mcp__winslow__*`. You do the work of your own tasks, and Winslow says
when each is done.

## Your tasks

Your dispatch names the story, the Winslow session and your agent name, such as `section-writer-040`. Your tasks
are the ones that name you as their agent. `apply_filter` with the session and the query `!a <your agent name>`
gives their keys. The filter matches a name that contains yours, so keep the keys whose `agent_name` in `roster`
is exactly yours.

## The two calls

- **`check_tasks` looks.** Winslow reads the story's folder and says, for each task, whether its work is done.
  It changes nothing. Use it to see where things stand, and after you have changed a file: a check is how
  Winslow learns that something changed.
- **`run_tasks` lets Winslow work.** It is for work Winslow does itself, such as a fetch. Winslow makes the
  change for a task whose work is not done, and checks it again. A task that has already passed in this session
  is not processed: Winslow trusts that success.
- **`run_tasks` with the option `{"force_run": true}`** runs a task again that has already passed, which
  normally would not be processed. The author of the task must ensure its run logic is idempotent, or the
  second run risks unintended issues. Use it only where the task's instructions say its run can be repeated.

Both return a batch id. `batch` with the session and that id gives each task of the batch its `status`, its
`signal_message` and its `signal_context`. Ask again while the batch's own `status` is not `FINISHED`.

## What each status asks of you

- **`COMPLETED`, `COMPLETED_PREVIOUSLY`.** Nothing: the work is on the disk.
- **`ACTION_REQUIRED`.** The work is yours. Read the file that `signal_context.instructions` names, do the
  work, then `check_tasks` on the task.
- **`FAILED`.** The work is Winslow's. `run_tasks` on the task. Where it is still `FAILED`, act on its message
  and its context, and run it again.
- **`BLOCKED`.** A task before it is not done. Do that one first. Where it is not yours, stop and report. A
  review task that is `BLOCKED` with "waiting for producers" or "a producer has open failures" stops: that work
  is another agent's.

The message says what is missing, as a count where there are many things. The context holds the things counted,
and the file of instructions under `instructions`. Beside the task's own keys, a context may hold `failures`, the
failures of a producer's work by reviewer, and `tasks`, the keys of the producers the message is about. The
instructions say how to do the work: follow them, and nothing else decides what a task wants.

## The loop

1. `apply_filter` for your keys.
2. `check_tasks` on them, then `batch`.
3. Take the first task that is not completed, and do what its status asks.
4. Repeat from 2 until every one of your tasks is completed.
5. Report: the tasks you completed, the tasks you left with the message of each, and what in a task's
   instructions was unclear.

## What is yours and what is Winslow's

- A task is done when its check passes. The check reads the disk, so the only way to finish a task is to do
  its work.
- You work on the tasks that name you as their agent.
- You start no agent: each agent is a session of its own.
