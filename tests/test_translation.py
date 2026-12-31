"""This book's own of the translation (story.translation, workflows/translation): its unit of a story's pages, the
tasks on its base, and the role files of its agents. What a unit, a task and a gate do is tested in lisan."""

import re
import sys
from pathlib import Path

import pytest
import yaml
from lisan import budget, constraints, doors, languages, launch, pages
from winslow.exceptions import TaskSignal
from winslow.orchestrator import Orchestrator

import launcher
from story import translation
from sozluk import translation as glossary

from story.translation import NO_NAMES, GlossaryEntries, StoryPages

ROOT = Path(__file__).resolve().parents[1]
RULES = """# Translator, this book's rules

For every language.

## Names of the story's years

A place takes the name it had in the story's years.

## Turkish

A name takes no circumflex.

## Japanese

A year is written with its era.
"""
NAMES = {"people": [{"name": "Taira no Kiyomori", "who": "the head of the Taira"},
                    {"name": "Antoku", "who": "a child"}],
         "places": [{"name": "Kyoto", "today": "Kyoto, Japan", "years": "whole story"}],
         "states": [{"name": "the Taira", "years": "whole story"}],
         "rules": ["Dates are as the sources give them."]}


@pytest.fixture
def book(tmp_path):
    """A book of one story with two pages, a marker with a label, and a cover from the book's shared images."""
    story = tmp_path / "content" / "a-story"
    for page, text in (("010-rise/010-kyoto", "@image kyoto-plan\n\nTaira no Kiyomori ruled in [Kyoto](@kyoto).\n"),
                       ("010-rise/020-sea", "The child Antoku was taken to sea.\n")):
        (story / "pages" / page / "text").mkdir(parents=True)
        (story / "pages" / page / "text" / "en.md").write_text(text)
    markers = story / "pages" / "010-rise" / "010-kyoto" / "markers.yaml"
    markers.write_text("kyoto: {label: Kyoto, at: [135.7, 35.0]}\n")
    (story / "story.yaml").write_text("id: a-story\ncover: sea-scroll\nlanguages: [en]\ndefault_language: en\n")
    (story / ".plan").mkdir()
    (story / ".plan" / "names.yaml").write_text(yaml.safe_dump(NAMES, allow_unicode=True))
    (tmp_path / "content" / "shared" / "images" / "sea-scroll").mkdir(parents=True)
    (tmp_path / "content" / "shared" / "images" / "unused").mkdir()
    (tmp_path / "agents").mkdir()
    (tmp_path / "agents" / "translator.md").write_text(RULES)
    writing = tmp_path / "node_modules" / "@openbooknetwork" / "kitap" / "writing"
    writing.mkdir(parents=True)
    (writing / "tr.md").write_text("# Turkish\n\nWrite plain Turkish.\n\n## Sources\n\n- a book\n")
    (tmp_path / "i18n" / "names").mkdir(parents=True)
    return tmp_path


def forms(book, lang, entries):
    (book / "i18n" / "names" / f"{lang}.yaml").write_text(yaml.safe_dump(entries, allow_unicode=True))


def test_the_unit_is_lisans_with_this_books_command_and_words(book):
    unit = StoryPages(book, "a-story")
    assert isinstance(unit, pages.StoryPages)
    assert unit.binary == book / "node_modules" / ".bin" / "harita"
    # the words the models were measured with: other words would be another prompt than the one that was scored
    assert unit.what == "a page of a history book for school students"
    assert [text.id for text in unit.texts()] == ["kyoto", "sea"]
    assert unit.held("tr") == {}, "a page is never held back: only a glossary's entry is"


def test_the_rules_are_kitaps_then_this_books_for_every_language_then_the_languages_own(book):
    unit = StoryPages(book, "a-story")
    assert unit.rules("tr") == ("# Turkish\n\nWrite plain Turkish.\n\n## Names of the story's years\n\n"
                                "A place takes the name it had in the story's years.\n\n## Turkish\n\n"
                                "A name takes no circumflex.")
    # a language with no part of its own, and none of kitap's here, gets the part for every language alone
    assert unit.rules("de") == "## Names of the story's years\n\nA place takes the name it had in the story's years."
    assert "era" in unit.rules("ja") and "circumflex" not in unit.rules("ja")


def test_every_language_heading_the_role_files_name_is_one_lisan_knows():
    """A heading is found by its exact text. One that is renamed in `agents/translator.md` alone would lose its
    rules without a line: so the headings the role files name, those of the file, and lisan's names are held
    against each other."""
    own = (ROOT / "agents" / "translator.md").read_text()
    headings = set(re.findall(r"^## (.+)$", own, re.M))
    known = {languages.heading_of(lang) for lang in languages.NAMES}
    named = set()
    for role in ("translator", "translation-reviewer", "name-finder"):
        text = (ROOT / ".claude" / "agents" / f"{role}.md").read_text()
        found = re.search(r"Turkish,\s+Persian, Hindi, Russian, French, Japanese or Korean", text)
        assert found, f"{role} does not list the languages with a part of their own"
        named |= set(re.findall(r"[A-Z][a-z]+", found.group(0)))
    assert named <= headings, f"a role file names a heading agents/translator.md lacks: {named - headings}"
    assert named <= known, f"lisan knows no language by the heading {named - known}"
    assert translation.FOR_EVERY_LANGUAGE in headings
    for heading in named:
        assert translation.section(own, heading).startswith(f"## {heading}\n")
    # every heading of the file that is lisan's name of a language is one the role files name
    assert headings & known == named


def test_W24_a_name_lacks_by_its_key_and_a_story_with_no_names_file_blocks(book):
    unit = StoryPages(book, "a-story")
    every = ["Taira no Kiyomori", "Antoku", "Kyoto", "the Taira"]
    assert unit.names() == every
    # no file of the language yet: every name lacks
    assert unit.names_lacking("tr") == [f"{name} has no entry in i18n/names/tr.yaml" for name in every]
    forms(book, "tr", {"Taira no Kiyomori": {"name": "Taira no Kiyomori", "status": "sourced"},
                       "Kyoto": {"name": "Kyoto", "status": "single"},
                       # the finder found no source: the entry has a key and no form, and that is the user's to decide
                       "Antoku": {"status": "unsourced"}})
    assert unit.names_lacking("tr") == ["the Taira has no entry in i18n/names/tr.yaml"]
    forms(book, "tr", {name: {"status": "unsourced"} for name in every})
    assert unit.names_lacking("tr") == []
    # with no names file the names are not known. Nothing missing never reads as "nothing lacks", and the line
    # is no name either: it is raised, so that no task counts it as one name and asks a finder for it
    (unit.folder / ".plan" / "names.yaml").unlink()
    with pytest.raises(LookupError) as unknown:
        unit.names_lacking("tr")
    assert str(unknown.value) == NO_NAMES
    (unit.folder / ".plan" / "names.yaml").write_text("people: [\n")
    with pytest.raises(LookupError):
        unit.names_lacking("tr")


def test_a_names_file_that_cannot_be_read_is_an_error_a_gate_turns_into_a_line(book):
    unit = StoryPages(book, "a-story")
    (book / "i18n" / "names" / "tr.yaml").write_text('"Kyoto": [\n')
    with pytest.raises(ValueError, match="i18n/names/tr.yaml cannot be read as YAML"):
        unit.names_lacking("tr")


def test_a_model_is_given_the_forms_of_the_names_that_stand_in_its_text(book):
    unit = StoryPages(book, "a-story")
    forms(book, "tr", {"Taira no Kiyomori": {"name": "Taira no Kiyomori"}, "Kyoto": {"name": "Kyoto Şehri"},
                       "Taira": {"name": "Tayra"}, "Antoku": {"status": "unsourced"}, "Kyo": {"name": "Kio"}})
    first, second = (text.source.read_text() for text in unit.texts())
    # the longest first; a name with the same form as in English is left out; "Kyo" is no whole word of "Kyoto"
    assert unit.names_in(first, "tr") == [("Kyoto", "Kyoto Şehri"), ("Taira", "Tayra")]
    assert unit.names_in(second, "tr") == []


def test_the_strings_lack_what_no_empty_value_of_the_storys_folder_shows(book):
    unit = StoryPages(book, "a-story")
    cover = "content/shared/images/sea-scroll/i18n/{lang}.yaml"
    label = "content/a-story/i18n/ja.yaml: markers.kyoto.label has no value (English: Kyoto)"
    # a language of another script fills every label: a reader of Japanese cannot read the English one
    assert unit.strings_lacking("ja") == ["content/a-story/i18n/ja.yaml is not written",
                                          f"{cover.format(lang='ja')} is not written", label]
    # the image of the story's cover is the book's: its catalogue is the translator's work and part of the review
    assert unit.shared_images() == [book / "content" / "shared" / "images" / "sea-scroll"]
    (book / "content" / "a-story" / "i18n").mkdir()
    for lang in ("ja", "tr"):
        (book / "content" / "a-story" / "i18n" / f"{lang}.yaml").write_text('story.title: "A"\n')
        (book / cover.format(lang=lang)).parent.mkdir(exist_ok=True)
        (book / cover.format(lang=lang)).write_text('caption: ""\n')
    assert unit.strings_lacking("ja") == [f"{cover.format(lang='ja')}: 1 keys have no value, the first is caption",
                                          label]
    (book / cover.format(lang="ja")).write_text('caption: "海"\n')
    with (book / "content" / "a-story" / "i18n" / "ja.yaml").open("a") as out:
        out.write('markers.kyoto.label: "京都"\n')
    assert unit.strings_lacking("ja") == []
    assert [file.relative_to(book).as_posix() for file in unit.catalogues("ja")] == [
        "content/a-story/i18n/ja.yaml", cover.format(lang="ja")]


def test_a_language_of_the_latin_script_is_asked_for_no_label_and_no_commander(book):
    """`agents/translator.md`: such a language fills a label only where its form differs from the English, and
    Kyoto is Kyoto in Turkish. Whether a form differs is a question of meaning. A check that counted every key
    would make the translator write `"Kyoto"` under each, against the book's own rule."""
    unit = StoryPages(book, "a-story")
    (book / "content" / "a-story" / "i18n").mkdir()
    (book / "content" / "a-story" / "i18n" / "tr.yaml").write_text('story.title: "Bir hikaye"\n')
    cover = book / "content" / "shared" / "images" / "sea-scroll" / "i18n" / "tr.yaml"
    cover.parent.mkdir()
    cover.write_text('caption: "Deniz"\n')
    assert unit.strings_lacking("tr") == [] and unit.strings_lacking("de") != []
    assert not any("markers." in line for line in unit.strings_lacking("de"))
    assert any("markers.kyoto.label" in line for line in unit.strings_lacking("ru"))


def test_a_markers_file_that_does_not_parse_is_a_line_with_its_name(book):
    """A YAML error is none of the faults a gate of lisan turns into a line: the task would end as ERROR, which
    tells a person nothing. So the fault is raised as one a gate knows, with the file."""
    unit = StoryPages(book, "a-story")
    markers = unit.folder / "pages" / "010-rise" / "010-kyoto" / "markers.yaml"
    markers.write_text("kyoto: {label: [\n")
    with pytest.raises(ValueError, match=r"010-kyoto/markers.yaml cannot be read as YAML") as fault:
        unit.strings_lacking("ja")
    assert isinstance(fault.value, constraints.FAULTS)
    # a language that is asked for no label does not read the file
    assert isinstance(unit.strings_lacking("tr"), list)
    battle = unit.folder / "shared" / "battles" / "dan-no-ura" / "battle.yaml"
    battle.parent.mkdir(parents=True)
    battle.write_text("sides: [\n")
    markers.write_text("kyoto: {label: Kyoto}\n")
    with pytest.raises(ValueError, match=r"dan-no-ura/battle.yaml cannot be read as YAML"):
        unit.strings_lacking("ja")


def load(monkeypatch, *options):
    monkeypatch.setattr(sys, "argv", ["winslow", "show", "--workflow", "translation", "--initialize", *options])
    base, unknown = Orchestrator.parse_args()
    orchestrator = Orchestrator(base, unknown_args=unknown)
    orchestrator.workflow_registry.collect_classes(orchestrator.directory)
    orchestrator._collect_caches()
    kind = orchestrator.workflow_registry["translation"]
    workflow = kind(orchestrator.orchestrator_config, orchestrator._parse_workflow_args(kind),
                    root_dir=orchestrator.directory)
    workflow.initialize_tasks()
    return workflow


AGENTS = {"read-budget": "overseer", "find-name-forms": "name-finder-{lang}", "translate-pages-cloudflare": "overseer",
          "list-language": "overseer", "translate-pages-strings-claude": "translator-{lang}", "translate-strings-claude": "translator-{lang}",
          "review-translation": "translation-reviewer-{lang}", "check-translation": "overseer", "stamp": "overseer",
          "translate-entries-cloudflare": "overseer", "translate-entries-claude": "glossary-translator-{lang}",
          "finish-entries-claude": "glossary-translator-{lang}", "find-entry-terms": "glossary-name-finder-{lang}",
          "review-entries-translation": "glossary-translation-reviewer-{lang}"}
# The tasks that work on one of the run's two units alone. Every other task is one for the run, and works on both.
OF_THE_PAGES = {"translate-pages-cloudflare", "translate-pages-strings-claude",
                "translate-strings-claude", "review-translation"}
OF_THE_GLOSSARY = {"translate-entries-cloudflare", "translate-entries-claude", "finish-entries-claude",
                   "review-entries-translation", "find-entry-terms"}


def test_the_workflow_loads_a_chain_of_tasks_for_each_language_on_this_books_unit(monkeypatch):
    workflow = load(monkeypatch, "--story", "a", "--source", "cloudflare", "--languages", "tr", "de")
    found = {(task.get_name(), getattr(task, "lang", None)): task for task in workflow.tasks}
    assert set(found) == {("read-budget", None), *((name, lang) for name in AGENTS if name != "read-budget"
                                                    for lang in ("tr", "de"))}
    for (name, lang), task in found.items():
        assert task.get_agent_name() == AGENTS[name].format(lang=lang)
        assert task.unit_kinds == (StoryPages, GlossaryEntries), \
            f"{name} counts with a plain unit of lisan or sozluk, which has no rule of ours"
        own = (StoryPages,) if name in OF_THE_PAGES else (GlossaryEntries,) if name in OF_THE_GLOSSARY else None
        assert task.own_kinds == own, name
        assert task.languages == ["tr", "de"] and task.cf
    # with a model, the translator's whole translation is no task of the run; with an agent, the model's two are
    assert not found["translate-pages-strings-claude", "tr"].is_eligible() and found["translate-strings-claude", "tr"].is_eligible()
    # one stamp of a language, which waits for the review of the pages and for the review of the entries
    declared = type(found["stamp", "tr"]).dependencies
    assert "ReviewTranslation" in declared and "ReviewEntriesTranslation" in declared
    by_agent = load(monkeypatch, "--story", "a", "--source", "claude", "--languages", "tr")
    skipped = {task.get_name() for task in by_agent.tasks if not task.is_eligible()}
    # "a" is no story of the book, so it has no list of terms: the glossary's tasks are no part of its run
    assert skipped == {"read-budget", "translate-pages-cloudflare", "translate-strings-claude", *OF_THE_GLOSSARY}


def test_the_workflow_starts_with_no_default_source_and_no_default_languages(monkeypatch):
    for options in (["--source", "cloudflare"], ["--languages", "tr"]):
        with pytest.raises(BaseException):  # noqa: B017, PT011 - Winslow refuses the run in its own words
            load(monkeypatch, "--story", "a", *options)
    with pytest.raises(BaseException):  # noqa: B017, PT011
        load(monkeypatch, "--story", "a", "--source", "gemini", "--languages", "tr")


def test_each_signal_names_files_its_agent_can_read(monkeypatch):
    """lisan is a path source while it is built beside this book, so the instructions every book shares lie
    outside this folder: the signal names them by their full path, and an agent reads them with `Read`, which a
    role's tools hold without a folder."""
    workflow = load(monkeypatch, "--story", "a", "--source", "cloudflare", "--languages", "tr")
    tasks = {task.get_name(): task for task in workflow.tasks}
    strings = tasks["translate-strings-claude"].agent_context()
    assert strings["task"] == "translate-strings-claude" and strings["language"] == "tr"
    assert strings["book_instructions"] == "workflows/translation/tasks/translator/translate_strings_claude.md"
    assert strings["book_rules"] == "agents/translator.md"
    assert Path(strings["instructions"]).name == "strings.md"
    by_agent = {task.get_name(): task for task in
                load(monkeypatch, "--story", "a", "--source", "claude", "--languages", "tr").tasks}
    whole = by_agent["translate-pages-strings-claude"].agent_context()
    assert whole["book_instructions"] == "workflows/translation/tasks/translator/translate_pages_strings_claude.md"
    finder = tasks["find-name-forms"].agent_context()
    assert finder == {"task": "find", "language": "tr", "names_file": "i18n/names/tr.yaml",
                      "book_instructions": "workflows/translation/tasks/name_finder/find_name_forms.md"}
    for context in (strings, whole, finder):
        for key in ("guide", "instructions", "book_rules", "book_instructions"):
            named = context.get(key)
            if named and not (named.startswith("node_modules/") and not (ROOT / "node_modules").is_dir()):
                assert (ROOT / named).is_file(), f"{key} names {named}, which is no file"
    for role in ("translator", "translation-reviewer", "name-finder"):
        assert "Read" in launcher.front_matter(role)["tools"].split(", ")


def test_the_reviewers_signal_names_this_books_way_of_writing_a_round(monkeypatch):
    if not (ROOT / "content" / "genpei-war").is_dir():
        pytest.skip("genpei-war is not in content/")
    workflow = load(monkeypatch, "--story", "genpei-war", "--source", "claude", "--languages", "tr")
    review = next(task for task in workflow.tasks if task.get_name() == "review-translation")
    context = review.agent_context()
    assert context["book_instructions"] == "workflows/translation/tasks/translation_reviewer/review_translation.md"
    assert context["book_rules"] == "agents/translation-reviewer.md" and Path(context["instructions"]).is_file()


WINSLOW = {f"mcp__winslow__{tool}" for tool in ("roster", "apply_filter", "check_tasks", "batch")}


ROLES = ["translator", "translation-reviewer", "name-finder", "glossary-translator", "glossary-translation-reviewer",
         "glossary-name-finder"]


@pytest.mark.parametrize("role", ROLES)
def test_a_role_of_the_translation_has_the_winslow_tools_and_runs_no_task(role):
    """These agents check their tasks and never run one: the tasks with `run` are the draft, which pays a model,
    and the stamp. An agent that could run a task could do both."""
    fields = launcher.front_matter(role)
    tools = {tool.strip() for tool in fields["tools"].split(",")}
    assert WINSLOW <= tools, f"{role} lacks Winslow tools: {WINSLOW - tools}"
    assert "mcp__winslow__run_tasks" not in tools, f"{role} may run a task"
    assert not {"Agent", "mcp__winslow__start_session", "mcp__winslow__end_session"} & tools
    assert ("mcp__winslow__review_files" in tools) == role.endswith("translation-reviewer")
    assert fields.get("model") and fields.get("effort")
    text = (ROOT / ".claude" / "agents" / f"{role}.md").read_text()
    assert f"`{role}-<lang>`" in text and "agents/winslow.md" in text
    cmd = launcher.command(role, "story: x")
    assert "mcp__winslow__run_tasks" not in cmd


# What the review of phase 2b found ------------------------------------------------------------------------------

def a_task(monkeypatch, book, name, source="cloudflare", lang="tr"):
    """A task of the real workflow, loaded from this repository, for the story of the book in a temporary folder:
    a task reads the folder Winslow runs in, so the test goes there once the workflow is loaded."""
    workflow = load(monkeypatch, "--story", "a-story", "--source", source, "--languages", lang)
    monkeypatch.chdir(book)
    return next(task for task in workflow.tasks if task.get_name() == name), workflow


def signal(task):
    """What a task's check says: (the signal's name, its message, its context), or its answer."""
    try:
        return task.check()
    except TaskSignal as said:
        return type(said).__name__, str(said), said.context or {}


def test_a_story_with_no_names_file_blocks_its_name_finder_and_asks_nobody(monkeypatch, book):
    """13 stories of the book have no `.plan/names.yaml`. For such a story the finder's task once asked for
    work, "1 names have no form": the launcher starts an agent for a task that asks, and this agent may write
    only the names file. Now the task is blocked with the line, and a blocked task starts nobody."""
    (book / "content" / "a-story" / ".plan" / "names.yaml").unlink()
    finder, workflow = a_task(monkeypatch, book, "find-name-forms")
    kind, message, _ = signal(finder)
    assert (kind, message) == ("TaskBlock", NO_NAMES)
    # and so is each task that waits for the names, with the same line
    for name in ("translate-pages-cloudflare", "list-language"):
        task = next(task for task in workflow.tasks if task.get_name() == name)
        try:
            task.can_check()
            raise AssertionError(f"{name} does not wait for the names")
        except TaskSignal as said:
            assert (type(said).__name__, str(said)) == ("TaskBlock", NO_NAMES), name


def test_the_name_finders_task_passes_on_the_entries_check_and_not_on_keys_alone(monkeypatch, book):
    """A key alone completed the task once: an entry with a form and no quote passed, and the draft then gave
    that form to the model. The check now runs the names part of `quotes_check` on this story's names."""
    every = ["Taira no Kiyomori", "Antoku", "Kyoto", "the Taira"]
    source = book / "sources" / "tarih.txt"
    source.parent.mkdir()
    source.write_text("Taira no Kiyomori başkentte, Kyoto'da hüküm sürdü.\n")
    quote = {"file": "sources/tarih.txt", "quote": "Taira no Kiyomori başkentte, Kyoto'da hüküm sürdü."}
    good = {"Taira no Kiyomori": {"name": "Taira no Kiyomori", "status": "single", "sources": [quote]},
            "Kyoto": {"name": "Kyoto", "status": "single", "sources": [quote]},
            "Antoku": {"status": "unsourced"}, "the Taira": {"status": "unsourced"}}
    # a form with no source behind it, and one whose quote is in no file
    forms(book, "tr", {**good, "Kyoto": {"name": "Kioto", "status": "sourced"},
                       "Antoku": {"name": "Antoku", "status": "single",
                                  "sources": [{"file": "sources/tarih.txt", "quote": "Çocuk imparator Antoku"}]},
                       # another story's name: its entry is that story's work, and is not read here
                       "Carthage": {"name": "Kartaca", "status": "sourced"}})
    finder, _ = a_task(monkeypatch, book, "find-name-forms")
    kind, message, context = signal(finder)
    assert (kind, message) == ("TaskActionRequired", "2 entries of i18n/names/tr.yaml fail their check")
    assert sorted(context["lacks"]) == [
        'Antoku: "Çocuk imparator Antoku" is not in sources/tarih.txt, copy the quote again from the file',
        "Kyoto: status sourced takes 2 sources, it has 0"]
    # a name with no key comes first, as before: the entries are checked once none lacks
    forms(book, "tr", {name: entry for name, entry in good.items() if name != "the Taira"})
    assert signal(finder)[:2] == ("TaskActionRequired", "1 names have no form in tr")
    forms(book, "tr", good)
    assert signal(finder) is True
    # an entry of the wrong shape is a line for the finder, never an error of the task
    forms(book, "tr", {**good, "Kyoto": None})
    kind, message, _ = signal(finder)
    assert kind == "TaskBlock" and message.startswith("i18n/names/tr.yaml: the entry Kyoto is empty")
    assert set(every) == set(good)


class Blocks:
    """A stand-in for kitap's cutter of blocks, which needs Node: a block is a paragraph."""

    @staticmethod
    def cut(text):
        return [block for block in text.strip().split("\n\n") if block.strip()]

    @staticmethod
    def stamps(text):
        return [str(len(block)) for block in Blocks.cut(text)]


class Figure:
    """Cloudflare's answer to the read of the day's figure."""

    status_code, headers = 200, {}

    def __init__(self, used):
        self.used = used

    def json(self):
        rows = [{"sum": {"totalNeurons": self.used}}]
        return {"data": {"viewer": {"accounts": [{"aiInferenceAdaptiveGroups": rows}]}}, "errors": None}


def test_the_launchers_question_reads_this_books_unit_on_a_real_folder_and_the_ledger(monkeypatch, book, tmp_path):
    """Every test of the launcher gives a stand-in for `launch.before_agents`. This one asks the real question,
    with this book's unit on a folder and a ledger in a temporary folder: so the launcher's call, with the
    arguments it gives, is known to end in a stop where the day is used up, and in none where it has room."""
    ledger, used = tmp_path / "ledger", [0]

    def day(card=None):
        return budget.Budget(session=card, dir=ledger, token="FAKE-TOKEN", send=lambda url, **more: Figure(used[0]))

    monkeypatch.setattr(doors, "budget", day)
    monkeypatch.setattr(doors, "blocks", lambda unit: Blocks)
    forms(book, "tr", {name: {"status": "unsourced"} for name in StoryPages(book, "a-story").names()})

    def ask(source="cloudflare"):
        constraints.forget()
        return launch.before_agents(book, "a-story", source, ["tr"], card=None, unit_kinds=(StoryPages,))

    # no figure for today yet: nothing may start
    assert ask().startswith(f"{constraints.STOPPED}: the ledger has no count for today")
    day().ready()
    assert ask() is None, "two pages left for the model, and the day has room for the first"
    # the day is used up but for half a neuron. A figure is read again only when it is five minutes old, so the
    # day's ledger is taken away for the new one
    used[0] = 9999.5
    next(ledger.rglob("*.json")).unlink()
    day().ready()
    said = ask()
    assert said.startswith(f"{constraints.STOPPED}: today's neuron budget is used up"), said
    # with an agent as the source the ledger is not asked
    assert ask("claude") is None
    # a story that cannot be read is no leave to start
    assert launch.before_agents(book, "no-such-story", "cloudflare", ["tr"],
                                unit_kinds=(StoryPages,)).startswith(constraints.STOPPED)


# The glossary ----------------------------------------------------------------------------------------------------

TERMS = [{"id": "shogun", "title": "Shogun", "what": "a military ruler", "page": "kyoto", "word": "ruled",
          "entry": "new"}]


@pytest.fixture
def bound(book):
    """The book, with a glossary of one entry whose word the first page binds."""
    story = book / "content" / "a-story"
    text = story / "pages" / "010-rise" / "010-kyoto" / "text" / "en.md"
    text.write_text(text.read_text().replace("ruled", "[ruled](#shogun)"))
    for page in ("010-rise/010-kyoto", "010-rise/020-sea"):
        (story / "pages" / page / "page.yaml").write_text("date: 1180\n")
    (story / ".plan" / "glossary").mkdir()
    (story / ".plan" / "glossary" / "terms.yaml").write_text(yaml.safe_dump(TERMS))
    entry = book / "content" / "shared" / "glossary" / "shogun"
    (entry / "text").mkdir(parents=True)
    (entry / "entry.yaml").write_text("title: Shogun\nsources: [a book]\n")
    (entry / "text" / "en.md").write_text("A shogun ruled Japan from Kyoto for Antoku.\n")
    forms(book, "tr", {name: {"status": "unsourced"} for name in StoryPages(book, "a-story").names()})
    return book


def test_the_unit_of_the_glossary_is_sozluks_with_this_books_command_rules_and_names(bound):
    unit = GlossaryEntries(bound, "a-story")
    assert isinstance(unit, glossary.GlossaryEntries) and unit.covers_bindings
    assert unit.binary == bound / "node_modules" / ".bin" / "harita"
    assert unit.what == "a glossary entry of a history book for school students"
    assert unit.rules("tr") == StoryPages(bound, "a-story").rules("tr") and "A name takes no circumflex." in unit.rules("tr")
    assert [(text.id, text.home.name) for text in unit.texts()] == [("text", "shogun")]
    # held back until its term is found: the book has no terms file of the language yet
    assert list(unit.held("tr").values()) == ["shogun: i18n/terms/tr.yaml is not written"]
    (bound / "i18n" / "terms").mkdir()
    (bound / "i18n" / "terms" / "tr.yaml").write_text(yaml.safe_dump({"shogun": {"name": "şogun", "status": "sourced"}}))
    assert unit.held("tr") == {} and unit.missing("tr") == unit.texts()
    # a model is given the entry's term, and the forms of the people and places the entry names, as for a page
    forms(bound, "tr", {"Kyoto": {"name": "Kyoto"}, "Antoku": {"name": "Antoku Tenno"}})
    english = unit.texts()[0].source.read_text()
    assert unit.names_in(english, "tr") == [("Shogun", "şogun"), ("Antoku", "Antoku Tenno")]
    # an entry waits for the story's names as a page does
    forms(bound, "tr", {})
    assert unit.names_lacking("tr") == StoryPages(bound, "a-story").names_lacking("tr") != []


def test_a_name_that_an_entry_waits_for_is_asked_of_the_finder_though_the_pages_have_their_stamps(monkeypatch, bound):
    """The pages were translated and stamped. Then the story gets a name and a glossary. The entry's draft waits
    for the name, as a page's does: so the finder is a task of the run, and is asked while an entry is left. As
    a task of the pages alone it found its work settled and asked nobody, and the entry waited for good."""
    story = bound / "content" / "a-story"
    for page in ("010-rise/010-kyoto", "010-rise/020-sea"):
        (story / "pages" / page / "text" / "tr.md").write_text("Bir metin.\n")
    (story / "i18n" / "stamps").mkdir(parents=True)
    (story / "i18n" / "stamps" / "tr.yaml").write_text("pages:\n  kyoto: [a]\n  sea: [b]\nstrings: []\n")
    (bound / "i18n" / "terms").mkdir()
    (bound / "i18n" / "terms" / "tr.yaml").write_text(yaml.safe_dump({"shogun": {"name": "şogun", "status": "sourced"}}))
    names = StoryPages(bound, "a-story").names()
    forms(bound, "tr", {name: {"status": "unsourced"} for name in names[1:]})
    assert StoryPages(bound, "a-story").settled("tr") and not GlossaryEntries(bound, "a-story").settled("tr")
    finder, workflow = a_task(monkeypatch, bound, "find-name-forms")
    assert not finder.settled()
    assert signal(finder)[:2] == ("TaskActionRequired", "1 names have no form in tr")
    draft = next(task for task in workflow.tasks if task.get_name() == "translate-entries-cloudflare")
    with pytest.raises(TaskSignal, match="1 names have no form in tr yet"):
        draft.can_check()


def quoted(bound, forms_of_terms, source="Şogun, Japonya'yı yöneten askerî hükümdardı.\n"):
    (bound / "i18n" / "terms").mkdir(exist_ok=True)
    (bound / "i18n" / "terms" / "tr.yaml").write_text(yaml.safe_dump(forms_of_terms, allow_unicode=True))
    held = bound / "content" / "a-story" / ".terms-tr"
    held.mkdir(exist_ok=True)
    for name in ("a.txt", "b.txt"):
        (held / name).write_text(source)


def test_the_finder_of_terms_is_asked_for_each_key_and_this_books_check_holds_each_quote(monkeypatch, bound):
    """No hand step finds the terms. The task asks for a key for each entry of the story, counts what sozluk
    counts, and holds each quote with this book's check, as the finder of the names does."""
    finder, workflow = a_task(monkeypatch, bound, "find-entry-terms", source="claude")
    assert type(finder).dependencies == ("ReadBudget",)
    kind, message, context = signal(finder)
    assert (kind, message) == ("TaskActionRequired", "the terms of tr lack 1 things")
    assert context["lacks"] == ["shogun: no key in i18n/terms/tr.yaml"]
    assert context["task"] == "find-entry-terms" and context["terms"] == "i18n/terms/tr.yaml"
    assert context["book_instructions"] == "workflows/translation/tasks/glossary_name_finder/find_entry_terms.md"
    for key in ("terms_instructions", "book_instructions"):
        assert (ROOT / context[key]).is_file() or Path(context[key]).is_file(), key
    # the writers of the entries wait for it
    writer = next(task for task in workflow.tasks if task.get_name() == "translate-entries-claude")
    with pytest.raises(TaskSignal, match="1 entries have no term in i18n/terms/tr.yaml yet"):
        writer.can_check()
    quote = "Şogun, Japonya'yı yöneten askerî hükümdardı."
    sources = [{"file": f"content/a-story/.terms-tr/{name}", "quote": quote} for name in ("a.txt", "b.txt")]
    # a quote that is in no file, and a status with too few sources
    quoted(bound, {"shogun": {"name": "Şogun", "status": "sourced",
                              "sources": [{"file": sources[0]["file"], "quote": "Şogun bir generaldi."}]}})
    kind, message, context = signal(finder)
    assert (kind, message) == ("TaskActionRequired", "the terms of tr lack 2 things")
    assert sorted(context["lacks"]) == [
        'shogun: "Şogun bir generaldi." is not in content/a-story/.terms-tr/a.txt, copy the quote again from the file',
        "shogun: status sourced takes 2 sources, each a file of its own, it has 1"]
    # An entry of the wrong shape, or a file that does not parse, is the finder's to mend: its task asks for
    # it. A task that blocked or ended in error would start no agent, and the run would wait for a person.
    quoted(bound, {"shogun": {"name": "Şogun", "status": "sourced", "sources": sources, "forms": "Şogun"}})
    kind, message, context = signal(finder)
    assert kind == "TaskActionRequired" and context["lacks"] == ["i18n/terms/tr.yaml: the forms of shogun are no list"]
    (bound / "i18n" / "terms" / "tr.yaml").write_text('shogun: {name: "the "Şogun""}\n')
    kind, message, context = signal(finder)
    assert (kind, message) == ("TaskActionRequired", "the terms of tr lack 1 things")
    assert context["lacks"][0].startswith("i18n/terms/tr.yaml cannot be read as a mapping")
    assert finder.review_fingerprint(), "the fingerprint of the finder's work never raises"
    quoted(bound, {"shogun": {"name": "Şogun", "status": "sourced", "sources": sources}})
    assert signal(finder) is True
    with pytest.raises(TaskSignal, match="pages that bind a word have no text in tr yet|not listed"):
        writer.can_check()
    # a term that was not found is an answer: the task is complete, and the entry is held back
    # with what was tried: "not found" shows its work, since the entry is then shown in English
    quoted(bound, {"shogun": {"status": "unsourced"}})
    assert "takes what was tried" in signal(finder)[2]["lacks"][0]
    quoted(bound, {"shogun": {"status": "unsourced", "tried": ["Türk Ansiklopedisi: no article", "a history: none"]}})
    assert signal(finder) is True and len(GlossaryEntries(bound, "a-story").held("tr")) == 1
    # the reviewer of the glossary's translation reads the terms: the finder is one of its producers
    reviewer = next(task for task in workflow.tasks if task.get_name() == "review-entries-translation")
    assert "FindEntryTerms" in type(reviewer).dependencies
    # and the launcher names the held entry at its end, so the answer does not rest on an agent's report
    assert launcher.held_entries(bound, "a-story", ["tr", "de"]) == [
        "held back in tr: shogun: its term is unsourced in i18n/terms/tr.yaml: the site shows this entry in English",
        "held back in de: shogun: i18n/terms/de.yaml is not written: the site shows this entry in English"]
    assert launcher.held_entries(bound, "no-such-story", ["tr"]) == []


def test_a_term_the_owner_decided_needs_no_source_and_shows_its_decision(monkeypatch, bound):
    finder, _ = a_task(monkeypatch, bound, "find-entry-terms", source="claude")
    whole = {"name": "Şogun", "status": "decided", "decision": "The owner, 2026-12-31: no source.",
             "tried": ["an encyclopedia: no article", "a history: none"]}
    for left_out in ("decision", "tried"):
        quoted(bound, {"shogun": {key: value for key, value in whole.items() if key != left_out}})
        kind, message, context = signal(finder)
        assert (kind, message) == ("TaskActionRequired", "the terms of tr lack 1 things"), left_out
        assert "status decided is the owner's alone" in context["lacks"][0]
    # the word itself is still needed
    quoted(bound, {"shogun": {key: value for key, value in whole.items() if key != "name"}})
    assert "shogun: status decided takes a name" in signal(finder)[2]["lacks"]
    quoted(bound, {"shogun": whole})
    assert signal(finder) is True
    unit = GlossaryEntries(bound, "a-story")
    assert unit.held("tr") == {} and unit.missing("tr") == unit.texts()
    # an agent can write the status as well, so the launcher shows the owner each term that has it
    assert launcher.held_entries(bound, "a-story", ["tr"]) == [
        "decided by the owner in tr: shogun: Şogun: The owner, 2026-12-31: no source."]


def test_W18_a_story_with_bindings_is_taken_and_one_with_no_list_of_terms_is_not(monkeypatch, bound):
    """Until the glossary's tasks were in the workflow, every run of a story whose texts bind a word was refused
    at its start. Now the entries are a unit of the run. What is still refused is a story that binds a word and
    has no list of terms: its entries would stay in English with no task to say so."""
    monkeypatch.setattr(doors, "blocks", lambda unit: Blocks)
    for source in ("cloudflare", "claude"):
        monkeypatch.chdir(ROOT)
        task, _ = a_task(monkeypatch, bound, "stamp", source)
        assert [type(unit) for unit in task.run_units()] == [StoryPages, GlossaryEntries]
        constraints.forget()
        assert constraints.refusal(task.run_units(), ["tr"], task.cf, False, doors.blocks) is None
        # with no unit for the entries the same story is refused, as it was
        assert constraints.refusal(task.run_units()[:1], ["tr"], task.cf, False, doors.blocks) == (
            "1 texts bind a glossary word, and no task of this run translates the story's glossary")
    (bound / "content" / "a-story" / ".plan" / "glossary" / "terms.yaml").unlink()
    assert constraints.refusal(task.run_units(), ["tr"], True, False, doors.blocks).startswith("1 texts bind")


def test_the_glossarys_tasks_are_part_of_a_run_only_where_the_story_has_its_list_of_terms(monkeypatch, bound):
    workflow = load(monkeypatch, "--story", "a-story", "--source", "cloudflare", "--languages", "tr")
    monkeypatch.chdir(bound)
    tasks = {task.get_name(): task for task in workflow.tasks}
    assert all(tasks[name].is_eligible() for name in OF_THE_GLOSSARY - {"translate-entries-claude"})
    assert not tasks["translate-entries-claude"].is_eligible(), "with a model, the agent's whole translation is no task"
    (bound / "content" / "a-story" / ".plan" / "glossary" / "terms.yaml").unlink()
    assert not any(tasks[name].is_eligible() for name in OF_THE_GLOSSARY)
    assert tasks["translate-strings-claude"].is_eligible() and tasks["stamp"].is_eligible()


def test_each_signal_of_the_glossary_names_files_its_agent_can_read(monkeypatch, bound):
    task, workflow = a_task(monkeypatch, bound, "finish-entries-claude")
    context = task.agent_context()
    assert context["task"] == "finish-entries-claude" and context["language"] == "tr"
    assert context["book_instructions"] == "workflows/translation/tasks/glossary_translator/finish_entries_claude.md"
    assert context["held_back"] == ["shogun: i18n/terms/tr.yaml is not written"]
    assert context["terms"] == "i18n/terms/tr.yaml" and context["list"] == "content/a-story/.plan/glossary/terms.yaml"
    for key in ("instructions", "rules", "book_instructions"):
        assert (ROOT / context[key]).is_file(), f"{key} names {context[key]}, which is no file"
    review = next(seen for seen in workflow.tasks if seen.get_name() == "review-entries-translation")
    named = review.agent_context()
    assert named["book_instructions"] == (
        "workflows/translation/tasks/glossary_translation_reviewer/review_entries_translation.md")
    assert Path(named["model_drafts"]).is_file()
    monkeypatch.chdir(ROOT)
    whole, _ = a_task(monkeypatch, bound, "translate-entries-claude", "claude")
    assert whole.agent_context()["book_instructions"] == (
        "workflows/translation/tasks/glossary_translator/translate_entries_claude.md")
    monkeypatch.chdir(ROOT)
    for role in ("glossary-translator", "glossary-translation-reviewer"):
        assert "Read" in launcher.front_matter(role)["tools"].split(", ")


@pytest.mark.parametrize("story", ["texas-revolution", "ottoman-suleyman-i"])
def test_the_two_stories_with_a_glossary_have_a_unit_of_entries_that_covers_their_bindings(story):
    """Read from the real folders, with no build and no call: every entry the story's texts bind is a text of
    the unit, so no binding is left with nobody to translate its entry."""
    if not (ROOT / "content" / story / ".plan" / "glossary" / "terms.yaml").is_file():
        pytest.skip(f"{story} has no glossary in this checkout")
    unit, of_pages = GlossaryEntries(ROOT, story), StoryPages(ROOT, story)
    bound = {id for text in of_pages.texts() for _, id in glossary.BINDING.findall(text.source.read_text())}
    assert unit.covers_bindings and bound and unit.unwritten() == []
    assert bound <= {text.home.name for text in unit.texts()}
    assert all(text.id == "text" and text.home == ROOT / "content" / "shared" / "glossary" / text.home.name
               for text in unit.texts())
    # No terms are found for any language yet (the book has no i18n/terms/), so a run holds every entry back
    # and says so, and the pages are worked on.
    if not (ROOT / "i18n" / "terms" / "tr.yaml").is_file():
        assert len(unit.held("tr")) == len(unit.texts()) and unit.missing("tr") == []


def test_a_patch_that_fails_after_its_dry_run_is_not_said_to_be_applied(tmp_path):
    """`scripts/patches.mjs` brings the installed kitap up to the fixes that wait for a release. A dry run can
    pass and the real run still fail, and a package half patched must end the install with a fault."""
    import os
    import shutil
    import subprocess

    if not shutil.which("node"):
        pytest.skip("no node on this machine")
    package = tmp_path / "node_modules" / "@openbooknetwork" / "kitap"
    package.mkdir(parents=True)
    (package / "package.json").write_text('{"version": "1.0.0"}')
    (tmp_path / "patches").mkdir()
    (tmp_path / "patches" / "kitap-1.0.0-a-fix.patch").write_text("--- a/x\n+++ b/x\n")
    # a stand-in for `patch`: its dry run passes, and its real run cannot write
    fake = tmp_path / "bin" / "patch"
    fake.parent.mkdir()
    fake.write_text('#!/bin/sh\nfor a in "$@"; do [ "$a" = "--dry-run" ] && exit 0; done\n'
                    'echo "cannot write x" >&2\nexit 1\n')
    fake.chmod(0o755)
    env = {**os.environ, "PATH": f"{fake.parent}{os.pathsep}{os.environ['PATH']}"}
    done = subprocess.run(["node", str(ROOT / "scripts" / "patches.mjs")], cwd=tmp_path, env=env,
                          capture_output=True, text=True)
    assert done.returncode == 1, done.stdout
    assert "kitap-1.0.0-a-fix.patch: failed on kitap 1.0.0: cannot write x" in done.stdout
    assert "applied" not in done.stdout


# The people of a glossary ---------------------------------------------------------------------------------------------

@pytest.fixture
def peopled(book):
    """The book, with one person of its story bound and no list of terms: as `genpei-war` will be."""
    story = book / "content" / "a-story"
    text = story / "pages" / "010-rise" / "010-kyoto" / "text" / "en.md"
    text.write_text(text.read_text().replace("Taira no Kiyomori", "[Taira no Kiyomori](#taira-no-kiyomori)"))
    for page in ("010-rise/010-kyoto", "010-rise/020-sea"):
        (story / "pages" / page / "page.yaml").write_text("date: 1180\n")
    plan = story / ".plan" / "glossary"
    plan.mkdir()
    (plan / "people.yaml").write_text(yaml.safe_dump([{"name": "Taira no Kiyomori", "who": "head of the Taira",
                                                       "why": "the story is his rise", "page": "kyoto",
                                                       "word": "Taira no Kiyomori", "earlier": [], "later": None}]))
    (plan / "people-names.yaml").write_text(yaml.safe_dump([{
        "name": "Taira no Kiyomori", "id": "taira-no-kiyomori", "title": "Taira no Kiyomori", "also": ["Kiyomori"],
        "wikidata": "Q1", "entry": "new", "not_same": []}]))
    entry = book / "content" / "shared" / "glossary" / "taira-no-kiyomori"
    (entry / "text").mkdir(parents=True)
    (entry / "entry.yaml").write_text(yaml.safe_dump({"kind": "person", "title": "Taira no Kiyomori",
                                                      "also": ["Kiyomori"], "born": "1118", "died": "1181",
                                                      "role": "head of the Taira", "sources": ["a book"]}))
    (entry / "text" / "en.md").write_text("Taira no Kiyomori ruled the court.\n\nKiyomori took Antoku to Kyoto.\n")
    return book


def test_a_story_with_people_and_no_terms_has_a_unit_of_entries_and_its_tasks(monkeypatch, peopled):
    unit = GlossaryEntries(peopled, "a-story")
    assert unit.covers_bindings and unit.person_ids() == ["taira-no-kiyomori"] and unit.unready() is None
    assert unit.terms_lacking("tr") == ["taira-no-kiyomori"], "the finder of terms is asked for the person's name"
    workflow = load(monkeypatch, "--story", "a-story", "--source", "claude", "--languages", "tr")
    monkeypatch.chdir(peopled)
    tasks = {task.get_name(): task for task in workflow.tasks}
    assert all(tasks[name].is_eligible() for name in ("find-entry-terms", "translate-entries-claude",
                                                      "review-entries-translation"))


def test_in_a_persons_own_text_the_persons_names_take_the_entrys_forms_and_not_the_pages(peopled):
    unit = GlossaryEntries(peopled, "a-story")
    (peopled / "i18n" / "terms").mkdir()
    (peopled / "i18n" / "terms" / "tr.yaml").write_text(yaml.safe_dump({"taira-no-kiyomori": {
        "name": "Taira no Kiyomori Hazretleri", "short": "Kiyomori Bey", "status": "sourced"}}, allow_unicode=True))
    forms(peopled, "tr", {"Taira no Kiyomori": {"name": "Tayra Kiyomori"}, "Kiyomori": {"name": "Kiyomori Paşa"},
                          "Antoku": {"name": "Antoku Tenno"}, "Kyoto": {"name": "Kyoto"}})
    own = unit.texts()[0].source.read_text()
    assert unit.names_in(own, "tr") == [("Taira no Kiyomori", "Taira no Kiyomori Hazretleri"),
                                        ("Kiyomori", "Kiyomori Bey"), ("Antoku", "Antoku Tenno")]
    # a page of the story keeps the forms of its own names: the person's title is the one thing the entry adds
    page = "Kiyomori sailed with Antoku."
    assert ("Kiyomori", "Kiyomori Paşa") in unit.names_in(page, "tr")
