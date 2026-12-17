# Making

For every agent whose task makes work that a reviewer reads: a plan, claims, zones, maps, texts, a battle, images or
a glossary's entries.

1. Where your work lacks something, the context lists each thing under `lacks`. Fix each in your own files, in a
   generator where one writes the file, and check the task again.
2. In YAML, put every text in double quotes, with `\"` for a double quote inside. A colon or a quote mark in the words
   then does no harm to the file.
3. A reviewer fixes small faults in your files and lists them under `fixed`. Keep those changes.
4. Where a review failed, the context gives the failures under `failures`, by reviewer. Put each right in your work,
   where your task's file says, never in the review file. Winslow sees the change and asks every reviewer again.
5. Where your work is right as it stands, leave it. In that reviewer's file, named under `reviews`, add `reply` to the
   failure, with the reason, and set `actioned: true`. Change nothing else there. A person decides.
6. Where the task is blocked at the limit of reviews, set nothing. A person resolves it.
