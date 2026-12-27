"""The four workflows load as Winslow loads them, each with its task graph, on a finished story of content/. The
reviewers of a text hold the check of their own change (story.constraints.SelfChecked)."""

import sys

import pytest
from winslow import Reviewer
from winslow.exceptions import TaskBlock
from winslow.orchestrator import Orchestrator
from winslow.review.graph import review_graph

from story import changes
from story.constraints import SelfChecked, TypesComputed
from story.disk import CONTENT
from story.forms import files as forms_files
from story.forms.files import DESIGNED_BEFORE_REVIEW, LISTED_BEFORE_REVIEW
from story.validators.common import story_dir

STORY = "expedition-of-the-thousand"
SEATS = {"revise-facts", "revise-wording"}
SELF_CHECKED = {"check-texts", "review-texts", "edit-story", "read-story", "audit-story", *SEATS}
SECTION, LATER = {"check-texts", "review-texts"}, ("story-fact", "story-wording", "revise-fact", "revise-wording")


def load(name, story, monkeypatch, *options):
    """The workflow of that name for the story, with its tasks, as `winslow show --initialize` builds it. `options`
    are more of the workflow's own, as the command line gives them."""
    monkeypatch.setattr(sys, "argv", ["winslow", "show", "--workflow", name, "--initialize", "--story", story,
                                      *options])
    base, unknown = Orchestrator.parse_args()
    orchestrator = Orchestrator(base, unknown_args=unknown)
    orchestrator.workflow_registry.collect_classes(orchestrator.directory)
    orchestrator._collect_caches()
    kind = orchestrator.workflow_registry[name]
    workflow = kind(orchestrator.orchestrator_config, orchestrator._parse_workflow_args(kind),
                    root_dir=orchestrator.directory)
    workflow.initialize_tasks()
    return workflow


@pytest.fixture(autouse=True)
def story():
    if not (CONTENT / STORY).is_dir():
        pytest.skip(f"{STORY} is not in content/")


@pytest.mark.parametrize("name", ["outline", "pre-plan", "plan", "build"])
def test_each_workflow_loads_its_task_graph(name, monkeypatch):
    assert load(name, STORY, monkeypatch).tasks


@pytest.mark.parametrize("name", ["pre-plan", "plan", "build"])
def test_rule_declined_depends_on_every_reviewer_of_its_workflow(name, monkeypatch):
    """The task reaches the reviews through its dependencies alone (story.declined): a reviewer its list does not
    name could be declined with nobody asked. Every class of the workflow counts, read from its registry: a class
    with no task for this story, such as one of a battle where the story has none, would else pass unseen."""
    workflow = load(name, STORY, monkeypatch)
    tasks = workflow.tasks
    reviewers = {kind.__name__ for kind in workflow.registry.classes if issubclass(kind, Reviewer)}
    (rule,) = [task for task in tasks if task.get_name() == "rule-declined"]
    assert reviewers and set(type(rule).dependencies) == reviewers
    assert rule._check_eligibility() and rule.get_agent_name() == "overseer"


def test_the_reviewers_of_a_text_hold_the_self_check(monkeypatch):
    tasks = load("build", STORY, monkeypatch).tasks
    held = {}
    for task in tasks:
        constraints = [c for group in task._constraint_instances.values() for c in group]
        if task._check_eligibility() and any(isinstance(c, SelfChecked) for c in constraints):
            assert any(isinstance(c, TypesComputed) for c in constraints)
            held[task.get_name()] = held.get(task.get_name(), 0) + 1
    assert set(held) == SELF_CHECKED - SEATS     # the story was built before the wall: it has no seats
    # one fact check and one review of the texts for each section
    assert held["check-texts"] == held["review-texts"] > 1 and held["edit-story"] == 1


def graph(monkeypatch, walled):
    """The review graph of the build, as `winslow show --reviews` prints it. The story of content/ was built before
    the wall: `walled` reads it as a story built with the wall."""
    if walled:
        monkeypatch.setattr(changes, "BEFORE_WALL", ())
    return review_graph(load("build", STORY, monkeypatch), {"story": STORY})


def names(keys):
    return {key.rsplit("-", 1)[0] for key in keys}


def test_no_section_role_is_asked_by_a_change_of_a_later_compartment(monkeypatch):
    texts = [p for p in graph(monkeypatch, walled=True)["producers"] if p["task"] == "write-texts"]
    assert len(texts) > 1
    for producer in texts:
        wakes = producer["wakes"]
        assert producer["declares"] == sorted(changes.TEXT_TYPES)
        assert all(not names(wakes[name]) & SECTION for name in LATER)
        assert names(wakes["section-fact"]) == {"check-texts", "review-texts", "edit-story", "audit-story", *SEATS}
        assert names(wakes["section-wording"]) == {"review-texts", "revise-wording"}
        assert names(wakes["story-fact"]) == {"edit-story", "audit-story", *SEATS}
        assert names(wakes["story-wording"]) == {"revise-wording"}
        # both seats under `revise-fact`, the wording seat alone under `revise-wording`
        assert names(wakes["revise-fact"]) == SEATS and names(wakes["revise-wording"]) == {"revise-wording"}
        # the reader names no type of a text; an untyped change asks all seven
        assert all("read-story" not in names(wakes[name]) for name in changes.TEXT_TYPES)
        assert names(wakes["untyped"]) == SELF_CHECKED and names(producer["reviewers"]) == SELF_CHECKED


def test_battles_maps_zones_and_images_keep_their_rows_with_and_without_the_wall(monkeypatch):
    plain = graph(monkeypatch, walled=False)
    others = {p["key"]: p for p in plain["producers"] if p["task"] != "write-texts"}
    assert {p["task"] for p in others.values()} == {"draw-zones", "draw-maps", "build-battle", "find-images"}
    assert all(not names(p["reviewers"]) & SEATS for p in others.values())
    walled = graph(monkeypatch, walled=True)
    assert {p["key"]: p for p in walled["producers"] if p["task"] != "write-texts"} == others
    # a story built before the wall keeps the plain types of its texts
    text = next(p for p in plain["producers"] if p["task"] == "write-texts")
    assert text["declares"] == ["fact", "wording"]
    assert names(text["wakes"]["wording"]) == {"review-texts", "read-story"}
    assert names(text["wakes"]["fact"]) == SELF_CHECKED - SEATS


def test_a_story_built_before_the_wall_has_no_seats(monkeypatch):
    """Its build is finished: a new reviewer would ask for a first round of every text, and open it again."""
    old = load("build", STORY, monkeypatch)
    seats = [task for task in old.tasks if task.get_name() in SEATS]
    assert len(seats) == 2 and not any(task._check_eligibility() for task in seats)
    assert not any(task["task"] in SEATS for task in review_graph(old, {"story": STORY})["reviewers"])
    for task in old.tasks:
        assert not names(r.identity_key for r in getattr(task, "reviewers", ())) & SEATS
    monkeypatch.setattr(changes, "BEFORE_WALL", ())
    new = load("build", STORY, monkeypatch)
    assert all(task._check_eligibility() for task in new.tasks if task.get_name() in SEATS)


def test_the_seats_come_last_and_review_the_texts_alone(monkeypatch):
    found = graph(monkeypatch, walled=True)
    seats = {r["task"]: r for r in found["reviewers"] if r["task"] in SEATS}
    texts = {p["key"] for p in found["producers"] if p["task"] == "write-texts"}
    assert set(seats) == SEATS and all(set(seat["reviewed"]) == texts for seat in seats.values())
    assert seats["revise-facts"]["groups"] == ["fact-checker"] and seats["revise-facts"]["agent_name"] == "fact-checker"
    assert seats["revise-wording"]["groups"] == ["section-reviewer"]
    assert seats["revise-wording"]["agent_name"] == "section-reviewer"
    assert seats["revise-facts"]["content_types"] == ["revise-fact", "section-fact", "story-fact"]
    assert seats["revise-wording"]["content_types"] == sorted(changes.TEXT_TYPES)
    assert {seat["max_reviews"] for seat in seats.values()} == {12}
    assert "audit-story" in names(seats["revise-facts"]["waits_for"])
    assert {"audit-story", "revise-facts"} <= names(seats["revise-wording"]["waits_for"])
    # no task of the build waits for a seat but the wording seat
    waiting = [t["task"] for t in [*found["producers"], *found["reviewers"]] if names(t["waits_for"]) & SEATS]
    assert waiting == ["revise-wording"]


def test_the_seats_wait_for_the_story_audit_and_the_wording_seat_for_the_fact_seat(monkeypatch):
    monkeypatch.setattr(changes, "BEFORE_WALL", ())
    tasks = {t.get_name(): t for t in load("build", STORY, monkeypatch).tasks if t.get_name() in SEATS}
    passed = set()
    for task in tasks.values():
        # the module as Winslow loaded it
        monkeypatch.setattr(sys.modules[type(task).__module__], "reviewer_passed",
                            lambda reviewer: reviewer.get_name() in passed)

    def blocked(name):
        try:
            return not tasks[name].can_check()
        except TaskBlock as block:
            return str(block)

    assert "story audit" in blocked("revise-facts") and "story audit" in blocked("revise-wording")
    passed.add("audit-story")
    assert blocked("revise-facts") is False and "fact seat" in blocked("revise-wording")
    passed.add("revise-facts")
    assert blocked("revise-wording") is False
    # a fix of the auditor opens the audit again, and both seats wait again
    passed.discard("audit-story")
    assert "story audit" in blocked("revise-facts") and "story audit" in blocked("revise-wording")


def test_the_names_role_is_asked_for_the_commanders_of_the_battle_plans(monkeypatch):
    from winslow.exceptions import TaskActionRequired

    task = next(t for t in load("plan", STORY, monkeypatch).tasks if t.get_name() == "name-battle-people")
    names_tasks = sys.modules[type(task).__module__]     # the module as Winslow loaded it
    waits_for = {d.get_name() for d in task.dependent_tasks}
    assert task.agent_name == "names" and waits_for == {"decide-names", "write-battle-plan"}
    monkeypatch.setattr(names_tasks, "unnamed_commanders", lambda story, lists: ({}, {}))
    assert task.check() is True
    unnamed = {"the-ford": ["İsmail Bey", "Franjo Berislavić"]}
    said = {"the-ford": ["İsmail Bey, of the sipahis of the Porte", "Franjo Berislavić"]}
    monkeypatch.setattr(names_tasks, "unnamed_commanders", lambda story, lists: (unnamed, said))
    with pytest.raises(TaskActionRequired) as asked:
        task.check()
    assert "commanders of the battle plans that the names do not name: 2" in str(asked.value)


def test_a_story_with_no_battle_plan_asks_the_names_role_for_no_commander(monkeypatch):
    from story.pagelists import PageList

    # the story read as one whose page lists give no battle: no battle plan task stands, and the task still loads,
    # waits for the names alone, and passes
    monkeypatch.setattr(PageList, "battles", property(lambda self: []))
    tasks = load("plan", STORY, monkeypatch).tasks
    task = next(t for t in tasks if t.get_name() == "name-battle-people")
    assert not [t for t in tasks if t.get_name() == "write-battle-plan"]
    assert {d.get_name() for d in task.dependent_tasks} == {"decide-names"} and task.check() is True


def test_the_last_task_of_the_build_asks_the_overseer_to_list_the_story_on_the_main_page(monkeypatch):
    from winslow.exceptions import TaskActionRequired

    tasks = load("build", STORY, monkeypatch).tasks
    task = next(t for t in tasks if t.get_name() == "list-story")
    waits_for = {d.get_name() for d in task.dependent_tasks}
    # the two seats where the story has them: a story built before the wall has none
    seats = {t.get_name() for t in tasks if t.get_name() in SEATS and t.is_eligible()}
    assert task.agent_name == "overseer" and waits_for == {"place-images", "audit-story", *seats}
    # Winslow's terminal task: it runs last, and it is the only one of the build
    assert task.is_terminal and [t.get_name() for t in tasks if t.is_terminal] == ["list-story"]
    assert not [t for t in tasks if task in t.dependent_tasks]
    overseer_tasks = sys.modules[type(task).__module__]                  # the module as Winslow loaded it
    assert task.check() is True                                          # the story is in site.yaml
    monkeypatch.setattr(overseer_tasks, "read_text_yaml", lambda file: ({"stories": ["another"]}, None))
    with pytest.raises(TaskActionRequired) as asked:
        task.check()
    assert "the main page does not list the story" in str(asked.value)
    monkeypatch.setattr(overseer_tasks, "read_text_yaml", lambda file: ({"title": "no list"}, None))
    assert task.check() is True                                          # no list: every story is shown
    # a build that found its images later left the story a draft: a build of the book would leave it out
    monkeypatch.setattr(overseer_tasks, "load", lambda file: {"draft": True})
    with pytest.raises(TaskActionRequired) as asked:
        task.check()
    assert "story.yaml holds `draft: true`" in str(asked.value)


def test_the_strict_build_is_a_task_that_blocks_on_the_store_and_asks_the_overseer_for_a_fault(monkeypatch):
    from winslow.exceptions import TaskActionRequired

    from story.strictbuild import Built

    tasks = load("build", STORY, monkeypatch).tasks
    task = next(t for t in tasks if t.get_name() == "strict-build")
    seats = {t.get_name() for t in tasks if t.get_name() in SEATS and t.is_eligible()}
    assert task.agent_name == "overseer" and not task.is_terminal
    assert {d.get_name() for d in task.dependent_tasks} == {"place-images", "audit-story", *seats}
    # the main page lists a story before its upload: the terminal task does not wait for this one
    assert not [t.get_name() for t in tasks if task in t.dependent_tasks]
    overseer_tasks = sys.modules[type(task).__module__]
    built = []
    # a transient property is read within a batch alone: the tests give the task its builds
    monkeypatch.setattr(type(task), "built", property(lambda self: built.append(1) or outcome))

    # a review of the story has not passed: no build is made, since an agent may still be writing a page
    monkeypatch.setattr(overseer_tasks, "reviewer_passed", lambda t: False)
    outcome = Built(False, False, ["error: a page is over its size"])
    with pytest.raises(TaskBlock) as blocked:
        task.can_check()
    assert "reviews of the story to pass" in str(blocked.value) and not built

    monkeypatch.setattr(overseer_tasks, "reviewer_passed", lambda t: True)
    # a fault of the story: the gate lets the check through, and the check asks the overseer with the lines
    assert task.can_check() is True
    with pytest.raises(TaskActionRequired) as asked:
        task.check()
    assert str(asked.value) == "the strict build fails"
    assert asked.value.context["lines"] == outcome.lines
    assert asked.value.context["instructions"] == "workflows/build/tasks/overseer/strict_build.md"

    # the store alone: blocked, for the user, with the instructions that tell an agent to leave the upload
    outcome = Built(True, False, ["error: the store holds no upload of this story"])
    with pytest.raises(TaskBlock) as blocked:
        task.can_check()
    assert "the upload is the user's, and no agent's" in str(blocked.value)
    assert blocked.value.context["lines"] == outcome.lines
    assert blocked.value.context["instructions"] == "workflows/build/tasks/overseer/strict_build.md"

    outcome = Built(True, True, [])
    assert task.can_check() is True and task.check() is True


def test_the_builds_of_the_gate_and_the_check_are_one_pair_in_a_batch(monkeypatch):
    workflow = load("build", STORY, monkeypatch)
    task = next(t for t in workflow.tasks if t.get_name() == "strict-build")
    overseer_tasks = sys.modules[type(task).__module__]
    from story.strictbuild import Built

    from winslow.session import Session

    made = []
    Session(workflow)
    monkeypatch.setattr(overseer_tasks, "reviewer_passed", lambda t: True)
    monkeypatch.setattr(overseer_tasks, "strict_build",
                        lambda story: made.append(story.name) or Built(False, False, []))
    workflow.runner.check([task])
    assert made == [STORY] and str(workflow.store[task]) == "ACTION REQUIRED"
    monkeypatch.setattr(overseer_tasks, "strict_build", lambda story: Built(True, False, ["error: the store"]))
    workflow.runner.check([task])
    assert str(workflow.store[task]) == "BLOCKED"
    monkeypatch.setattr(overseer_tasks, "strict_build", lambda story: Built(True, True, []))
    workflow.runner.check([task])
    assert str(workflow.store[task]) == "COMPLETED"


@pytest.mark.parametrize("statuses, built, commands", [
    ([True], (True, True, []), 1),
    ([False, True], (True, False, ["error: the store holds no upload"]), 2),
    ([False, False], (False, False, ["error: a page is over its size"]), 2),
])
def test_the_exit_status_of_two_builds_tells_a_fault_of_the_store_from_a_fault_of_the_story(
        monkeypatch, statuses, built, commands):
    from story import strictbuild

    ran = []
    said = [["wrote dist", "error: the store holds no upload"], ["wrote dist", "error: a page is over its size"]]

    def run(command, timeout):
        # the limit is far under the batch's patience and over the 106 s of the largest story, black-death
        assert timeout == strictbuild.TIMEOUT == 300
        ran.append(command)
        return (said[len(ran) - 1] if not statuses[len(ran) - 1] else ["wrote dist"]), statuses[len(ran) - 1]

    monkeypatch.setattr(strictbuild, "run", run)
    assert strictbuild.strict_build(CONTENT / STORY) == strictbuild.Built(*built)
    assert len(ran) == commands and all("--strict" in c and STORY in c for c in ran)
    # into a folder of its own, never the repository's dist/
    out = ran[0][ran[0].index("--out") + 1]
    assert "dist" not in out and not CONTENT.parent.joinpath(out).exists()
    # the two commands differ in the store's check alone
    assert "--no-store" not in ran[0] and (commands == 1 or ran[1] == [*ran[0], "--no-store"])


def test_the_lines_of_a_failed_build_start_at_its_first_error_and_are_few_and_short():
    from story.strictbuild import LINES, WIDTH, said

    assert said(["wrote a", "error: one", "error: two"]) == ["error: one", "error: two"]
    assert said([str(n) for n in range(30)]) == ["25", "26", "27", "28", "29"]
    assert said(["error: " + "x" * 999] * 30) == [("error: " + "x" * 999)[:WIDTH]] * LINES and said([]) == []


IMAGE_TASKS = {"find-images", "check-images", "place-images", "strict-build", "list-story"}


def eligible(tasks):
    return {t.get_name() for t in tasks if t._check_eligibility()}


def test_a_build_that_finds_its_images_later_skips_their_tasks_and_no_other(monkeypatch):
    found = eligible(load("build", STORY, monkeypatch).tasks)
    assert IMAGE_TASKS <= found
    later = load("build", STORY, monkeypatch, "--images", "later")
    assert eligible(later.tasks) == found - IMAGE_TASKS
    # the same folder of reviews: a later build that finds the images reads the rounds of this one
    assert later.cache_namespace == load("build", STORY, monkeypatch).cache_namespace


def test_no_task_of_such_a_build_waits_for_a_task_of_the_images(monkeypatch):
    tasks = [t for t in load("build", STORY, monkeypatch, "--images", "later").tasks if t._check_eligibility()]
    assert not [(t.get_name(), d.get_name()) for t in tasks for d in t.dependent_tasks if d.get_name() in IMAGE_TASKS]
    # the reader and the story auditor keep their other producers
    for name in ("read-story", "audit-story"):
        task = next(t for t in tasks if t.get_name() == name)
        assert {"draw-maps", "write-texts"} <= {d.get_name() for d in task.dependent_tasks}


@pytest.mark.parametrize("images, blocked", [("find", True), ("later", False)])
def test_the_editor_waits_for_the_images_only_where_the_build_finds_them(monkeypatch, images, blocked):
    tasks = load("build", STORY, monkeypatch, "--images", images).tasks
    task = next(t for t in tasks if t.get_name() == "edit-story")
    module = sys.modules[type(task).__module__]                         # the module as Winslow loaded it
    monkeypatch.setattr(module, "reviewer_passed", lambda reviewer: True)
    monkeypatch.setattr(module, "standing", lambda story, page_lists: {"010": ["a-placeholder"]})
    if blocked:
        with pytest.raises(TaskBlock, match="the images are not placed"):
            task.can_check()
    else:
        assert task.can_check() is True


def test_a_story_with_no_battle_with_phases_still_starts_its_build(monkeypatch):
    from story.pagelists import PageList

    # a story of today's types with no battle: no `build-battle` stands, the one producer of the editor that
    # declares `fact`. The editor then names the types of the texts alone, and the workflow loads.
    monkeypatch.setattr(changes, "BEFORE_WALL", ())
    monkeypatch.setattr(PageList, "battles", property(lambda self: []))
    tasks = load("build", STORY, monkeypatch).tasks
    assert not [t for t in tasks if t.get_name() == "build-battle"]
    editor = next(t for t in tasks if t.get_name() == "edit-story")
    assert editor.get_content_types() == {"section-fact", "story-fact"}


def test_a_type_that_no_producer_class_declares_stays_for_winslow_to_refuse(monkeypatch):
    from story.pagelists import PageList
    from story.task import _reviewed_types

    # only the types of a producer that is not in the run are dropped: a misspelt type is no such type, so it
    # stays among the reviewer's, and Winslow's check of the types still stops the workflow
    monkeypatch.setattr(changes, "BEFORE_WALL", ())
    monkeypatch.setattr(PageList, "battles", property(lambda self: []))
    tasks = load("build", STORY, monkeypatch).tasks
    editor = next(t for t in tasks if t.get_name() == "edit-story")
    assert _reviewed_types(editor, frozenset({"fact", "secton-fact", "story-fact"})) == {"secton-fact", "story-fact"}
    assert _reviewed_types(editor, None) is None


# the review of the map design, in `plan`


def test_a_story_designed_before_the_review_has_no_review_of_its_design(monkeypatch):
    """Its plan is finished: a new reviewer would ask for a first round of the design and hold every section."""
    old = load("plan", STORY, monkeypatch)
    (review,) = [task for task in old.tasks if task.get_name() == "check-design"]
    assert not review._check_eligibility()
    assert "check-design" not in {task["task"] for task in review_graph(old, {"story": STORY})["reviewers"]}
    for task in old.tasks:
        assert "check-design" not in names(r.identity_key for r in getattr(task, "reviewers", ()))


def test_the_design_and_each_sections_claims_are_reviewed_by_one_fact_checker(monkeypatch):
    # Each module took the list by name when it was loaded, a workflow's own among them. So the workflow is loaded
    # first: a module loaded after the change would take the empty list and keep it for every test after this.
    load("plan", STORY, monkeypatch)
    for module in list(sys.modules.values()):
        if getattr(module, "DESIGNED_BEFORE_REVIEW", None) is not None:
            monkeypatch.setattr(module, "DESIGNED_BEFORE_REVIEW", ())
    found = review_graph(load("plan", STORY, monkeypatch), {"story": STORY})
    (review,) = [task for task in found["reviewers"] if task["task"] == "check-design"]
    assert (review["agent_name"], review["groups"], review["max_reviews"]) == ("fact-checker", ["fact-checker"], 5)
    (design,) = [task for task in found["producers"] if task["task"] == "design-map"]
    claims = [task for task in found["producers"] if task["task"] == "write-claims"]
    assert len(claims) > 1 and set(review["reviewed"]) == {design["key"], *(task["key"] for task in claims)}
    assert names(design["reviewers"]) == {"check-design"}
    assert all(names(task["reviewers"]) == {"review-claims", "check-design"} for task in claims)
    # the claims' own review alone holds the design back: the review of the design never waits on itself
    assert "check-design" not in names(design["waits_for"]) and "design-map" in names(review["waits_for"])
    plans = [task for task in found["producers"] if task["task"] == "write-plan"]
    assert plans and all("check-design" in names(task["waits_for"]) for task in plans)
    assert all(task["constraints"]["checkability"][-1] == "DesignReviewed" for task in plans)


def test_each_story_designed_before_the_review_has_a_design_and_is_built():
    """The list names no story that is still in planning: such a story would get no review of its design."""
    here = [CONTENT / name for name in DESIGNED_BEFORE_REVIEW if (CONTENT / name).is_dir()]
    assert here
    for story in here:
        assert (story / ".plan" / "map-design.yaml").is_file(), story.name
        assert any((story / "pages").glob("*/*/text/en.md")), story.name


# the review of the list of articles, in `outline`


def test_a_story_listed_before_the_review_has_no_review_of_its_articles(monkeypatch):
    """Its outline is finished: a new reviewer would ask for a first round of the list and hold the source map."""
    old = load("outline", STORY, monkeypatch)
    (review,) = [task for task in old.tasks if task.get_name() == "review-articles"]
    assert not review._check_eligibility()
    assert "review-articles" not in {task["task"] for task in review_graph(old, {"story": STORY})["reviewers"]}
    for task in old.tasks:
        assert "review-articles" not in names(r.identity_key for r in getattr(task, "reviewers", ()))


def test_the_list_of_articles_is_reviewed_by_the_source_reviewer_before_a_source_is_found(monkeypatch):
    monkeypatch.setattr(forms_files, "LISTED_BEFORE_REVIEW", ())
    found = review_graph(load("outline", STORY, monkeypatch), {"story": STORY})
    (review,) = found["reviewers"]
    assert (review["task"], review["agent_name"], review["groups"], review["max_reviews"]) == (
        "review-articles", "source-reviewer", ["source-reviewer"], 5)
    (listed,) = found["producers"]
    assert listed["task"] == "find-articles" and review["reviewed"] == [listed["key"]]
    assert names(listed["reviewers"]) == {"review-articles"}
    assert {"find-articles", "fetch-articles"} <= names(review["waits_for"])
    assert "review-articles" not in names(listed["waits_for"])


def test_each_story_listed_before_the_review_has_a_list_and_is_built():
    """The list names no story that is still in its outline: such a story would get no review of its articles.
    Four of its stories lie in the group folder `content/ottoman/`, and a story is known by its folder's name."""
    assert len(LISTED_BEFORE_REVIEW) == len(set(LISTED_BEFORE_REVIEW)) == 27
    here = [story for story in map(story_dir, LISTED_BEFORE_REVIEW) if story is not None]
    assert here
    for story in here:
        assert (story / "wikipedia.urls").is_file(), story.name
        assert any((story / "pages").glob("*/*/text/en.md")), story.name
