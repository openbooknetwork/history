"""The review of a story's list of articles, as `outline` runs it: `review-articles` holds each fetched article
against the note of its line, a tool writes the round from the reviewer's answers, and a `not-same` goes back to
the research coordinator. On the story of tests/early.py, with Winslow's headless runner and the launcher's real
rounds, a function in place of each agent, and no model. The two wrong articles are the two of the sea story's
run: a title that leads to a chapter of a book, and one that leads to a ship."""

import yaml

from story import rules
from story.articles import Articles
from story.forms import files as forms_files
from story.tools import articles as tool
from tests import early, new_form_story
from tests.early import root  # noqa: F401 - the fixture

ASKS, BLOCKED, FAILED = "ACTION REQUIRED", "BLOCKED", "FAILED"
NO_REVIEW = "the list of articles has no passed review"
READERS = ("find-references", "write-source-map")
ANSWERS = ".plan/articles.yaml"
WRONG = {
    "Battle_of_Gibeon": (
        "the fight at Gibeon in South West Africa, 1915",
        "'''Joshua 10''' is the tenth chapter of the [[Book of Joshua]], as the fetched file of the sea story has it.",
    ),
    "Battle_of_Trindade": (
        "the Carmania sinks the Cap Trafalgar, 14 September 1914",
        "'''SS ''Cap Trafalgar''''' was a German ocean liner, as the fetched file of the sea story has it in its text.",
    ),
}
WHY = {title: f"The line names {note}. The article is another thing." for title, (note, _) in WRONG.items()}


def articles(files):
    """Each article of the story with an opening and an infobox of the shape a fetch gives, before what it had."""
    for name in early.ARTICLES:
        words = name.replace("_", " ")
        box = f"{{{{Infobox military conflict\n| conflict = {words}\n| date = {{{{start date|1914|8|26|df=y}}}}\n}}}}"
        lead = (f"{{{{Short description|An article of the story}}}}\n{box}\n'''{words}''' is what this article of "
                f"the story is about, in a first paragraph that is long enough to be one.\n\n== History ==\n")
        files[f".wikipedia/{name}.wiki"] = lead + files[f".wikipedia/{name}.wiki"]
        address = f"https://en.wikipedia.org/wiki/{name}"
        files[f".wikipedia/{name}.infobox.txt"] = f"{address}\n\n{box}\n" + files.get(
            f".wikipedia/{name}.infobox.txt", "")
    files[ANSWERS] = None


def wrong(files):
    """The two wrong titles on the list, fetched, and with their rows in the source map as any article has."""
    articles(files)
    rows = ""
    for title, (note, opens) in WRONG.items():
        files["wikipedia.urls"] += f"https://en.wikipedia.org/wiki/{title}  # {note}\n"
        files[f".wikipedia/{title}.wiki"] = f"{opens}\n\n== Text ==\nThe article.\n"
        files[f".wikipedia/{title}.infobox.txt"] = f"https://en.wikipedia.org/wiki/{title}\n\n(no infobox)\n"
        rows += f'| `{title}.wiki` | Wikipedia, "{title}" | wikipedia | the men (020) |\n'
    files[".plan/sources.md"] = files[".plan/sources.md"].replace(
        "\n\n## 010 the-march", f"\n{rows}\n## 010 the-march")


def outline(root, monkeypatch):  # noqa: F811
    return early.load("outline", early.STORY, monkeypatch, root / "content")


def task(workflow, name):
    return next(one for one in workflow.tasks if one.get_name() == name)


def next_round(workflow):
    folder = task(workflow, "review-articles").review_folder
    return folder.round_path(folder.last_round + 1)


def rounds(workflow):
    return task(workflow, "review-articles").review_folder.last_round


def answer(story, workflow, not_same=()):
    """What the reviewer does: the answers, then the round from them by the tool. The tool's status and lines."""
    new_form_story.answered(story, {title: WHY[title] for title in not_same})
    return tool.write_round(story, next_round(workflow))


def take_off(story):
    """What the coordinator does with the two failures: the two lines off the list, and no file deleted."""
    urls = story / "wikipedia.urls"
    urls.write_text("".join(line for line in urls.read_text().splitlines(True)
                            if not any(title in line for title in WRONG)))


def left_over(story):
    return sorted(file.name for title in WRONG for file in (story / ".wikipedia").glob(f"{title}.*"))


def test_a_list_with_no_review_asks_the_source_reviewer_and_holds_its_readers(root, monkeypatch):  # noqa: F811
    story = early.build(root, articles)
    found = early.batch(outline(root, monkeypatch))
    review = found["review-articles"]
    assert (review.status, review.message) == (ASKS, "the work is not reviewed as it stands")
    assert review.agent == "source-reviewer"
    context = review.context
    assert context["instructions"] == "workflows/outline/tasks/source_reviewer/review_articles.md"
    assert context["first command"] == f"uv run python -m story.tools.articles {early.STORY}"
    assert context["second command"].startswith(f"{context['first command']} --round ")
    assert context["second command"].endswith("/review-1")
    assert context["answers"] == str((story / ANSWERS).relative_to(early.disk.ROOT))
    for name in READERS:
        assert (found[name].status, found[name].message) == (BLOCKED, NO_REVIEW), name
    assert found["find-articles"].status in early.PASSING and found["fetch-articles"].status in early.PASSING


def test_a_not_same_goes_back_to_the_coordinator_and_a_changed_list_is_reviewed_again(root, monkeypatch):  # noqa: F811
    story = early.build(root, wrong)
    workflow = outline(root, monkeypatch)
    assert early.batch(workflow)["review-articles"].status == ASKS
    status, said = answer(story, workflow, WRONG)
    assert (status, said) == (0, ["round written: 5 same, 2 not-same. Check the task."])

    found = early.batch(workflow)
    back = found["find-articles"]
    assert (back.status, back.message, back.agent) == (ASKS, "the reviews have failures", "research-coordinator")
    assert back.context["instructions"] == "workflows/outline/tasks/research_coordinator/find_articles.md"
    assert back.context["file"].endswith("wikipedia.urls")
    (failures,) = back.context["failures"].values()
    assert [failure["title"] for failure in failures] == list(WRONG)
    assert [failure["says"] for failure in failures] == list(WHY.values())
    # the reviewer waits for the list to change
    assert found["review-articles"].status == BLOCKED and "find-articles" in found["review-articles"].message
    for name in READERS:
        assert (found[name].status, found[name].message) == (BLOCKED, NO_REVIEW), name

    # the coordinator takes the two lines off: their files are of no line, and the fetch's own run removes them
    take_off(story)
    found = early.batch(workflow)
    fetch = found["fetch-articles"]
    assert (fetch.status, fetch.message) == (FAILED, "4 files of .wikipedia/ are of no line of wikipedia.urls")
    assert fetch.context["left_over"] == left_over(story) and len(left_over(story)) == 4
    assert found["review-articles"].status == BLOCKED
    early.batch(workflow, "run")
    assert left_over(story) == []
    found = early.batch(workflow)
    assert found["fetch-articles"].status in early.PASSING and found["find-articles"].status in early.PASSING
    assert (found["review-articles"].status, found["review-articles"].message) == (
        ASKS, "the work is not reviewed as it stands")
    assert found["review-articles"].context["second command"].endswith("/review-2")
    # the answers of the first round are of another list
    assert sorted({fault.rule for fault in rules.run("article-review", story).faults}) == ["O32", "O33"]
    status, said = tool.write_round(story, next_round(workflow))
    assert status == 1 and rounds(workflow) == 1 and "no round is written" in said[0]

    assert answer(story, workflow) == (0, ["round written: 5 same, 0 not-same. Check the task."])
    found = early.batch(workflow)
    assert {name: (one.status, one.message) for name, one in found.items() if one.status not in early.PASSING} == {}
    # a second run of the workflow asks nobody
    again = early.batch(outline(root, monkeypatch))
    assert {name: one.status for name, one in again.items() if one.status not in early.PASSING} == {}


def test_the_tool_writes_one_round_for_one_set_of_answers_and_refuses_the_rest(root, monkeypatch):  # noqa: F811
    story = early.build(root, articles)
    workflow = outline(root, monkeypatch)
    first = next_round(workflow)
    assert tool.write_round(story, first) == (1, ["articles.yaml is not written: write the answers first"])

    # one title left out, and one the list does not have
    new_form_story.answered(story)
    file = story / ANSWERS
    answers = yaml.safe_load(file.read_text())
    answers["articles"][0]["title"] = "Battle_of_Gibeon"
    file.write_text(new_form_story.dump(answers))
    status, said = tool.write_round(story, first)
    assert status == 1 and rounds(workflow) == 0
    assert "articles.yaml: one entry for the article `Tannenberg` of wikipedia.urls, and it has 0" in said
    assert "articles.yaml: no entry for `Battle_of_Gibeon`, which no line of wikipedia.urls names" in said

    # a `not-same` with no reason is no answer
    new_form_story.answered(story, {"Tannenberg": "x"})
    answers = yaml.safe_load(file.read_text())
    del answers["articles"][0]["why"]
    file.write_text(new_form_story.dump(answers))
    status, said = tool.write_round(story, first)
    assert status == 1 and rounds(workflow) == 0 and "`why`, since its answer is not-same" in said[1]

    new_form_story.answered(story)
    assert tool.write_round(story, first.with_name("review-2"))[0] == 1 and rounds(workflow) == 0
    assert tool.write_round(story, first)[0] == 0 and rounds(workflow) == 1
    written = yaml.safe_load((first / f"{task(workflow, 'find-articles').identity_key}.yaml").read_text())
    assert written == {"failures": [], "actioned": False, "fingerprint": Articles(story).fingerprint()}
    # asked again with the same answers, by the old path or the next: no second round
    for path in (first, next_round(workflow)):
        assert tool.write_round(story, path) == (0, ["the round is written: check the task"])
    assert rounds(workflow) == 1
    assert early.batch(workflow)["review-articles"].status in early.PASSING


def test_a_round_written_by_hand_opens_nothing(root, monkeypatch):  # noqa: F811
    """Winslow's state of a review is read from the round alone. A round with no failures and no answers behind
    it, or with a `not-same` among them, leaves the reviewer asked and its readers waiting."""
    story = early.build(root, wrong)
    workflow = outline(root, monkeypatch)
    review = task(workflow, "review-articles")
    review.write_review({}, review.get_fingerprints())
    found = early.batch(workflow)
    assert (found["review-articles"].status, found["review-articles"].message) == (ASKS, "articles.yaml is not written")
    for name in READERS:
        assert (found[name].status, found[name].message) == (BLOCKED, NO_REVIEW), name

    new_form_story.answered(story, WHY)
    found = early.batch(workflow)
    assert (found["review-articles"].status, found["review-articles"].message) == (
        ASKS, "the round is not the answers' round: run the second command")
    for name in READERS:
        assert (found[name].status, found[name].message) == (BLOCKED, NO_REVIEW), name
    assert found["find-articles"].status in early.PASSING

    # the tool then writes the round the answers make, and the failures reach the coordinator
    assert tool.write_round(story, next_round(workflow))[0] == 0 and rounds(workflow) == 2
    assert early.batch(workflow)["find-articles"].message == "the reviews have failures"


def test_the_launcher_runs_the_review_the_way_back_and_the_review_again(root, monkeypatch):  # noqa: F811
    story = early.build(root, wrong)
    workflow = outline(root, monkeypatch)

    def reviewer(live, name, sent):
        context = live.context(name)
        assert context["first command"].endswith(early.STORY)
        path = context["second command"].split(" --round ")[1]
        new_form_story.answered(story, {title: WHY[title] for title in WRONG if title in Articles(story).titles})
        assert tool.write_round(story, path)[0] == 0

    def coordinator(live, name, sent):
        assert [failure["title"] for failure in next(iter(live.context(name)["failures"].values()))] == list(WRONG)
        take_off(story)

    live = early.Live(workflow, monkeypatch, {"source-reviewer": reviewer, "research-coordinator": coordinator}).go()
    assert live.names() == ["source-reviewer", "research-coordinator", "source-reviewer"]
    assert not live.rounds[-1]
    # the coordinator deleted nothing: the fetch took the files of the two titles away
    assert left_over(story) == [] and rounds(workflow) == 2
    found = early.batch(workflow)
    assert {name: (one.status, one.message) for name, one in found.items() if one.status not in early.PASSING} == {}


def test_a_story_listed_before_the_review_is_as_it_was(root, monkeypatch):  # noqa: F811
    """The change off: a list with the two wrong titles and no answers passes, as it did in the sea story's run,
    its files stay, and the review is no task of the story."""
    monkeypatch.setattr(forms_files, "LISTED_BEFORE_REVIEW", (*forms_files.LISTED_BEFORE_REVIEW, early.STORY))
    story = early.build(root, wrong)
    workflow = outline(root, monkeypatch)
    found = early.batch(workflow)
    assert (found.pop("review-articles").status, len(left_over(story))) == ("SKIPPED", 4)
    assert {name: (one.status, one.message) for name, one in found.items() if one.status not in early.PASSING} == {}
    assert task(workflow, "find-articles").review_fingerprint() == ""
    assert rules.run("article-review", story).unwritten is None and not (story / ANSWERS).exists()
    status, said = tool.write_round(story, next_round(workflow))
    assert status == 1 and "has no review" in said[0] and rounds(workflow) == 0
    # a file of no line stays where it is: the fetch of a built story removes nothing
    take_off(story)
    early.batch(workflow, "run")
    assert len(left_over(story)) == 4 and early.batch(workflow)["fetch-articles"].status in early.PASSING


def test_answers_of_an_earlier_list_open_nothing_under_a_round_by_hand(root, monkeypatch):  # noqa: F811
    """The answers pass and their round is written. Then a note changes, and a hand writes a passing round on the
    new list: Winslow's state says passed, the answers are of the old list, and the readers still wait."""
    story = early.build(root, articles)
    workflow = outline(root, monkeypatch)
    assert answer(story, workflow)[0] == 0
    assert {name: one.status for name, one in early.batch(workflow).items() if one.status not in early.PASSING} == {}

    urls = story / "wikipedia.urls"
    urls.write_text(urls.read_text().replace("# Tannenberg", "# the battle of 1914 in East Prussia"))
    review = task(workflow, "review-articles")
    review.write_review({}, review.get_fingerprints())
    found = early.batch(workflow)
    assert found["review-articles"].status == ASKS
    (stale,) = found["review-articles"].lacks
    assert stale.startswith("articles.yaml: `read` as the first line of the file the first command writes now")
    for name in READERS:
        assert found[name].status == BLOCKED and "the review of the articles" in found[name].message, name
    assert tool.write_round(story, next_round(workflow))[0] == 1 and rounds(workflow) == 2


def test_a_list_that_does_not_stand_has_no_file_removed(root, monkeypatch):  # noqa: F811
    """A line that lost its `http` names no article, so its files are of no line. The fetch waits for the list
    and its run is not started: the files of a line that is only written wrong stay."""
    story = early.build(root, articles)
    workflow = outline(root, monkeypatch)
    urls, folder = story / "wikipedia.urls", story / ".wikipedia"
    was, files = urls.read_text(), sorted(file.name for file in folder.iterdir())
    for broken in (was.replace("https://en.wikipedia.org/wiki/Tannenberg", "en.wikipedia.org/wiki/Tannenberg"), ""):
        urls.write_text(broken)
        assert task(workflow, "fetch-articles").wikipedia.left_over
        assert early.batch(workflow, "run")["fetch-articles"].status == BLOCKED
        assert sorted(file.name for file in folder.iterdir()) == files
