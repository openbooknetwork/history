# Find the sources of a brief

## Goal

The story has the sources its brief needs: the course of each battle with phases, and the day of each turning point.

## Reads

`collections/.plan/<collection>/stories/<member>/events.yaml`: the story's own events and those it mentions, with the
files that prove them. "Which sources count" in `agents/evidence.md`.

## Writes

`collections/.plan/<collection>/stories/<member>/sources.urls`, one address a line, with a `#` comment that names the
events it is for.

## How

1. For each event `as: phases`, find a work that gives the battle day by day, for both sides.
2. For each event whose day rests on Wikipedia alone, look for a scholarly or official work that gives the day.
3. Open each address before you list it. Of a book on archive.org list its text,
   `https://archive.org/download/<id>/<file>_djvu.txt`: `https://archive.org/metadata/<id>` names the file.

## Done

The check passes: eight sources or more, three of them not Wikipedia. Report each battle with phases that has no work
giving its course.
