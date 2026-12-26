"""A name the names do not write, end to end: from the claim that says it, through the plan that writes it, to the
text of `build`, on the story of tests/new_form_story.py with no agent.

The fault it replays: a writer of `build` wrote "Congress", "the Senate" and "the House of Representatives", the
build's names check refused each, and nobody of `build` may change the names. The claims and the plan had held the
words all along, and no check of `plan` had read them. So the test plays what each agent of `plan` does when its
task asks it, and nothing when no task asks: with the rules N9 and N7 the names are put right before `build`, and
without them the build step fails as the real run did.

The build step is the writer's own check, `SectionTexts.check_lacks`, with the map engine's command answered by
nothing: the engine needs built maps, and its lines are no part of this fault. The linter runs as it does for the
writer, so each text here has the length of a page: the test reads every line the writer's task would get."""

import sys

import pytest
import yaml

from story import markdown, rules
from story.pagelists import PageLists
from story.texts import SectionTexts
from tests import early
from tests import test_validation_workflows as flows
from tests.early import root  # noqa: F401 - the fixture
from tests.new_form_story import BATTLE, claim, dump, quote

ASKS, BLOCKED = flows.ASKS, flows.BLOCKED
PLAN, PLAN_ASKS = "write-plan 020", "plan-020"
HOUSE_RULE = "The lower house of the parliament is the House of Representatives."
BODIES = "Bodies of the United States: Congress, with its two houses, the Senate and the House of Representatives."
# The linter refuses a text of under 150 words. Were the texts short, the build step could only be read through a
# filter on the lines of the names check, and a line of another check would pass unseen.
REST = (
    "The vote comes late in the day, after long hours of talk in both houses. The members ask how many men the army "
    "has lost, and how many more it needs before the winter. The answer is short. The army needs the reserves now, "
    "and it cannot wait for the spring. The older members remember the last war, and they do not want another one "
    "like it. The younger ones want the matter closed before the week is out. The count is taken twice, since the "
    "first count is in doubt. The second count leaves no doubt at all. The reserves are called up the next morning, "
    "and the first trains leave for the front within three days. The men who board them do not know where they go. "
    "The people in the towns along the line come out to watch them pass, and some of them bring bread and water "
    "for the road.\n"
)
TEXT = f"Hindenburg goes before Congress. The Senate agrees, and the House of Representatives votes. {REST}"
PAGE = "content/a-story/pages/020-the-battle/040-after/text/en.md"
REFUSED = [f'names-check: {PAGE}: "{word}" has no row in names.md'
           for word in ("Congress", "House", "Representatives", "Senate")]


def a_body_in_the_plan(files):
    """The plan of the real section in small: a claim gives the name whole, the plan writes three of its words,
    and the names write none of them."""
    files[".plan/research/020.yaml"]["claims"].append(
        claim(
            "020.4",
            "Event",
            "The House of Representatives voted for the reserves.",
            [quote("book.txt", "scholarly")],
            ["after"],
        )
    )
    pages = {page["id"]: page for page in files[".plan/020-the-battle/pages.yaml"]}
    pages["after"]["tells"] = "Hindenburg asks Congress for the reserves, and the Senate has agreed."
    pages["after"]["rests_on"] = ["020.4"]
    account = "Hindenburg goes before Congress. The Senate agrees and the House votes."
    files[".plan/020-the-battle/text.yaml"]["pages"]["after"]["account"] = account


def checked(root, monkeypatch):  # noqa: F811
    return flows.checked(root, monkeypatch, "plan")


def change_names(story, change):
    file = story / ".plan" / "names.yaml"
    data = yaml.safe_load(file.read_text())
    change(data)
    file.write_text(dump(data))


def names_decide(story, task):
    """The names agent in the session of `decide-names`: a name the check lists from a claim gets its line under
    `rules`, whole, as the claim writes it."""
    if task.status == ASKS and any("`House`" in lack or "`Representatives`" in lack for lack in task.lacks):
        change_names(story, lambda data: data["rules"].append(HOUSE_RULE))


def coordinator_asks(story, task):
    """The section coordinator: an ask on each line of its check that may be asked, in one file."""
    lines = (task.context or {}).get("ask", {}).get("lines", []) if task.status == ASKS else []
    if lines:
        asks = [
            {"line": one["line"], "to": one["to"], "file": "names.yaml", "entry": "the rules",
             "says": "The claims of the section give the name."}
            for one in lines
        ]
        file = story / ".plan" / "asks" / f"{PLAN_ASKS}.yaml"
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(dump({"asks": asks}))


def names_answer(story, task):
    """The names agent in the session of `answer-names-asks`: the names whole in a line under `rules`, and the
    answer `changed` to every ask its context lists."""
    if task.status != ASKS:
        return
    change_names(story, lambda data: data["rules"].append(BODIES))
    for file in {one["asks"] for one in task.context["asks"]}:
        path = story / file
        data = yaml.safe_load(path.read_text())
        for one in data["asks"]:
            one["answer"] = {"ruling": "changed", "reason": "The names write it now, under `rules`."}
        path.write_text(dump(data))


def written(root, story, monkeypatch, text=TEXT):  # noqa: F811
    """The build step: `export-plan` writes names.md from names.yaml, the writer writes the text of the page
    `after`, and the writer's check gives its lines, those of the names check and of the linter."""
    (story / ".plan" / "names.md").write_text(markdown.names(story))
    folder = story / "pages" / "020-the-battle" / "040-after"
    (folder / "text").mkdir(parents=True, exist_ok=True)
    (folder / "page.yaml").write_text("id: after\n")
    (folder / "text" / "en.md").write_text(text)
    # the checks of `build` read the story from the root of the repository: here the root is the test's
    monkeypatch.chdir(root)
    monkeypatch.setattr("story.maps.ROOT", root)
    monkeypatch.setattr("story.texts.run", lambda command: ([], True))
    return SectionTexts(story, PageLists(story).of("020")).check_lacks()


def statuses(found):
    return {label: one.status for label, one in found.items()}


def test_a_name_of_the_claims_and_the_plan_is_put_right_before_the_build(root, monkeypatch):  # noqa: F811
    story = early.build(root, a_body_in_the_plan)
    first = checked(root, monkeypatch)
    names_decide(story, first["decide-names"])
    second = checked(root, monkeypatch)
    coordinator_asks(story, second[PLAN])
    third = checked(root, monkeypatch)
    names_answer(story, third["answer-names-asks"])
    fourth = checked(root, monkeypatch)
    again = checked(root, monkeypatch)

    # `build` takes the text. Without N9 and N7 nobody was asked above, and this is where the real run failed.
    assert written(root, story, monkeypatch) == []

    # N9: the names agent meets the words of the claim before any plan is read, and the plan waits for it
    names = first["decide-names"]
    assert names.status == ASKS and names.agent == "names", (names.status, names.message)
    assert names.lacks == [
        f"names.yaml: no word writes `{word}`, which the claim 020.4 says: an entry, a line under `rules`, or the "
        "word under `no_names`"
        for word in ("House", "Representatives")
    ]
    assert first[PLAN].status == BLOCKED and "the names do not stand" in first[PLAN].message, first[PLAN].message
    flows.none_bad(first)

    # N7: the words the plan writes and the claims do not are the coordinator's line, and may be asked of the names
    plan = second[PLAN]
    assert second["decide-names"].status in early.PASSING
    assert plan.status == ASKS and plan.agent == "section-coordinator-020", (plan.status, plan.message)
    wanted = [
        f"{file}: words that names.yaml writes, in place of `{word}`, in the `{field}` of the page `after`"
        for file, field in (("pages.yaml", "tells"), ("text.yaml", "account"))
        for word in ("Congress", "Senate")
    ]
    assert plan.lacks == wanted
    assert [(one["line"], one["to"]) for one in plan.context["ask"]["lines"]] == [
        ("N7 Congress", "names"),
        ("N7 Senate", "names"),
    ]
    assert plan.context["ask"]["file"].endswith(f".plan/asks/{PLAN_ASKS}.yaml")
    assert second["answer-names-asks"].status in early.PASSING
    flows.none_bad(second)

    # the asks reach the names agent, both in one session, and the coordinator waits
    assert third[PLAN].status == BLOCKED and "to names" in third[PLAN].message, third[PLAN].message
    owner = third["answer-names-asks"]
    assert owner.status == ASKS and owner.agent == "names"
    assert [one["line"] for one in owner.context["asks"]] == ["N7 Congress", "N7 Senate"]
    assert owner.context["instructions"].endswith("answer_names_asks.md")
    flows.none_bad(third)

    # the answer clears the lines with no session of the coordinator, and a second check asks nobody
    assert rules.run("plan", story, section="020").lines == [] and rules.run("names", story).lines == []
    for found in (fourth, again):
        assert not flows.passing(found), flows.passing(found)
    assert statuses(fourth) == statuses(again)


def test_without_the_rules_the_build_refuses_the_words_and_nobody_is_asked(root, monkeypatch):  # noqa: F811
    """The record of the fault. With N7, N8 and N9 off for the story, as for a story planned before them, the
    same plan passes every task of `plan`, so no agent is asked, and the writer's check of `build` then refuses
    the four words, where no task may change the names."""
    for module in list(sys.modules.values()):
        if getattr(module, "PLANNED_BEFORE_N7", None) is not None:
            monkeypatch.setattr(module, "PLANNED_BEFORE_N7", (early.STORY,))
    story = early.build(root, a_body_in_the_plan)
    found = checked(root, monkeypatch)
    assert not flows.passing(found), flows.passing(found)
    for act, task in ((names_decide, "decide-names"), (coordinator_asks, PLAN), (names_answer, "answer-names-asks")):
        act(story, found[task])
    assert not (story / ".plan" / "asks").exists()
    assert written(root, story, monkeypatch) == REFUSED


def test_a_word_of_no_names_passes_the_claims_and_is_still_refused_in_a_text(root, monkeypatch):  # noqa: F811
    """`no_names` is the names agent's answer that a word of a claim is no name. It clears the line of N9, and
    gives the word to nobody: a text that writes it fails the writer's check."""

    def cited(files):
        files[".plan/research/020.yaml"]["claims"][2]["says"] = "Wikipedia counts about 92,000 prisoners of Russia."

    story = early.build(root, cited)
    names = checked(root, monkeypatch)["decide-names"]
    assert names.status == ASKS and names.lacks == [
        "names.yaml: `Wikipedia` opens a sentence of the claim 020.3, and no claim writes it in lower case: an "
        "entry, a line under `rules`, or the word under `no_names`"
    ]
    change_names(story, lambda data: data.update(no_names=["Wikipedia"]))
    found = checked(root, monkeypatch)
    assert not flows.passing(found), flows.passing(found)
    assert written(root, story, monkeypatch, f"Hindenburg reads Wikipedia. {REST}") == [
        f'names-check: {PAGE}: "Wikipedia" has no row in names.md'
    ]


def sazli(files):
    plan = files[f".plan/020-the-battle/battles/{BATTLE}.yaml"]
    plan["phases"][0]["opens"] = "On 28 August at Sazli."


def test_a_word_of_a_sections_plan_goes_to_the_coordinator_then_the_names(root, monkeypatch):  # noqa: F811
    """N7 by the road of every line that may be asked: the producer is asked with the key, waits on its ask while
    the names task asks, and has the line again after `stands`."""

    def congress(files):
        files[".plan/020-the-battle/text.yaml"]["section"]["hands_on"] = "The end is left to Congress."

    flows.road(
        root,
        monkeypatch,
        "plan",
        congress,
        PLAN,
        PLAN_ASKS,
        "names",
        "answer-names-asks",
        "words that names.yaml writes, in place of `Congress`, in `hands_on` of `section`",
        file="names.yaml",
        entry="the rules",
    )


def test_a_word_of_a_battle_plan_goes_to_its_coordinator_then_the_names(root, monkeypatch):  # noqa: F811
    """N8 by the same road: the battle coordinator's ask is answered by the names task of `plan`."""
    story, key = flows.road(
        root,
        monkeypatch,
        "plan",
        sazli,
        f"write-battle-plan 020 {BATTLE}",
        f"battle-plan-020-{BATTLE}",
        "names",
        "answer-names-asks",
        "words that names.yaml writes, in place of `Sazli`, in the `opens` of the phase `tannenberg-the-ring`",
        file="names.yaml",
        entry="the places",
    )
    assert key == "N8 Sazli"
    change_names(
        story,
        lambda data: data["places"].append(
            {"name": "Sazli", "today": "Sazlı, Turkey", "years": "whole story", "section": "020"}
        ),
    )
    flows.ask(story, f"battle-plan-020-{BATTLE}", key, "names", "changed", file="names.yaml", entry="the places")
    found = checked(root, monkeypatch)
    assert not flows.passing(found), flows.passing(found)


@pytest.mark.parametrize("name", ["plan", "battle-plan"])
def test_the_names_answer_the_asks_of_both_plans(name):
    from story import asks

    assert "names" in asks.ASKED[name]
