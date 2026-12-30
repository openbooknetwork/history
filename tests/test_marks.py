"""The marks of the English texts (story.marks), the constraint that holds them (story.constraints.MarksHold), and the
tasks that hold it."""

import json
import re
from types import SimpleNamespace

import pytest
from winslow import ConstraintType, Producer

import early
import test_glossary
from story import changes, fingerprint, marks, selfcheck
from story.constraints import MarksHold, counted
from story.disk import CONTENT

PAGE = "content/a-story/pages/010-a/010-b"


def said(text):
    return [says for _, _, says in marks.faults(text)]


@pytest.mark.parametrize("text", [
    "The Emperor's men, the men's boats.", 'He says "it is lost" and goes.', "In 336–335 BC, the Albert–Bapaume road.",
    "The plague, October – December 1348, and 8th – 11th centuries.", 'He writes: "we go — at once … or never".',
    "About 1,400\u00a0m wide, at −24\u00a0°C.", "| a | b |\n|---|---|\n| c   | d |", "One.\n\n---\n\nTwo.  \nThree.",
    "@image the-king--a", "See [the note](https://a.org/it’s--x) and `a--b`.", "A note.\\*\\*\\* It ends.",
    "1330 – today, May – June, Spring – summer 1347, Mid – late July.", "[a](http://x.org/a_(b)--c)", "1.  one\n-  two", "About 5\u00a0€.",
    "<!-- a — note -->", "Prince İsmâil, ʿAlī and Žižka."])
def test_a_right_text_has_no_fault(text):
    assert said(text) == []


@pytest.mark.parametrize("text, says", [
    ("Athens’s", "`'`"), ("the ‘Bull’", "`'`"), ("“lost”", '`"`'), ("He goes — at last.", "no em dash"),
    ("The king – an old man – rides.", "never as a break"), ("The king– rides.", "never as a break"),
    ("He came in 1914 – and left.", "never as a break"), ("The 5th Army – tired – fell back.", "never as a break"),
    ("He waits… and goes.", "no ellipsis"), ("He waits...", "`…`"), ("a -- b", "double hyphen"),
    ("two  spaces", "one space"), ("soft\u00adhyphen", "invisible"), ("zero\u200bwidth", "invisible"),
    ("the\u00a0king", "no-break space"), ("a − b", "minus")])
def test_a_wrong_mark_is_named_with_the_right_one(text, says):
    found = said(text)
    assert found and all(says in line for line in found)


def test_an_image_line_hides_nothing_after_it():
    assert [line for line, _, _ in marks.faults("One.\n\n@image a\n\nThe king’s men.\nAnd the queen’s.")] == [5, 6]


def test_a_quotation_ends_with_its_paragraph():
    assert said('A mark " is missing.\n\nHe goes — at last.\n\nAnother " here.') == [marks.OUTSIDE[0][1]]
    assert said("“we go — now”") == ['`"`', '`"`']  # its dash is its source's, its quotes are ours


def test_the_fields_a_reader_sees_are_read_and_no_other():
    def lines(name, text):
        return marks.work_faults({name: text}, "a-story")

    assert lines(f"{PAGE}/text/en.md", "It’s.") == [f'{PAGE}/text/en.md: line 1: "It’s.": `\'`']
    assert lines(f"{PAGE}/text/fr.md", "L’armée.") == []
    page = "title: A’s\ndate: May\nsources: [B’s book]\nemblem:\n  units: [{name: C’s men, side: d’x}]\n"
    assert [re.search(r"yaml: (\S+):", line)[1] for line in lines(f"{PAGE}/page.yaml", page)] == [
        "title", "emblem.units.0.name"]
    assert len(lines(f"{PAGE}/markers.yaml", "a: {label: A’s, note: B’s, image: c’s}")) == 2
    image = "content/a-story/shared/images/x-1/image.yaml"
    assert len(lines(image, "caption: A’s\ncredit: B’s\nsource: C’s")) == 1
    entry = "content/shared/glossary/x/entry.yaml"
    assert len(lines(entry, "title: A’s\nrole: B’s\nalso: [C’s]\nsources: [D’s]\nnative: {text: E’s, lang: fr}")) == 2
    card = "name: A’s\nsides: [{name: B’s, commanders: [C’s], forces: [{name: D’s, strength: 5}]}]"
    assert len(lines("content/a-story/shared/battles/x/battle.yaml", card)) == 4
    assert lines("content/a-story/.plan/010/text.yaml", "title: A’s") == []
    one = json.dumps({"type": "Feature", "properties": {"name": "A’s"}})
    many = json.dumps({"type": "FeatureCollection", "features": [json.loads(one), {"properties": None}]})
    assert len(lines(f"{PAGE}/routes/a.geojson", one)) == len(lines(f"{PAGE}/routes/a.geojson", many)) == 1
    assert lines(f"{PAGE}/routes/a.geojson", "[]") == lines(f"{PAGE}/routes/a.geojson", "{") == []
    assert lines(f"{PAGE}/page.yaml", "a: [") == lines(f"{PAGE}/page.yaml", "") == []


def test_the_shared_part_of_the_maps_is_read_and_another_part_is_not():
    maps = {"b": {"title": "A’s"}, "shared markers": {"m": {"label": "B’s"}}}
    assert len(marks.work_faults({"part": json.dumps(maps)}, "a-story")) == 2
    assert marks.work_faults({"part": json.dumps({"b": {"title": "A’s"}})}, "a-story") == []


def test_a_picture_taken_over_from_a_story_keeps_its_caption():
    rows = "- {placeholder: a, image: x-1, moved: true}\n- {placeholder: b, image: y-2}\n"
    work = {"content/a-story/.plan/glossary/images.yaml": rows,
            "content/shared/images/x-1/image.yaml": "caption: A’s", "content/shared/images/y-2/image.yaml": "caption: B’s"}
    assert [line.split("/")[3] for line in marks.work_faults(work, "a-story")] == ["y-2"]


def test_a_story_older_than_the_rule_answers_for_the_glossary_alone():
    old = marks.BEFORE_MARKS[0]
    work = {f"content/{old}/pages/010-a/010-b/text/en.md": "It’s.", "part": json.dumps({"shared markers": {"m": {"label": "B’s"}}}),
            f"content/{old}/.plan/glossary/people-names.yaml": "- {name: A, title: A’s}",
            "content/shared/glossary/x/text/en.md": "It’s."}
    assert len(marks.work_faults(work, old)) == 2 and len(marks.work_faults(work, "a-new-story")) == 4
    assert all((CONTENT / name).is_dir() for name in marks.BEFORE_MARKS)


class Asked(Exception):
    pass


@pytest.fixture
def held(tmp_path, monkeypatch):
    """The constraint on a producer whose work is the snapshot the test gives."""
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path)

    def apply(work):
        asked = []

        def ask(message, context=None):
            asked.append((message, context))
            raise Asked

        (tmp_path / "now.json").write_text(json.dumps(work))
        task = SimpleNamespace(review_fingerprint=lambda: "now", story=CONTENT / "a-story", require_action=ask)
        try:
            assert MarksHold({}).apply(task) is True
        except Asked:
            return asked[0]
        return None

    return apply


def test_the_constraint_asks_for_action_and_never_rejects(held):
    assert held({"part": "{}", f"{PAGE}/text/en.md": "It's."}) is None
    assert held({"part": "{}", f"{PAGE}/text/en.md": None}) is None  # not written: the task's own check says so
    message, context = held({f"{PAGE}/text/en.md": "It’s."})
    assert message == f"{counted(1, 'mark')} of the texts breaks the rule" and len(context["marks"]) == 1
    message, context = held({f"{PAGE}/text/en.md": "It’s. " * 90})
    assert message.startswith("90 marks") and context["marks"][-1] == "and 50 more"


# The producers whose work a reader sees no English of, by workflow: a new producer goes here or holds MarksHold.
SILENT = {"build": set(), "glossary": {"pick-terms", "pick-people"},
          "plan": {"write-claims", "design-map"}}
HOLDS = {"build": {"write-texts", "build-battle", "draw-maps", "draw-zones", "find-images"},
         "glossary": {"write-entries", "write-people", "name-people", "find-entry-images", "find-person-images"},
         "plan": {"write-plan", "write-battle-plan"}}


@pytest.mark.parametrize("name", HOLDS)
def test_every_producer_of_a_text_holds_the_constraint_and_no_reviewer(monkeypatch, name):
    # a story with a battle in phases, so that the battle's own tasks are there
    story = "ww1-west-1917"
    tasks = (test_glossary.loaded(monkeypatch, "terms", "people", story=story) if name == "glossary"
             else early.load(name, story, monkeypatch)).tasks
    holds = {task.get_name() for task in tasks
             if any(isinstance(c, MarksHold) for c in task._constraint_instances.get(ConstraintType.SUCCESS, ()))}
    producers = {task.get_name() for task in tasks if isinstance(task, Producer)}
    assert holds <= producers and producers - holds <= SILENT[name], producers - holds
    assert holds == HOLDS[name]


def test_a_change_of_the_apostrophe_alone_is_no_change_of_fact():
    assert changes._prose("Serbia’s army", "Serbia's army") == "wording"
    assert changes._prose("Serbia’s army", "Russia's army") == "fact"


def test_a_reviewers_own_slip_is_said_before_it_hands_its_round_in(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path)
    monkeypatch.setattr(selfcheck, "reports", lambda *args: [])
    entry = "content/shared/glossary/x/text/en.md"
    for name, text in {"a": "A gun.", "b": "A king’s gun."}.items():
        (tmp_path / f"{name}.json").write_text(json.dumps({"part": "{}", entry: text}))
    monkeypatch.setattr(fingerprint, "fingerprint", lambda *args: "b")
    with pytest.raises(SystemExit) as stop:
        fingerprint.main(["a-story", "entries", "--since", "a", "--round", str(tmp_path / "review-entries-1" / "review-1")])
    out = capsys.readouterr().out
    assert stop.value.code == 1 and out.startswith(f"marks: {entry}: line 1") and "after" not in out


def test_a_file_of_an_odd_shape_is_no_error():
    # an error puts the task in ERROR, and the launcher starts nobody for it
    for name, text in {f"{PAGE}/page.yaml": "date: 1942-02-30", "content/shared/glossary/x/entry.yaml": "died: 1431-02-30",
                       f"{PAGE}/routes/a.geojson": '{"properties": ["a"]}', f"{PAGE}/routes/b.geojson": '{"features": 5}',
                       "content/a-story/.plan/images/010.yaml": "5", "part": "[]"}.items():
        assert marks.work_faults({name: text}, "a-story") == []


def test_the_zones_of_a_story_with_stages_by_rule_are_read_from_the_part():
    part = {"zones.yaml": {"rome": {"name": "Rome’s land"}}}
    assert len(marks.work_faults({"part": json.dumps(part)}, "a-story")) == 1


def test_a_reviewer_is_not_asked_for_a_file_it_did_not_change_nor_for_a_picture_taken_over():
    picture, text = "content/shared/images/x-1/image.yaml", f"{PAGE}/text/en.md"
    work = {"content/a-story/.plan/glossary/images.yaml": "- {placeholder: a, image: x-1, moved: true}",
            picture: "caption: A’s", text: "It’s."}
    assert marks.work_faults(work, "a-story", only={picture}) == []
    assert len(marks.work_faults(work, "a-story", only={text})) == 1


def test_a_build_that_reuses_a_picture_of_the_book_leaves_its_caption():
    own, book = "content/a-story/shared/images/x-1/image.yaml", "content/shared/images/y-2/image.yaml"
    work = {"content/a-story/.plan/images/010.yaml": "- {placeholder: a, image: x-1}\n- {placeholder: b, image: y-2}",
            own: "caption: A’s", book: "caption: B’s"}
    assert [line.split(":")[0] for line in marks.work_faults(work, "a-story")] == [own]
