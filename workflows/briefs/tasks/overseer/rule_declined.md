# Rule on the failures a producer declined

## Goal

No failure that a producer of the collection declined waits for a ruling. The context lists under `declined` each
review file whose producer left its work as it is, with the failures and their replies, and under `unread` each review
that Winslow could not read.

## How

Read `agents/declined.md` in full, and rule as it says: it holds the three rulings, the tool that writes them, and
what follows each. The rules are the same in every workflow, so they stand there once.

## Done

Check the task again. It completes once no declined failure is left, and it is `BLOCKED` while one waits.
