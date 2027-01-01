# Check the plan of your section

## Goal

Every route, border, card and date of the section's plan stands in a source, or is marked as a reconstruction with its
reason. This is settled before anything is drawn from the plan.

## Reads

The context gives the section's `pages.yaml` under `pages`, and the rest of the plan lies in the same folder.

- `pages.yaml`, `map.yaml` and `battles.yaml`, and `battles/<battle id>.yaml` for each battle that has `phases: true`.
- `content/<story>/shared/battles/<battle id>/battle.yaml`, the card of each battle of the section.
- `content/<story>/.plan/map-design.yaml`, the entry of each zone the pages list.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `text.yaml`, where a fact you find wrong may stand too, in the page's `account`.
- `notes` of the context, where it stands: what the checks of the plans note and fail nothing for, such as the count
  of reconstructed moves of a phase, a commander written one or two letters off a form of the names, and the divisions
  that the claims of a battle's page name and no side of its card accounts for. Judge each: such a division may have
  fought elsewhere.
- These sections of the guides: the standing of a claim and the basis of a drawing, the sides of a card, and how a
  review is written.

  ```
  awk '/^## /{p=/standing of a claim|basis of a drawing/} p' agents/evidence.md
  awk '/^## /{p=/Battle cards/} p' agents/pages.md
  cat agents/reviews.md
  ```

## Writes

A round, with a file for each plan the context gives under `files`: `section` is the section's plan, and any other key
is the plan of the battle with that id. Each failure and each fix names the `page` it is about, where it is about one:

```yaml
failures:
  - page: patay
    says: "Lignerolles is not in the passage the route names."
fixed:
  - page: patay
    did: "The route's passage named line 4410; the stations stand at line 4402."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

## Tools

- ```
  uv run python -m story.validators.passages <story> <number>
  ```
  It writes, a file a page and a file a battle plan, each claim the page or the plan rests on with its standing and the
  text around each of its quotes, and prints the paths. Read these files first. The claims no page rests on stand in
  the last one, `0-rest`, without the text around their quotes. A claim of another section, as a zone can name, is
  in `content/<story>/.plan/research/<its section's number>.yaml`.
- ```
  uv run python -m story.tools.find_in_sources <story> --out <a file of your own> "<words>" "<file>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range. `<file>` is a part of a file's name
  that fits one file. Give all your terms and ranges in one call. Use it for what the passages do not hold: the passage
  a route names, a figure of a card, and a quote the passages file calls "Not placed".
- ```
  uv run python -m story.validators.plan_check <story> <number>
  ```
  Run it after a fix of yours, until it prints `ok`. Its lines that start with `note:` are no problems. A line under
  `held-places` is of the drawn maps of `build`: it is yours only where the `holder` it names is wrong.

## How

- **Routes.** For each route read the passage it names, in the file that holds it. Each station is in that passage, in
  the passage's order. A station the passage does not give is a `reconstruction` with a `why`, or a fault.
- **Borders.** A check already holds that each zone of the map design names a claim or is marked as a
  `reconstruction`. Read whether the `basis` of a reconstruction says what it is inferred from. Where a page's `tells`
  turns on the border, read the claim's source too.
- **Who holds the land.** For each page, the zones its map takes agree with what the claims of the section say of
  who holds that land on the page's days. A zone that shows land as one side's, on days when the claims give it to
  another, is a failure that names the page and the claims. Where the map design gives the page that zone, say so
  in the failure: the coordinator then asks the map architect to change the design. The `holder` of each marker agrees
  with the claims and with the `land` of the page's zones. `none` on a town inside a zone is a failure, and so is
  `contested` on a place one side held.
- **Cards.** Each figure of a card, in `battles.yaml` or in a battle's plan, names its author and stands in a source.
  The card under `shared/battles/` names no author, and ends with `*` each figure whose plan names one.
  The sides are the camps of the battle, as "Battle cards" says: allies on sides of their own, allied states merged
  into one name, or a figure or a commander with the wrong force is a fault.
- **Losses.** A figure under `casualties` holds the losses in this battle of each formation under `casualties_cover`,
  whole. No formation that fought is left out of `casualties_cover` and `casualties_missing`, and the `formation` of a
  unit is `unknown` only where no source gives its body. The sources bear out each reason of `casualties_missing`.
  Where a source gives the losses and the reason says that no claim holds them, write a failure that quotes the
  passage: its coordinator answers with a `reply`, the overseer adds the claim from your quote, and the card then
  takes the figure.
- **Dates.** Each page's `when` and `date` agree with its claims.
- **Lead pages.** The page that holds the card of a battle with phases tells no fighting of that battle: its `tells`
  and `account` stop where the first phase page opens, give or take a day. Where the battle's plan has a `prelude`,
  the claims bear out what it says those days hold, and that it is no fighting of that battle. A fault here is a
  failure of the battle's plan.

## Limits

- Fix only the files of the section's plan and its cards. A source, a claim, a name and the map design are not yours
  to change.
- A card's facts stand twice, in the plan and in `battle.yaml`. Put a wrong one right in both.
- Every fault you do not fix goes into your review.

## Done

The check of the task passes. For a fix of yours, do first the steps of "Your own change in the plan and the
pre-plan" in `agents/reviews.md`.

Your report: the count of routes, zones, cards and dates you checked, and each failure you wrote.
