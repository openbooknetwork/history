"""A claim the story turns on that Wikipedia alone gives: its mark `thin`, the ruling on it, and what each ruling does.
The story is a made-up one in a temporary folder, but for the last test, which reads the workflow of a real story."""

import pytest
from winslow.exceptions import TaskActionRequired

from story.claims import Claims, read_from
from story.fullplan import FullPlan
from story.markdown import claim_line
from story.rulings import Rulings
from tests.test_workflows import STORY, load

ARTICLE, BOOK = "Siege_of_Meaux.wiki", "barker-agincourt.txt"
WORDS = "the garrison of Meaux held out for seven months"
CLAIM = """\
  - id: "060.%s"
    type: Event
    says: "The garrison of Meaux holds out for seven months."
    standing: single
    pages: [meaux]
    quotes:
      - { file: %s, kind: %s, quote: "%s" }
"""
MARK = '    thin: "searched Barker and Monstrelet"\n'


@pytest.fixture
def story(tmp_path):
    for folder, name in ((".wikipedia", ARTICLE), (".references", BOOK)):
        (tmp_path / folder).mkdir()
        (tmp_path / folder / name).write_text(f"It is said that {WORDS} in all.")
    (tmp_path / ".plan" / "research").mkdir(parents=True)
    return tmp_path


def claims(story, *entries):
    (story / ".plan" / "research" / "060.yaml").write_text("claims:\n" + "".join(entries))
    return Claims(story, "060")


def wiki(number="1"):
    return CLAIM % (number, ARTICLE, "wikipedia", WORDS)


def rule(story, text):
    (story / ".plan" / "rulings.yaml").write_text(text)


def ruled(ruling, claim="060.1", reason="No book gives it."):
    return f'thin-claims:\n  - {{claim: "{claim}", ruling: {ruling}, reason: "{reason}"}}\n'


def test_a_marked_claim_is_whole_and_listed_with_what_was_searched(story):
    marked = claims(story, wiki() + MARK, wiki("2"))
    assert marked.lacks(["meaux"]) == []
    assert [(c["claim"], c["searched"]) for c in marked.thin] == [("060.1", "searched Barker and Monstrelet")]


@pytest.mark.parametrize("mark", ['    thin: ""\n', "    thin: true\n", "    thin: [Barker]\n"])
def test_a_mark_says_what_was_searched(story, mark):
    assert any("what was searched" in lack for lack in claims(story, wiki() + mark).lacks(["meaux"]))


def test_a_claim_a_better_source_gives_is_not_thin(story):
    book = CLAIM % ("1", BOOK, "scholarly", WORDS)
    assert claims(story, book).lacks(["meaux"]) == []
    assert any("no `thin`" in lack for lack in claims(story, book + MARK).lacks(["meaux"]))


def test_a_ruling_needs_its_word_and_its_reason(story):
    for text in (ruled("maybe"), ruled("tell", reason=""), "thin-claims: soon\n"):
        rule(story, text)
        assert Rulings(story).thin_ruled() == set()
    rule(story, ruled("tell"))
    assert Rulings(story).thin_ruled() == {"060.1"} and Rulings(story).thin_ruled("drop") == set()


def test_nothing_can_rest_on_a_dropped_claim(story):
    claims(story, wiki() + MARK, wiki("2"))
    assert read_from(story, ["060"])[1] == {"060.1", "060.2"}
    rule(story, ruled("drop"))
    assert read_from(story, ["060"])[1] == {"060.2"}


def test_a_ruling_holds_only_while_the_claim_bears_the_mark(story):
    # a better source found later, or an id given to another claim, leaves the claim in
    claims(story, CLAIM % ("1", BOOK, "scholarly", WORDS), wiki("2"))
    rule(story, ruled("drop"))
    assert read_from(story, ["060"])[1] == {"060.1", "060.2"}


def test_a_doubted_claim_has_its_doubt_in_the_text_plan(story):
    rule(story, ruled("doubt"))
    plan = FullPlan.__new__(FullPlan)
    plan.story = story
    page = {"id": "meaux", "rests_on": ["060.1"]}

    def lacks(entry):
        return plan.page_lacks([page], {"meaux": {}}, {"pages": {"meaux": entry}}, {"060.1"}, set())

    assert len(lacks({})) == 1 and "the doubt of the claim 060.1" in lacks({})[0]
    assert lacks({"disputes": [{"claim": "060.1", "how": "by one account"}]}) == []


def test_the_digest_shows_the_mark_and_keeps_the_line_of_any_other_claim(story):
    thin, plain = claims(story, wiki() + MARK, wiki("2")).entries
    assert claim_line(thin).endswith("wikipedia) Thin: wikipedia alone, searched Barker and Monstrelet")
    assert claim_line(plain).endswith(f"({ARTICLE}, wikipedia)")


def test_the_run_stops_for_the_rulings_until_each_claim_has_one(monkeypatch):
    plan = load("plan", STORY, monkeypatch)
    task = next(t for t in plan.tasks if t.get_name() == "agree-thin-claims")
    assert task.check()     # a story with no marked claim goes on
    waiting = {"claim": "010.1", "says": "It is so.", "searched": "searched Trevelyan", "pages": ["a-page"]}
    monkeypatch.setattr(Claims, "thin", property(lambda self: [waiting] if self.number == "010" else []))
    with pytest.raises(TaskActionRequired) as stop:
        task.check()
    assert "1 claims" in str(stop.value)
    monkeypatch.setattr(Rulings, "thin_ruled", lambda self, *rulings: {"010.1"})
    assert task.check()
