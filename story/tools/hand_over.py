"""Hands the brief of one story of a collection over to the story. Run from the repo root of the story's own checkout,
on the story's branch:

    uv run python -m story.tools.hand_over [--days] <checkout> <collection> <story>

`<checkout>` is the folder of the checkout that holds the collection's plan. It writes, in `content/<story>/` here:

- `.plan/brief.md` and `.plan/brief.yaml`, the brief as the owner agreed it, with the days of its
  battles from the draft;
- `story.yaml` with its `id`, `title` and `languages`;
- `.plan/run/brief-sources.md`: the addresses the brief was written from, the proof of each day, and its notes. The
  research coordinator of `outline` starts from it.

It refuses, with nothing written, where the owner has not agreed the brief as it is, where the lists changed since, and
where the story has another brief or `story.yaml` already. From then on the brief is the story's: the collection does
not follow it.

`--days` writes the days of the battles into the `brief.yaml` of a story that was handed over before briefs gave them,
and nothing else. It refuses a `brief.yaml` that is not the collection's any more. The brief changes with it, so
the owner agrees it again in `outline`."""

import sys
from pathlib import Path

import yaml

from story import collection, disk
from story.tools.agree_collection import unsettled
from story.validators.common import story_dir


class Refused(Exception):
    """A hand-over the tool does not make. Its text says why."""


def sources_text(plan, name):
    """`brief-sources.md`: what the brief rests on, for whoever looks for the story's own sources."""
    draft, stories = plan.draft(name).value, plan.stories().value
    parts, story = [], stories.story(name)
    named = {proof.file for section in draft.sections for page in section.pages if (proof := page.proof)}
    events = plan.events() or {}
    owned = [events[one.event] for one in story.owns if one.event in events]
    named |= {file for event in owned for file, _ in event.quotes}
    lists = [(plan.member_sources(name)[0], True), *(
        (plan.part_sources(part)[0], False) for part in plan.parts
        if any(file.startswith(f"{part}/") for file in named))]
    out = [f"# What the brief of {name} rests on", "",
           f"Written by story.tools.hand_over from the collection `{plan.id}`. The days below were proved with these "
           "words. A source that is not on this list and gives another day is a point for the source map.", "",
           "## Addresses", ""]
    from story.sources import names_of

    for urls, whole in lists:
        head = name if whole else urls.stem
        for line in (plan.files.text(urls) or "").splitlines():
            address = line.partition("#")[0].strip()
            if address.startswith("http") and (whole or any(f"{head}/{one}" in named for one in names_of(address))):
                parts.append(f"- {line.strip()}")
    out += [*dict.fromkeys(parts), "", "## The days of the pages", ""]
    for section in draft.sections:
        for place, page in enumerate(section.pages, 1):
            proofs = [(page.proof.file, page.proof.quote)] if page.proof else [
                (one.file, one.quote) for one in events[page.opens].proof if one.gives == "first"]
            out += [f"- {section.number}, page {place}, {page.when}: \"{collection.one_line(quote)}\" (`{file}`)"
                    for file, quote in proofs]
            out += [f"  It starts on this day because: {collection.one_line(page.instead)}"] if page.instead else []
    if draft.notes:
        out += ["", "## Not confirmed", "", *(f"- {collection.one_line(note)}" for note in draft.notes)]
    return "\n".join(out) + "\n"


def with_days(data, draft):
    """`brief.yaml` with the day the page of each battle opens and the day of each phase. The collection's own brief
    leaves them out: with them its digest would change, and every brief the owner has agreed would have to be
    agreed again."""
    carried = {page.battle: page for section in draft.sections for page in section.pages if page.battle}
    if not carried:
        return data
    brief = yaml.safe_load(data)
    for section in brief["sections"]:
        for battle in section["battles"]:
            page = carried[battle["id"]]
            battle["when"] = page.when
            if page.phases:
                battle["phase_days"] = [phase.first for phase in page.phases]
    return collection.dump(brief)


def plan_of(checkout, name, story):
    folder = Path(checkout).expanduser() / "collections" / ".plan" / name
    if not folder.is_dir():
        raise Refused(f"no plan of the collection {name} in {folder}")
    plan = collection.Collection(folder)
    if story not in plan.members:
        raise Refused(f"no story {story} in the collection {name}")
    return plan


def fill_days(checkout, name, story, content=None):
    """Writes the days into the story's `brief.yaml` and returns its path. It raises Refused before that."""
    plan, content = plan_of(checkout, name, story), content or disk.CONTENT
    file = (story_dir(story, content) or content / story) / ".plan" / "brief.yaml"
    if not file.is_file():
        raise Refused(f"the story has no {file}: it is not handed over")
    if not plan.brief_current(story):
        raise Refused(f"the brief of {story} is not the one its draft gives: run `briefs` again")
    data = plan.brief_files(story)[1].read_text()
    # by what it says: the file may have been written anew in another style
    if yaml.safe_load(file.read_text()) != yaml.safe_load(data):
        raise Refused(f"{file} has changed since the hand-over: write `when` and `phase_days` there by hand")
    file.write_text(with_days(data, plan.draft(story).value))
    return [file]


def hand_over(checkout, name, story, content=None):
    """Writes the files and returns their paths. It raises Refused before anything is written."""
    plan = plan_of(checkout, name, story)
    if plan.agreed("briefs").get(story) != plan.brief_digest(story) or not plan.brief_current(story):
        raise Refused(f"the owner has not agreed the brief of {story} as it is")
    lines = unsettled(plan, story)
    if lines:
        raise Refused(f"the lists changed since the brief of {story} was agreed: run `briefs` again\n"
                      + "\n".join(lines))
    content = content or disk.CONTENT
    home = story_dir(story, content) or content / story
    text, data = (file.read_text() for file in plan.brief_files(story))
    data = with_days(data, plan.draft(story).value)
    title = plan.stories().value.story(story).title
    brief = home / ".plan" / "brief.md"
    # the brief comes last: a hand-over that broke off has none, and a second call writes the same files again
    made = {home / ".plan" / "run" / "brief-sources.md": sources_text(plan, story),
            home / "story.yaml": collection.dump({"id": story, "title": title, "languages": ["en"]}),
            home / ".plan" / "brief.yaml": data, brief: text}
    here = [file for file in (brief, home / ".plan" / "brief.yaml", home / "story.yaml")
            if file.exists() and (file == brief or file.read_text() != made[file])]
    if here:
        raise Refused(f"the story has {', '.join(str(file) for file in here)} already")
    for file, body in made.items():
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(body)
    return list(made)


def main(args):
    days, args = "--days" in args, [arg for arg in args if arg != "--days"]
    if len(args) != 3:
        sys.exit(__doc__)
    try:
        print("\n".join(f"wrote {file}" for file in (fill_days if days else hand_over)(*args)))
    except Refused as error:
        sys.exit(f"refused, and nothing is written:\n{error}")


if __name__ == "__main__":
    main(sys.argv[1:])
