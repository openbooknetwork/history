"""No entry of a term is written before the owner agrees the list: the gate of `write-entries`
(story.glossary.Agreement), the chain around it, and the tool that writes the agreement
(story.tools.agree_terms)."""

import re
from pathlib import Path

import pytest
import yaml

from story.glossary import WAITS, Agreement, Terms
from story.tools import agree_terms
from story.tools.agree_terms import Refused, agree, show, strike
from tests import test_launcher
from tests.glossary_book import CORVUS, DONE, GALLEY, STORY, Book
from tests.test_launcher import local  # noqa: F401 - the fixture

ANCHOR = {"id": "anchor", "title": "Anchor", "what": "a hook that holds a ship", "page": "court", "word": "anchor",
          "entry": "new"}
OF_TERMS = ("pick-terms", "write-entries", "find-entry-images", "review-entries", "place-entry-images")


@pytest.fixture
def book(tmp_path, monkeypatch):
    return Book(tmp_path, monkeypatch)


def writer(book):
    """What one check says of the writer's task: its status and its message."""
    rounds = book.rounds("terms")
    return rounds.check()["write-entries"], rounds.said["write-entries"]


def waits(count):
    return "BLOCKED", WAITS.format(count)


def digest(story=STORY):
    return show(story)[-1].removeprefix("digest: ")


# The gate ------------------------------------------------------------------------------------------------------------

def test_a_list_nobody_agreed_blocks_the_writer_and_an_agreed_one_asks_for_it(book):
    book.list(CORVUS, GALLEY)
    assert writer(book) == waits(2)
    book.agree(CORVUS)
    assert writer(book) == waits(1)
    book.agree(CORVUS, GALLEY)
    assert writer(book)[0] == "ACTION REQUIRED"


def test_a_list_that_is_not_whole_gives_its_own_message(book):
    book.list({**CORVUS, "page": "no-such-page"})
    status, message = writer(book)
    assert status == "BLOCKED" and "the list of terms lacks" in message


@pytest.mark.parametrize("change", [{"title": "The corvus"}, {"word": "ships"}, {"page": "court", "word": "quay"},
                                    {"what": "a  boarding\nbridge"}])
def test_a_change_that_leaves_the_meaning_keeps_the_agreement(book, change):
    book.agree(CORVUS)
    book.list({**CORVUS, **change})
    assert writer(book)[0] == "ACTION REQUIRED"


def test_another_meaning_and_an_added_term_ask_again(book):
    book.agree(CORVUS)
    book.list({**CORVUS, "what": "a raven"})
    assert writer(book) == waits(1)
    book.list(CORVUS, GALLEY)
    assert writer(book) == waits(1)


def test_only_an_entry_bound_where_the_list_says_counts_as_done(book):
    book.list(CORVUS)
    # an entry of another story, which this one does not bind
    book.entry("corvus")
    assert writer(book) == waits(1)
    # bound on another page
    court = book.page("court")
    text = court.read_text()
    court.write_text(text.replace("quay", "[corvus](#corvus)"))
    assert writer(book) == waits(1)
    court.write_text(text)
    book.bind("war", "corvus", "corvus")
    assert writer(book)[0] != "BLOCKED"
    # bound on its page, on another word than the list's
    book.list({**CORVUS, "word": "ships"})
    assert writer(book) == waits(1)
    book.list(CORVUS)
    # an id the story's people have
    named = book.folder / ".plan" / "glossary" / "people-names.yaml"
    named.write_text(yaml.safe_dump([{"name": "Corvus", "id": "corvus"}]))
    assert writer(book) == waits(1)
    named.unlink()
    # an entry with no text
    (book.entries / "corvus" / "text" / "en.md").write_text("\n")
    assert writer(book) == waits(1)
    # the entry is a person's
    book.entry("corvus", kind="person")
    assert writer(book) == waits(1)
    # bound by hand, with no entry
    (book.entries / "corvus" / "entry.yaml").unlink()
    assert writer(book) == waits(1)


@pytest.mark.parametrize("text", ["", "corvus: [", "- corvus\n", "corvus\n", "corvus: owner\n",
                                  "corvus: {by: owner}\n",
                                  "corvus: {what: 0x_, by: owner}\n", "corvus: {what: !!int x, by: owner}\n"])
def test_a_file_of_another_form_agrees_nothing(book, text):
    book.list(CORVUS)
    book.agreement.file.write_text(text)
    assert writer(book) == waits(1)


def test_an_impossible_date_and_a_number_as_an_id_are_read(book):
    book.list({**CORVUS, "id": "1916"})
    book.agreement.file.write_text("1916: {what: a boarding bridge, by: owner, date: 2026-02-31}\n")
    assert writer(book)[0] == "ACTION REQUIRED"


# The chain -----------------------------------------------------------------------------------------------------------

def test_the_writer_starts_in_the_round_after_the_agreement(book):
    rounds = book.rounds("terms")
    statuses = rounds.go()
    assert rounds.started == ["glossary-picker"] and statuses["write-entries"] == "BLOCKED"
    assert rounds.said["write-entries"] == WAITS.format(2)
    agree(STORY, digest(), "owner")
    statuses = rounds.go()
    assert rounds.started[1] == "glossary-writer" and {statuses[name] for name in OF_TERMS} <= DONE


def test_a_finished_story_needs_no_agreement_and_starts_nobody(book):
    book.agree(CORVUS, GALLEY)
    book.rounds("terms").go()
    book.agreement.file.unlink()
    again = book.rounds("terms")
    statuses = again.go()
    assert {statuses[name] for name in OF_TERMS} <= DONE and again.started == []


def test_an_empty_list_completes_with_no_agreement(book):
    book.terms = []
    rounds = book.rounds("terms")
    statuses = rounds.go()
    assert {statuses[name] for name in OF_TERMS} <= DONE and rounds.started == ["glossary-picker"]


def test_a_run_of_the_people_alone_is_not_touched(book):
    statuses = book.rounds("people").go()
    assert statuses["review-people"] in DONE and statuses["write-entries"] == "SKIPPED"


def test_the_people_go_on_to_the_review_of_their_names_while_the_terms_wait(book):
    rounds = book.rounds("terms", "people")
    statuses = rounds.go()
    assert statuses["review-people-names"] in DONE and statuses["write-people"] not in DONE
    assert "people-writer" not in rounds.started and "glossary-writer" not in rounds.started
    agree(STORY, digest(), "owner")
    assert set(rounds.go().values()) <= DONE


def test_the_launcher_says_the_stop_beside_an_agent_that_is_stuck(book, local, monkeypatch, capsys):  # noqa: F811
    rounds = book.rounds("terms", "people", agents={"people-namer": lambda book, tasks: None})
    statuses = rounds.go()
    assert statuses["name-people"] == "ACTION REQUIRED"
    roster = [{"key": name, "groups": list(task.get_groups()), "agent_name": task.get_agent_name()}
              for name, task in rounds.tasks.items()]
    outcomes = {name: {"status": status.replace(" ", "_"), "signal_message": rounds.said.get(name)}
                for name, status in statuses.items()}
    monkeypatch.chdir(test_launcher.ROOT)
    test_launcher.rounds(test_launcher.a_winslow([outcomes], roster))
    lines = capsys.readouterr().out.strip().split("\n")
    assert f"BLOCKED write-entries: {WAITS.format(2)}" in lines and lines[-1].startswith("stuck: ")


# The tool ------------------------------------------------------------------------------------------------------------

def test_the_table_shows_each_term_what_waits_and_the_digest(book):
    book.list(CORVUS, GALLEY)
    book.agree(CORVUS, by="overseer")
    lines = show(STORY)
    assert "| corvus | Corvus | a boarding bridge | war | corvus | new | agreed by overseer |" in lines
    assert "| galley | Galley | a warship with oars | court | galley | new | waits |" in lines
    assert "1 of 2 terms wait for an agreement" in lines and re.fullmatch("digest: [0-9a-f]{12}", lines[-1])


@pytest.mark.parametrize("change", [{"what": "a raven"}, {"title": "Raven"}, {"word": "ships"}])
def test_an_agreement_holds_for_the_list_that_was_shown_alone(book, change):
    book.list(CORVUS)
    shown = digest()
    book.list({**CORVUS, **change})
    with pytest.raises(Refused, match="Show it again") as refused:
        agree(STORY, shown, "owner")
    # the new digest would be the way to agree a list that nobody was shown
    assert digest() not in str(refused.value)
    assert not book.agreement.file.exists()


def test_a_list_that_is_not_whole_is_neither_shown_nor_agreed(book):
    book.list({**CORVUS, "word": "raven"})
    with pytest.raises(Refused, match="not whole"):
        show(STORY)
    with pytest.raises(Refused, match="not whole"):
        agree(STORY, agree_terms.digest(book.agreement), "owner")
    assert not book.agreement.file.exists()


def test_a_later_agreement_keeps_the_earlier_ones_and_drops_what_left_the_list(book):
    book.list(CORVUS, GALLEY)
    agree(STORY, digest(), "owner", today="2026-12-29")
    book.list(CORVUS, ANCHOR)
    agree(STORY, digest(), "overseer", today="2026-12-30")
    assert yaml.safe_load(book.agreement.file.read_text()) == {
        "corvus": {"what": CORVUS["what"], "by": "owner", "date": "2026-12-29"},
        "anchor": {"what": ANCHOR["what"], "by": "overseer", "date": "2026-12-30"}}
    book.list({**CORVUS, "what": "a raven"}, ANCHOR)
    agree(STORY, digest(), "overseer", today="2026-12-31")
    assert book.agreement.read()["corvus"] == {"what": "a raven", "by": "overseer", "date": "2026-12-31"}


def test_the_owners_agreement_takes_the_place_of_the_overseers(book):
    book.list(CORVUS)
    agree(STORY, digest(), "overseer", today="2026-12-29")
    agree(STORY, digest(), "owner", today="2026-12-30")
    assert book.agreement.read()["corvus"] == {"what": CORVUS["what"], "by": "owner", "date": "2026-12-30"}
    agree(STORY, digest(), "overseer", today="2026-12-31")
    assert book.agreement.read()["corvus"]["by"] == "owner"


@pytest.mark.parametrize("call", [lambda shown: agree(STORY, shown, "owner"), lambda shown: strike(STORY, "corvus")])
def test_a_list_written_while_the_tool_works_is_left_as_it_is(book, monkeypatch, call):
    book.list(CORVUS)
    shown, read = digest(), Agreement.read

    def meanwhile(self):
        book.list(CORVUS, GALLEY)
        return read(self)

    monkeypatch.setattr(Agreement, "read", meanwhile)
    with pytest.raises(Refused):
        call(shown)
    assert Terms(book.folder).ids() == ["corvus", "galley"] and not book.agreement.file.exists()


def test_a_term_listed_twice_is_not_struck(book):
    book.list(CORVUS, {**CORVUS, "what": "a raven"})
    with pytest.raises(Refused, match="more than once"):
        strike(STORY, "corvus")
    assert Terms(book.folder).ids() == ["corvus", "corvus"]


def test_a_struck_term_that_comes_back_asks_again(book):
    book.list(CORVUS, GALLEY)
    agree(STORY, digest(), "owner")
    strike(STORY, "corvus")
    assert Terms(book.folder).ids() == ["galley"] == list(book.agreement.read())
    book.list(CORVUS, GALLEY)
    assert writer(book) == waits(1)


def test_a_term_that_is_done_or_not_listed_cannot_be_struck(book):
    book.list(CORVUS, GALLEY)
    book.entry("corvus")
    book.bind("war", "corvus", "corvus")
    before = Terms(book.folder).file.read_text()
    for id in ("corvus", "anchor"):
        with pytest.raises(Refused):
            strike(STORY, id)
    assert Terms(book.folder).file.read_text() == before


def test_the_command_line_refuses_with_status_1_and_takes_agree_and_by_together(book, capsys):
    book.list(CORVUS)
    with pytest.raises(SystemExit) as refused:
        agree_terms.main([STORY, "--agree", "000000000000", "--by", "owner"])
    assert "nothing is written" in str(refused.value.code)
    for args in (["--agree", digest()], ["--by", "owner"], ["--strike", "corvus", "--by", "owner"]):
        with pytest.raises(SystemExit):
            agree_terms.main([STORY, *args])
    assert not book.agreement.file.exists()
    agree_terms.main([STORY, "--agree", digest(), "--by", "owner"])
    assert "1 terms agreed by owner" in capsys.readouterr().out


# The words -----------------------------------------------------------------------------------------------------------

def test_the_command_finds_the_stop_by_the_gates_own_words():
    command = " ".join((Path(__file__).parents[1] / ".claude" / "commands" / "build-glossary.md").read_text().split())
    assert "wait for the owner's agreement" in WAITS and '"wait for the owner\'s agreement"' in command
    assert "agree_terms" not in WAITS
