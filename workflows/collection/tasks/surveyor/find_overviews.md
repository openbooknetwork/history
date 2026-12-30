# Find the overviews of a part

## Goal

The part has the overviews that together name its events: works that cover the whole part, not one battle.

## Reads

`collections/.plan/<collection>/scope.yaml`: the borders, the angle, the rules, and what your part covers. "Which
sources count" in `agents/evidence.md`.

## Writes

`collections/.plan/<collection>/sources/<part>.urls`, one address a line, with a `#` comment that says what the work
covers.

## How

1. Search for the standard histories, the signed encyclopedias, the official histories and the museums of the part.
2. Take a Wikipedia article for the order of events, and use its footnotes to find the works above.
3. Take works from more than one side of a war, in their own languages too.
4. Open each address before you list it. A page behind a login or a bot check does not count. Of a book on archive.org
   list its text, `https://archive.org/download/<id>/<file>_djvu.txt`: `https://archive.org/metadata/<id>` names the
   file. A page about a book is no book.
5. For each year and each place of `covers`, name to yourself the work that covers it. Where none does, search again.

## Limits

Never do one of these:

- List an address you did not open.
- List a work for its title alone.

## Done

The check passes: five sources or more. Report which year or place is weakly covered.
