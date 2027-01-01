# Open History Book

Stories for step-through history maps, published at https://openhistorybook.org. A free educational
project. The maps are built with [harita](https://github.com/openbooknetwork/harita), whose README
documents the content formats. Each folder under `content/` is one story and builds to its own page.

## Work on it

```
npm install                 # installs @openbooknetwork/harita from npm, and kitap with it
npm run dev                 # watch, rebuild, serve at http://localhost:8080/
npm run build -- --strict   # the build the release runs: fails on a missing translation or a missing object in the store
```

## Move a story between machines

A story in work has files git ignores: its review rounds, the snapshots they name, its Wikipedia files, its image
originals and its agents' records. `story/tools/pack.py` carries them through a branch, in the folder `packs/`, as
zip archives under GitHub's 50 MB a file:

```
uv run python -m story.tools.pack pack all --story <story>     # on the branch, then commit packs/
uv run python -m story.tools.pack unpack all --story <story>   # on the other machine, after pulling
```

The cleanup runs on `main` alone, between the squash and its commit. It clears the packs, the transcripts and the
records of the agents' runs:

```
git merge --squash <branch>
uv run python -m story.tools.pack drop
git commit
```

Books and papers may not be published, and a pushed pack is. So the references travel sealed, encrypted with a key
that is on your machine and never in the repo:

```
uv run python -m story.tools.pack key   # once: writes a new key to ~/.config/story-pack/key
```

Copy that file to each machine that packs or unpacks, or set its text as `STORY_PACK_KEY` there. A machine without
the key carries everything else and passes over the references: there, run
`./node_modules/.bin/harita sources <story>` after the unpack, which fetches what is missing. A lost key opens no
pack again, and a key that gets out opens every pack that was ever pushed.

`packs/` is for transport alone, and so are the older `transcripts-pack/` and `images-pack/`. The check `packs`
of a pull request is red while git tracks one of them, and the build of `main` and the release fail on it. Merge
by squash after the removal. What was pushed stays fetchable through its pull request, so pack nothing private.

## Release

The site goes live from a release tag. GitHub Actions builds `dist/`, uploads it to the site bucket on
Cloudflare R2 with `harita deploy` and deploys the Worker in `worker/` that serves it at the custom domain.
There is no deploy from `main` and nothing to click. Images and elevation tiles come from a second bucket,
the asset store at https://assets.openhistorybook.org/, which a maintainer fills with `harita upload` before
the release. Both are set up as harita's README describes under Asset store and Deploy.

```
npm version minor && git push --follow-tags
```

## Layout

- `site.yaml` names the main page and orders the stories on it.
- `content/<story>/` holds one story: pages, texts per language, zones, routes, markers, and a folder per battle
  and per image under `shared/battles/` and `shared/images/`. `content/shared/images/` holds the images several
  stories show.
  Stories: `ataturk-turkish-republic` and `american-revolutionary-war`.
- `content/<story>/i18n/<lang>.yaml` and `i18n/<lang>.yaml` hold the translations; English is inline.
  Refresh a language with `./node_modules/.bin/harita i18n <lang>`.
- `plugins/emblems/` holds story specific map drawings, such as the crescent and star on the 1923 pages.
  Harita loads them by the `kind` named in a page's `emblem` field.
- `scripts/` holds the photo search helper below.
- `dist/` is build output, `.cache/kitap/` holds the elevation tiles `harita upload` cuts, and
  `content/<story>/.candidates/` is photo review material. All three are ignored.

## Photographs

`story/images/fetch_candidates.py` searches Wikimedia Commons with the terms in a queries file and downloads
candidate photos with their author and licence into `content/<story>/.candidates/<page>/`, plus an `index.yaml`
describing each file. A candidate the book already holds is not downloaded again, and `index.yaml` lists it with
`held: <image id>`. Review the candidates, and add each chosen one by its `url` from `index.yaml` with
`./node_modules/.bin/harita image <url> <name> --caption <text> --credit <text> --source <page from index.yaml>
--story <story>`, with a credit that names the author, the licence and the Commons file. The command downloads the
original into the image folder, which git ignores, and prints the id that a text shows with `@image <id>`.

The queries file holds one entry per page id under the story id. An entry is a list of Commons search terms, or
a map with the terms under `queries:`, Wikipedia articles under `articles:` and exact Commons file names under
`files:`. Every Commons image an article uses joins the candidates. An article is an English Wikipedia title or
a Wikipedia URL in any language.

```yaml
maya-civilization:
  maya-area: ["Petén rainforest aerial", "Usumacinta River", "Yucatán cenote"]
  first-villages:
    queries: ["Aguada Fénix lidar", "Ceibal E Group"]
    articles: ["Aguada Fénix", "Seibal", "Olmecs"]
```

Keep the file in `.cache/`, which git ignores, and pass it with `--queries`. `--out <name>` writes into
`.candidates/<name>/` so that two fetches at once keep separate index files.

```
uv run python -m story.images.fetch_candidates maya-civilization --queries .cache/image-queries.yaml --limit 6
```
