# Find the other sources

## Goal

`content/<story>/references.urls` lists the sources other than Wikipedia, the `scholarly`, `primary` and
`institution` ones, and every section of the brief has the same least number of `scholarly` sources.

## Reads

- `content/<story>/.plan/brief.md`, for the sections.
- The fetched articles in `content/<story>/.wikipedia/`: their footnotes lead to the sources.
- Which sources count, and when two are independent:
  `awk '/^## /{p=/Which sources count|Independent sources/} p' agents/evidence.md`
- `.plan/run/brief-sources.md` of the story, where it is there: the brief came from a collection. It lists the
  addresses the brief rests on and the words that prove each day. Take its other addresses into the list.

## Writes

One address a line, with the author and the work after a `#`, as in `wikipedia.urls`. No address stands twice:

```
https://sourcebooks.web.fordham.edu/halsall/source/joanofarc.asp  # Joan's letter to the English, March 1429
```

## How

For each section, follow the footnotes of its articles and search for the three kinds. Search again for a section
that is short of `scholarly` sources. Give the address of the readable text itself, a page or a PDF, and not of a
catalogue entry or a search result.

## Done

The check passes at ten sources or more, each line in its form. Winslow fetches them in the next task.
