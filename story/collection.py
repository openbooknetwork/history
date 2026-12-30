"""A collection's plan: the folder `collections/.plan/<collection>/`, from which many briefs are made. The workflow
`collection` writes the events and the stories, and `briefs` a brief for each story.

An event is written once, in `events/<part>.yaml`, and has one owner in `stories.yaml`. Everything that follows from
these two is made here and never by hand: the file `stories/<story>/events.yaml` a writer works from, `plan.md` for
the owner, the brief of a draft in the form `outline` takes, and `reading.md`, all briefs in order.

No Winslow is in here. Each answer is read from the disk, by the forms of story/forms/collection.py.
"""

import hashlib
import json
import re
import threading

import yaml

from story.disk import CONTENT, ROOT, load
from story.forms.collection import Corrections, Draft, Events, Scope, Stories
from story.forms.files import Files, unchanged

PLANS = ROOT / "collections" / ".plan"
# A text that every YAML reader takes as text with no quotes, and that is a plain word.
PLAIN = re.compile(r"(?!(?:yes|no|on|off|true|false|null|y|n)$)[a-z][a-z0-9_-]*")


class _Dumper(yaml.SafeDumper):
    """Every text in double quotes but a plain word: a date or a year alone is a number to some reader."""


# a value that stands twice is written twice: the forms take no alias
_Dumper.ignore_aliases = lambda dumper, data: True
_Dumper.add_representer(str, lambda dumper, value: dumper.represent_scalar(
    "tag:yaml.org,2002:str", value, style=None if PLAIN.fullmatch(value) else '"'))


def dump(data):
    return yaml.dump(data, Dumper=_Dumper, sort_keys=False, allow_unicode=True, width=116)


def one_line(text):
    return " ".join(str(text).split())


def sha(data):
    text = data if isinstance(data, str) else json.dumps(data, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(text.encode()).hexdigest()[:16]


def plain(form):
    """A form's entry as data, with the names its file has and without what was left out."""
    return form.model_dump(by_alias=True, exclude_none=True, exclude_defaults=True)


class Collection:
    def __init__(self, folder, files=None):
        self.folder = folder
        self.files = files or Files(folder)

    @property
    def id(self):
        return self.folder.name

    # the paths

    @property
    def scope_file(self):
        return self.folder / "scope.yaml"

    @property
    def stories_file(self):
        return self.folder / "stories.yaml"

    @property
    def plan_file(self):
        return self.folder / "plan.md"

    @property
    def reading_file(self):
        return self.folder / "reading.md"

    @property
    def agreed_file(self):
        return self.folder / "agreed.yaml"

    def events_file(self, part):
        return self.folder / "events" / f"{part}.yaml"

    def member(self, story):
        return self.folder / "stories" / story

    def cut_file(self, story):
        return self.member(story) / "events.yaml"

    def draft_file(self, story):
        return self.member(story) / "draft.yaml"

    def corrections_file(self, story):
        return self.member(story) / "corrections.yaml"

    def brief_files(self, story):
        return self.member(story) / "brief.md", self.member(story) / "brief.yaml"

    def part_sources(self, part):
        """The list of a part's overviews, and the folder they are fetched to."""
        return self.folder / "sources" / f"{part}.urls", self.folder / "sources" / f".{part}"

    def member_sources(self, story):
        return self.member(story) / "sources.urls", self.member(story) / ".sources"

    def lists(self):
        """The files of the events and the stories, which the collection-planner keeps."""
        return [*(self.events_file(part) for part in self.parts), self.stories_file]

    # the forms

    def scope(self):
        return self.files.form(Scope, self.scope_file, name="scope.yaml")

    def events_of(self, part):
        return self.files.form(Events, self.events_file(part), name=f"events/{part}.yaml")

    def stories(self):
        return self.files.form(Stories, self.stories_file, name="stories.yaml")

    def draft(self, story):
        return self.files.form(Draft, self.draft_file(story), name="draft.yaml")

    def corrections(self, story):
        return self.files.form(Corrections, self.corrections_file(story), name="corrections.yaml")

    @property
    def parts(self):
        scope = self.scope().value
        return [part.id for part in scope.parts] if scope else []

    @property
    def members(self):
        """The ids of the stories, in their order."""
        stories = self.stories().value
        return [story.id for story in stories.stories] if stories else []

    def events(self):
        """Every event that stands, by id, or None while the list of a part does not stand whole: a rule that calls
        an event missing waits for that."""
        found = {}
        for part in self.parts:
            events = self.events_of(part).value
            if events is None or not events.events.whole:
                return None
            for event in events.events:
                found.setdefault(event.id, event)
        return found

    def open_corrections(self, story=None):
        """The corrections with no answer, as (story, correction): of one story, or of all."""
        found = []
        for name in [story] if story else self.members:
            corrections = self.corrections(name).value
            found += [(name, one) for one in corrections.corrections if not one.answered] if corrections else []
        return found

    # what is made

    def cut(self, name):
        """What `stories/<story>/events.yaml` holds, or None while the lists do not give it."""
        stories, events = self.stories().value, self.events()
        story = stories.story(name) if stories else None
        if story is None or events is None:
            return None
        order = list(stories.stories)
        place, owners = order.index(story), {owned.event: one.title for one in order for owned in one.owns}
        if not all(one in events for one in [*(owned.event for owned in story.owns), *story.mentions]):
            return None

        def beside(at):
            return {"title": order[at].title, "about": one_line(order[at].about)} if 0 <= at < len(order) else "none"

        data = {
            "story": story.id, "title": story.title, "years": story.years, "about": one_line(story.about),
            "before": beside(place - 1), "after": beside(place + 1),
            "owns": [{**plain(owned), **{key: value for key, value in plain(events[owned.event]).items()}}
                     for owned in story.owns],
            "mentions": [{**plain(events[one]), "told_in": owners.get(one, "")} for one in story.mentions],
        }
        for owned in data["owns"]:
            owned.pop("event")
        head = "# Made by the task cut-events. It is not edited: a change goes into the lists, by a correction.\n"
        return head + dump(data)

    def cut_current(self, name):
        text = self.cut(name)
        return text is not None and self.files.text(self.cut_file(name)) == text

    def cut_digest(self, name):
        """What the `events` of a draft names: the story's `events.yaml` as it is."""
        text = self.files.text(self.cut_file(name))
        return None if text is None else sha(text)

    def brief(self, name):
        """The two files of the brief a draft gives, (brief.md, brief.yaml), or None while it gives none."""
        stories, scope, draft = self.stories().value, self.scope().value, self.draft(name).value
        story = stories.story(name) if stories else None
        events = self.events()
        if not (story and scope and events is not None and draft and draft.whole):
            return None
        if not all(section.pages for section in draft.sections):
            return None
        return _brief_text(story, draft, events), dump(brief_data(draft, events, scope.max_pages))

    def brief_current(self, name):
        made = self.brief(name)
        return made is not None and tuple(self.files.text(file) for file in self.brief_files(name)) == made

    def plan(self):
        """`plan.md`: the stories with their events, for the owner. None while the lists do not stand."""
        stories, events, scope = self.stories().value, self.events(), self.scope().value
        if not (stories and scope) or events is None:
            return None
        lines = [f"# {scope.title}: the stories", "",
                 "Made by the task write-plan. It is not edited: a change goes into `stories.yaml`.", "",
                 f"{len(stories.stories)} stories, {sum(story.pages for story in stories.stories)} pages, "
                 f"{len(events)} events.", "", "| # | Story | Years | Pages | With phases |", "|---|---|---|---|---|"]
        lines += [f"| {number} | {story.title} | {story.years} | {story.pages} | {story.phase_pages} |"
                  for number, story in enumerate(stories.stories, 1)]
        for number, story in enumerate(stories.stories, 1):
            lines += ["", f"## {number}. {story.title}", "", f"`{story.id}`, {story.pages} pages of "
                      f"{scope.max_pages} at most. {one_line(story.about)}", ""]
            for owned in story.owns:
                event = events.get(owned.event)
                told = {"phases": f"{owned.phase_pages} phase pages", "page": f"{owned.count} page"
                        f"{'s' if owned.count > 1 else ''}", "line": "a line"}[owned.told]
                lines.append(f"- {_days(event.first, event.last)}: {event.name}, {told}" if event else
                             f"- `{owned.event}`")
            named = [events[one].name for one in story.mentions if one in events]
            lines += ["", f"Named, and told elsewhere: {'; '.join(named)}."] if named else []
        if len(stories.left_out):
            lines += ["", "## Told by no story", ""]
            lines += [f"- {events[one.event].name if one.event in events else one.event}: {one_line(one.reason)}"
                      for one in stories.left_out]
        return "\n".join(lines) + "\n"

    def reading(self):
        """`reading.md`: every brief in the order of the stories, with the ids of the events under each page."""
        stories, events = self.stories().value, self.events()
        if stories is None or events is None:
            return None
        out = [f"# {self.id}: every brief, in order", "",
               "Made by the task make-reading. It is not edited: a change goes into a story's `draft.yaml`.", ""]
        for number, story in enumerate(stories.stories, 1):
            draft = self.draft(story.id).value
            if draft is None or not draft.whole:
                return None
            out += [f"# {number}. {story.title} (`{story.id}`)", "", draft.opening.strip(), ""]
            for section in draft.sections:
                out += [f"## {story.id} {section.number} {section.id}, {section.years}", ""]
                for place, page in enumerate(section.pages, 1):
                    out.append(f"{place}. {page.when}: {one_line(page.tells)}")
                    out += [f"   - phase {at}, {_days(phase.first, phase.last)}: {one_line(phase.tells)}"
                            for at, phase in enumerate(page.phases or (), 1)]
                    named = f"; names {', '.join(page.mentions)}" if page.mentions else ""
                    out.append(f"   - tells {', '.join(page.events)}{named}")
                out.append("")
        return "\n".join(out)

    # what the owner agreed

    def story_digest(self, name):
        """What the owner agrees of a story: a date put right in an event is no part of it."""
        stories = self.stories().value
        story = stories.story(name) if stories else None
        if story is None:
            return None
        return sha([story.title, story.years, one_line(story.about), sorted(
            [owned.event, owned.told, owned.phase_pages or 0, owned.pages or 0] for owned in story.owns)])

    def left_digests(self):
        stories = self.stories().value
        return {one.event: sha([one.event, one_line(one.reason)]) for one in stories.left_out} if stories else {}

    def brief_digest(self, name):
        texts = [self.files.text(file) for file in self.brief_files(name)]
        return None if None in texts else sha("\0".join(texts))

    def agreed(self, kind):
        """The digests of `agreed.yaml` under `stories`, `left_out` or `briefs`, by name."""
        entries = load(self.agreed_file).get(kind)
        return {name: entry.get("digest") for name, entry in entries.items() if isinstance(entry, dict)} \
            if isinstance(entries, dict) else {}

    def not_agreed(self, kind):
        """What still waits for the owner: the stories, the events left out, or the briefs."""
        now = {"stories": lambda: {name: self.story_digest(name) for name in self.members},
               "left_out": self.left_digests,
               "briefs": lambda: {name: self.brief_digest(name) for name in self.members}}[kind]()
        held = self.agreed(kind)
        return [name for name, digest in now.items() if digest is None or held.get(name) != digest]


def _days(first, last):
    return first if first == last else f"{first} to {last}"


def brief_data(draft, events, max_pages):
    """The brief of a draft, as `brief.yaml` holds it. The dates of a section are those of its first and last page,
    never a phase page's."""
    return {"form": 2, "max_pages": max_pages, "sections": [
        {"number": section.number, "id": section.id, "years": section.years, "first": section.pages[0].when,
         "last": section.pages[-1].when,
         "pages": len(section.pages) + sum(len(page.phases or ()) for page in section.pages),
         "battles": [{"id": page.battle, "name": events[page.battle].name if page.battle in events else page.battle,
                      "phases": bool(page.phases), **({"phase_pages": len(page.phases)} if page.phases else {})}
                     for page in section.pages if page.battle]}
        for section in draft.sections if section.pages]}


def _brief_text(story, draft, events):
    data = brief_data(draft, events, 0)
    out = [f"# {story.title}", "", draft.opening.strip(), "", "## Sections", ""]
    for section, entry in zip(draft.sections, data["sections"]):
        phases = sum(len(page.phases or ()) for page in section.pages)
        out += [f"### {section.number} {section.id}, {section.years}", "", "**Tells:**", ""]
        for place, page in enumerate(section.pages, 1):
            out.append(f"{place}. {page.when}: {one_line(page.tells)}")
            out += [f"   - Phase {at}, {_days(phase.first, phase.last)}: {one_line(phase.tells)}"
                    for at, phase in enumerate(page.phases or (), 1)]
        battles = [f"`{one['id']}`, {one['name']}, " + (f"{one['phase_pages']} phase pages" if one["phases"]
                                                        else "a card") for one in entry["battles"]]
        out += ["", f"**Battles:** {'; '.join(battles) or 'none'}", "",
                f"**Pages:** {entry['pages']}" + (f", {phases} of them phase pages" if phases else ""), ""]
    if draft.notes:
        out += ["## What could not be confirmed", "", *(f"- {one_line(note)}" for note in draft.notes), ""]
    if draft.drawing:
        out += ["## What the maps need drawn", "", *(f"- {one_line(need)}" for need in draft.drawing), ""]
    return "\n".join(out)


def taken(content=None):
    """The battles of the stories that are in content/ already: each id with its story."""
    found = {}
    for file in sorted((content or CONTENT).glob("**/.plan/brief.yaml")):
        sections = load(file).get("sections")
        for section in sections if isinstance(sections, list) else ():
            for battle in (section.get("battles") or ()) if isinstance(section, dict) else ():
                if isinstance(battle, dict) and battle.get("id"):
                    found[str(battle["id"])] = file.parents[1].name
    return found


_KEPT, _LOCK = {}, threading.Lock()


def _stamps(seen):
    """The time, the size and the place on the disk of each file and folder of a `seen`."""
    def stamp(path):
        try:
            stat = path.stat()
        except OSError:
            return None
        return stat.st_mtime_ns, stat.st_size, stat.st_ino

    return {key: stamp(key[1]) for key in seen}


def current(folder):
    """The collection of a folder, read once for as long as no file it read has changed: one check of a workflow asks
    the same of it for every story. The files are read again only where a stamp of theirs changed."""
    with _LOCK:
        kept, stamps = _KEPT.get(folder, (None, {}))
        seen = dict(kept.files.seen) if kept else {}
        now = _stamps(seen)
        # a file read since the last call has no stamp to be held against yet: its digest is asked once
        if kept is None or now != stamps and not unchanged(seen):
            kept, now = Collection(folder), {}
        _KEPT[folder] = (kept, now)
        return kept
