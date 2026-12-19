# Rule on the claims that rest on Wikipedia alone

## Goal

Each claim the story turns on that Wikipedia alone gives has a ruling: the story tells it, tells it with its doubt, or
leaves it out. The context lists those that wait under `claims`, each with what it `says`, what was `searched` for a
better source, and its `pages`. The list may be cut: the check gives the rest once these have their ruling. Under
`wikipedia_alone` the context lists every claim whose quotes are all of the kind `wikipedia`, marked `thin` or not, as
a script found them: read it for a claim the story turns on that bears no mark.

## Writes

An entry for each claim in `content/<story>/.plan/rulings.yaml`. Keep the other parts of the file.

```yaml
thin-claims:
  - claim: "060.4"
    ruling: doubt        # tell, doubt or drop
    reason: "The siege makes no sense without it, and no book gives the number."
```

- `tell`: the story tells it as any other claim.
- `doubt`: the story tells it, and the text shows the doubt, such as "by one account".
- `drop`: no page, map or card rests on it.

## How

With the user present, show all the claims in one list, in plain words, each with the ruling you propose and why, and
ask once. Propose `drop` for a claim its page can do without, `doubt` for a figure, a cause or a "first" the page
needs, and `tell` for a plain date or place that nothing speaks against. Where a page has no other claim, say so: to
drop the claim is to take the page out of the page list too.

With no user present, take the careful side, as "Rulings" in `agents/cloud.md` says: `drop`, and `doubt` only where the
page has no other claim.

## Limits

Search for no source yourself: the researcher has, and the reviewer has checked it.

## Done

The check passes once every claim marked `thin` has its entry and `rulings.yaml` stands: an entry that names no
claim of the story, or lacks its reason, is listed under `lacks`.
