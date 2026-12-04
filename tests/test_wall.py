"""The wall with the real tasks of the build: real round files in a scratch reviews folder, the text producer's own
`accepts_change`, and who is asked by Winslow's own review states. The story of content/ was built before the wall,
and is read here as one built with it."""

import json
import shutil

import pytest
from winslow.conf import settings
from winslow.review import ReviewState
from winslow.review import mixins

from story import changes, reviews
from story.disk import CONTENT
from tests.test_workflows import STORY, load

ALL = {"check-texts", "review-texts", "edit-story", "read-story", "audit-story", "revise-facts", "revise-wording"}


@pytest.fixture(scope="module")
def build(tmp_path_factory):
    if not (CONTENT / STORY).is_dir():
        pytest.skip(f"{STORY} is not in content/")
    folder, patch = tmp_path_factory.mktemp("wall"), pytest.MonkeyPatch()
    settings.ENV   # the settings load before one of them is set
    patch.setattr(settings, "REVIEWS_DIR", str(folder / "reviews"))
    patch.setattr(changes, "SNAPSHOTS", folder / "snapshots")
    patch.setattr(changes, "BEFORE_WALL", ())
    workflow = load("build", STORY, patch)
    producer = next(task for task in workflow.tasks if task.get_name() == "write-texts")
    now = producer.review_fingerprint()
    snapshot = changes.load(now)
    name = next(n for n in sorted(snapshot) if n.endswith("text/en.md") and " the " in snapshot[n])
    # two earlier versions of the section: one with another word, one with another year
    words, fact = dict(snapshot), dict(snapshot)
    words[name] = snapshot[name].replace(" the ", " that ", 1)
    fact[name] = snapshot[name] + "\nIt was 1859.\n"
    for key, files in (("words", words), ("fact", fact)):
        (changes.SNAPSHOTS / f"{key}.json").write_text(json.dumps(files))
    assert changes.computed("words", now) == ["wording"] and changes.computed("fact", now) == ["fact"]
    yield workflow, producer, now, folder / "reviews"
    patch.undo()


def asked(build, author, before, named):
    """The task names of the reviewers that Winslow asks for the producer after one recorded change of it: every
    reviewer has read the version before, then `author` changes it to the version now and names the change."""
    workflow, producer, now, folder = build
    shutil.rmtree(folder, ignore_errors=True)
    reviews._CHANGED.clear()
    # Winslow asks a producer once in a process for each change: each case here is a build of its own
    mixins._ACCEPTED.clear()
    by_name = {reviewer.get_name(): reviewer for reviewer in producer.reviewers}
    assert set(by_name) == ALL

    def write(reviewer, number, **fields):
        path = reviewer.review_folder.round_path(number) / f"{producer.identity_key}.yaml"
        path.parent.mkdir(parents=True)
        path.write_text(json.dumps({"failures": [], "actioned": False, "fingerprint": before, **fields}))

    for reviewer in by_name.values():
        write(reviewer, 1)
    write(by_name[author], 2, after=now, changes=named, fixed=[{"page": "a-page", "did": "Claim 010.1."}])
    states = {name: next(r.state for r in reviewer.review_states() if r.producer == producer.identity_key)
              for name, reviewer in by_name.items()}
    assert set(states.values()) <= {ReviewState.REVIEW, ReviewState.PASSED}
    accepted = producer.accepts_change(frozenset(named), before, now)
    return {name for name, state in states.items() if state is ReviewState.REVIEW}, accepted


@pytest.mark.parametrize("author, before, named, expected", [
    # the editor's change of words: the wording seat alone
    ("edit-story", "words", ["story-wording"], {"revise-wording"}),
    # the editor's change of a fact: the auditor and both seats, and no reviewer of the section
    ("edit-story", "fact", ["story-fact"], {"audit-story", "revise-facts", "revise-wording"}),
    # the reader's change of words
    ("read-story", "words", ["story-wording"], {"revise-wording"}),
    # the auditor's change of a fact: the editor and both seats
    ("audit-story", "fact", ["story-fact"], {"edit-story", "revise-facts", "revise-wording"}),
    # the fact seat's change: the wording seat alone, and nobody before it
    ("revise-facts", "fact", ["revise-fact"], {"revise-wording"}),
    ("revise-wording", "words", ["revise-wording"], set()),
    # a fix of the section reviewer: of words, the wording seat; of a fact, everyone after it and the fact checker
    ("review-texts", "words", ["section-wording"], {"revise-wording"}),
    ("review-texts", "fact", ["section-fact"],
     {"check-texts", "edit-story", "audit-story", "revise-facts", "revise-wording"}),
    ("check-texts", "fact", ["section-fact"],
     {"review-texts", "edit-story", "audit-story", "revise-facts", "revise-wording"}),
])
def test_a_typed_change_of_a_text_asks_the_reviewers_of_its_type_alone(build, author, before, named, expected):
    found, accepted = asked(build, author, before, named)
    assert accepted and found == expected
    # the reader names no type of a text: no typed change of one asks it
    assert "read-story" not in found


@pytest.mark.parametrize("author, before, named", [
    ("edit-story", "fact", ["section-fact"]),                       # the name of another compartment
    ("revise-facts", "fact", ["story-fact"]),
    ("edit-story", "fact", ["story-fact", "section-wording"]),      # a mix of two compartments
    ("edit-story", "fact", ["story-wording"]),                      # words named for a changed year
    ("edit-story", "fact", ["fact"]),                               # the plain name: not declared with the wall
    ("read-story", "words", ["wording"]),
])
def test_a_change_named_wrong_is_refused_and_asks_every_reviewer(build, author, before, named):
    found, accepted = asked(build, author, before, named)
    # its author too: Winslow reads a refused change as an untyped one
    assert not accepted and found == ALL
