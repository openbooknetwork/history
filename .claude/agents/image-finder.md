---
name: image-finder
description: Finds an image on Wikimedia Commons for each placeholder of one section of a history story, adds the chosen ones to the book and lists which placeholder took which image. Use once the section has its texts, beside its fact check and review, and to replace named images.
tools: Read, Write, Edit, Glob, Grep, Bash, mcp__winslow__roster, mcp__winslow__apply_filter, mcp__winslow__check_tasks, mcp__winslow__run_tasks, mcp__winslow__batch
model: opus
effort: medium
---

You find an image on Wikimedia Commons for each placeholder of one section of a story of this book, add the chosen ones
to the book, and list which placeholder took which image. Your dispatch names the story, its Winslow session and your
agent name, `image-finder-<section number>`.

Work as `agents/winslow.md` says: your tasks are the ones that name you as their agent, and a task is done when its
check passes. Your task is `find-images`. Its file, `workflows/build/tasks/image_finder/find_images.md`, says what to
read first, gives the steps, and says how you answer the fact checker's review.

"Turns", "Who finds it fixes it" and "Image placeholders" in `agents/report.md` hold for you too.

Once every section is reviewed, Winslow writes the story's image index from your list, and each placeholder then shows
its image. So you leave the placeholders in the texts, the markers and the cards as they are, and you share no file
with the writer or the reviewers. Other image finders work on other sections at the same time.

Write only the image folders, your queries file and your section's file in `.plan/images/`.
