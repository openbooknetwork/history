"""A small collection, whole: two parts, two stories, their drafts and sources. Every validation of a collection gives
no line for it. A test changes one thing of `fresh()` and reads the line."""

import copy

from story import collection
from story.sources import names_of

NAME = "a-war"
PLACES = {"west": "https://example.org/west-{}", "east": "https://example.org/east-{}",
          "the-west": "https://example.net/the-west-{}", "the-east": "https://example.net/the-east-{}"}
TEXT = "The source says that the fighting began on this very day in the morning."
QUOTE = "the fighting began on this very day"


def source(head, number=1):
    return f"{head}/{names_of(PLACES[head].format(number))[0]}"


def event(name, first, last=None, kind="battle", part="west", **more):
    last = last or first
    proof = [{"gives": end, "when": when, "file": source(part), "quote": QUOTE}
             for end, when in (("first", first), ("last", last)) if end == "first" or first != last]
    return {"id": name, "name": name.rsplit("-", 1)[0].title(), "kind": kind, "place": f"Place of {name}",
            "first": first, "last": last, "says": "What happened.", "proof": proof,
            **({"positions": True} if kind == "battle" else {}), **more}


def page(opens, when, **more):
    return {"opens": opens, "when": when, "tells": "What the page tells.", "events": [opens], **more}


def proved(head, when):
    return {"when": when, "file": source(head), "quote": QUOTE}


def fresh():
    """The files by path, those that are lists of addresses and texts as text."""
    files = {
        "scope.yaml": {"title": "A War", "first": "1914", "last": "1915", "angle": "Battles first.", "max_pages": 12,
                       "parts": [{"id": "west", "covers": "The west."}, {"id": "east", "covers": "The east."}],
                       "rules": ["Battles first."]},
        "events/west.yaml": {"events": [
            event("border-1914", "1914-08-02", kind="movement"),
            event("river-1914", "1914-08-05", "1914-08-12"),
            event("town-1914", "1914-09-01")]},
        "events/east.yaml": {"events": [
            event("march-1914", "1914-10-01", kind="movement", part="east"),
            event("lakes-1914", "1914-10-10", part="east"),
            event("truce-1915", "1915-01-03", kind="politics", part="east")]},
        "stories.yaml": {"stories": [
            {"id": "the-west", "title": "The War in the West", "years": "1914", "about": "It ends in September 1914.",
             "owns": [{"event": "border-1914", "as": "page"},
                      {"event": "river-1914", "as": "phases", "phase_pages": 2},
                      {"event": "town-1914", "as": "page"}], "mentions": ["march-1914"]},
            {"id": "the-east", "title": "The War in the East", "years": "1914 – 1915", "about": "From October 1914.",
             "owns": [{"event": name, "as": "page"} for name in ("march-1914", "lakes-1914", "truce-1915")]}]},
        "stories/the-west/draft.yaml": {"events": "", "opening": "The war in the west.", "sections": [
            {"number": "010", "id": "the-river", "years": "August – September 1914", "pages": [
                page("border-1914", "1914-08-02", proof=proved("the-west", "1914-08-02")),
                page("river-1914", "1914-08-05", battle="river-1914", phases=[
                    {"first": "1914-08-05", "last": "1914-08-08", "tells": "They cross."},
                    {"first": "1914-08-09", "last": "1914-08-12", "tells": "They go back."}]),
                page("town-1914", "1914-09-01", battle="town-1914", mentions=["march-1914"],
                     proof=proved("the-west", "1914-09-01"))]}],
            "notes": ["The losses are in doubt."]},
        "stories/the-east/draft.yaml": {"events": "", "opening": "The war in the east.", "sections": [
            {"number": "010", "id": "the-lakes", "years": "October 1914 – January 1915", "pages": [
                page("march-1914", "1914-10-01", proof=proved("the-east", "1914-10-01")),
                page("lakes-1914", "1914-10-10", battle="lakes-1914"),
                page("truce-1915", "1915-01-03", proof=proved("the-east", "1915-01-03"))]}]},
    }
    for head, count in (("west", 5), ("east", 5), ("the-west", 8), ("the-east", 8)):
        whole = f"sources/{head}.urls" if head in ("west", "east") else f"stories/{head}/sources.urls"
        folder = f"sources/.{head}" if head in ("west", "east") else f"stories/{head}/.sources"
        files[whole] = "".join(f"{PLACES[head].format(n)}  # a history\n" for n in range(1, count + 1))
        for n in range(1, count + 1):
            files[f"{folder}/{source(head, n).split('/', 1)[1]}"] = TEXT
    return copy.deepcopy(files)


def write(folder, name, data):
    file = folder / name
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(data if isinstance(data, str) else collection.dump(data))


def build(plans, change=None, made=True):
    """The collection under a folder of plans. With `made`, everything code makes of it: each story's events, the
    digest in its draft, the briefs, `plan.md` and `reading.md`."""
    files, folder = fresh(), plans / NAME
    if change:
        change(files)
    for name, data in files.items():
        if data is not None:
            write(folder, name, data)
    if made:
        settle(folder, files)
    return folder


def settle(folder, files=None):
    plan = collection.Collection(folder)
    for name in plan.members:
        text = plan.cut(name)
        if text:
            write(folder, f"stories/{name}/events.yaml", text)
            draft = (files or {}).get(f"stories/{name}/draft.yaml")
            if isinstance(draft, dict) and draft["events"] == "":
                write(folder, f"stories/{name}/draft.yaml", {**draft, "events": collection.sha(text)})
    plan = collection.Collection(folder)
    for name in plan.members:
        for file, text in zip(plan.brief_files(name), plan.brief(name) or ()):
            file.write_text(text)
    for file, text in ((plan.plan_file, plan.plan()), (plan.reading_file, plan.reading())):
        if text:
            file.write_text(text)
