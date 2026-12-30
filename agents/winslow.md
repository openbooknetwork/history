# Working through Winslow

The work of a story is held by Winslow, a workflow engine. It holds the tasks, their order, and which of them
are done. You reach it through the tools `mcp__winslow__*`. You do the work of your own tasks, and Winslow says
when each is done.

## Your tasks

Your dispatch names the story, the Winslow session and your agent name, such as `section-writer-040`. Your tasks
are the ones that name you as their agent. In a task's file `<story>` is the story's folder name, and `<number>` the
number of a section, such as `040`: the `section` of the context, in a task of one section. A path written as
`content/<story>/` runs through the group folder where the story sits in one, such as `content/ottoman/<story>/`.

The dispatch gives their keys, in the line "Your task keys", and the asks: for each task that asked for work when
you were started, one line of JSON with its `key`, its `message` and its `context`. These are the task's
`signal_message` and `signal_context`, as `batch` gives them. A context that the dispatch gives as
`"too long: check this task"` was left out for its length, and a message that ends in `[cut: check this task]` was
cut: check that task to read it whole.

Where a dispatch has no keys, `apply_filter` with the session and the query `!a <your agent name>` gives them. The
filter matches a name that contains yours, so keep the keys whose `agent_name` in `roster` is exactly yours.

In the workflows `collection` and `briefs` the dispatch names a collection in the place of a story: `<collection>` is
its folder in `collections/.plan/`, `<part>` the `part` and `<member>` the `member` of your dispatch, which is one
story of the collection.

## The two calls

- **`check_tasks` looks.** Winslow reads the story's folder and says, for each task, whether its work is done.
  It changes nothing. Use it to see where things stand, and after you have changed a file: a check is how
  Winslow learns that something changed.
- **`run_tasks` lets Winslow work.** It is for work Winslow does itself, such as a fetch. Winslow makes the
  change for a task whose work is not done, and checks it again. A task that has already passed in this session
  is not processed: Winslow trusts that success.
- **`run_tasks` with the option `{"force_run": true}`** runs a task again that has already passed. Use it only
  where the task's instructions say its run can be repeated.

Both answer at once with a batch id, and the batch runs on. Call `batch` with the session, that id and `wait: 240`:
Winslow holds the call until the batch is complete, and then gives each task of the batch its `status`, its
`signal_message` and its `signal_context`. Where the answer's `completed_at` is null, the 240 seconds were over
first: make the same call again. Wait in no other way: a `batch` without `wait` answers at once, and each such call
is a turn you pay for. A command that only sleeps is refused.

## What each status asks of you

- **`COMPLETED`, `COMPLETED_PREVIOUSLY`.** Nothing: the work is on the disk.
- **`ACTION_REQUIRED`.** The work is yours. Read the file that `signal_context.instructions` names, do the
  work, then `check_tasks` on the task.
- **`FAILED`.** The work is Winslow's. `run_tasks` on the task. Where it is still `FAILED`, act on its message
  and its context, and run it again. A fetch that could not get an address leaves its task `BLOCKED`, with each
  address and the reason in its message: the task's file says what to do with them.
- **`BLOCKED`.** A task before it is not done. Do that one first. Where it is not yours, stop and report. The
  task `strict-build` that "passes but for the asset store's check" waits for the user's upload, which no agent makes:
  report it and go on. A review task that is `BLOCKED` with "waiting for producers" or "a producer has open
  failures" stops: that work is another agent's. So does a task that "does not stand", which waits on the writer
  of the file it names, and a
  task of yours that "waits on" an ask, which waits on the answer: `agents/making.md` says what an ask is.
  The overseer's task `rule-declined` is `BLOCKED` where a declined failure "waits" for the plan or for a person,
  was "declined again", or cannot be ruled on by the tool: none of these is yours on the run, as
  `agents/declined.md` says: report it.
  A review task whose message says that the work "changed" some seconds ago waits until that work has stood
  unchanged for five minutes, and its context gives the seconds left as `quiet_in`. Never wait for it, with `batch`
  or in any other way: end and report. The launcher starts you again when the time is over.

The message says what is missing, as a count where there are many things. The context holds the things counted, and
the file of instructions under `instructions`. Beside the task's own keys, a context may hold `failures`, the failures
of a producer's work by reviewer, or the file to read them in where they are too long, and `tasks`, the keys of the
producers the message is about. The instructions say how to do the work: follow them, and nothing else decides what a
task wants.

## The loop

1. Take your keys and the asks from the dispatch. Where it has none, `apply_filter` for your keys.
2. Start the first task of the asks from its line, as `ACTION_REQUIRED`, with no call to Winslow before it. The
   lines serve that first task only, and can be minutes old. `check_tasks` on your keys instead, then `batch`,
   where one of these holds:
   - the dispatch has no asks;
   - the line's context or message was cut for its length;
   - the folder that the context names under `write` exists already: `ls -d <write> 2>/dev/null` prints it.

   From your first check on, Winslow's answer replaces every line of the dispatch.
3. Take the first task that is not completed, and do what its status asks.
4. `check_tasks` on all your keys, then `batch`. Repeat from 3 until every one of your tasks is completed. This
   check after your work decides what is done, never the lines of the dispatch.
5. Report: the tasks you completed, the tasks you left with the message of each, and what in a task's
   instructions was unclear.

## What is yours and what is Winslow's

- A task is done when its check passes. The check reads the disk, so the only way to finish a task is to do
  its work.
- You work on the tasks that name you as their agent.
- You start no agent: each agent is a session of its own.
