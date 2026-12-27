"""The prompts of the pipeline point at things that exist: each file a role, a task or a guide names, each section of a
guide it names, and each `story.` module a command runs. No line of them is longer than 120 characters."""

import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
PROMPTS = sorted({*ROOT.glob("agents/*.md"), *ROOT.glob(".claude/agents/*.md"), *ROOT.glob(".claude/commands/*.md"),
                  *ROOT.glob("workflows/*/tasks/*/*.md"), ROOT / "AGENTS.md", ROOT / "workflows" / "AGENTS.md"})
# the folders and files at the root that a prompt names by a path from there
ROOTS = ("agents/", "workflows/", "story/", "scripts/", "content/", ".claude/", "hooks/", "tests/", "node_modules/")
FILES = ("AGENTS.md", "README.md", "launcher.py")
CODE = re.compile(r"`([^`\n]+)`")
# a run of quoted names, then the guide they are in: "A", "B" and "C" in `agents/pages.md`
SECTIONS = re.compile(r'((?:"[^"\n]+"(?:,\s*|\s+and\s+|\s+)?)+)\s*(?:of|in)\s+`?(agents/[\w./-]+\.md)`?')
AWK = re.compile(r"awk '/\^## /\{p=!?/([^/]+)/\} p' (agents/[\w./-]+\.md)")
MODULE = re.compile(r"python -m (story(?:\.\w+)+)")


def prose(path):
    """The lines of a prompt, without its front matter: a role's description and tools are one line each."""
    lines = path.read_text().split("\n")
    if lines[0] == "---":
        end = lines.index("---", 1)
        return [""] * (end + 1) + lines[end + 1:]
    return lines


def ids(path):
    return [str(path.relative_to(ROOT))]


def named_paths(path):
    """Each path from the root that the prompt names in backticks, with the line it stands on."""
    for number, line in enumerate(prose(path), 1):
        for code in CODE.findall(line):
            for word in code.split():
                word = word.strip("\"',:;()")
                if word.startswith(ROOTS) or word in FILES:
                    yield number, word


def exists(word):
    """Whether a named path exists. A path with a placeholder, such as `content/<story>/.plan/rules.md`, exists where
    its part before the first placeholder does, since the rest is a story's own."""
    if "node_modules/" in word and not (ROOT / "node_modules").is_dir():
        return True
    cut = re.split(r"[<*${]", word, maxsplit=1)
    if len(cut) > 1:
        head = cut[0].rsplit("/", 1)[0]
        return (ROOT / head).exists()
    return (ROOT / word.rstrip("/")).exists()


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_every_named_path_exists(path):
    missing = [f"{number}: {word}" for number, word in named_paths(path) if not exists(word)]
    assert not missing, missing


def headings(guide):
    """The headings of a guide, and the bold words that open a paragraph or an item, such as **Ending a session.**"""
    text = (ROOT / guide).read_text()
    return ({re.sub(r"^#+\s*", "", line).strip() for line in text.split("\n") if line.startswith("#")}
            | set(re.findall(r"^(?:- )?\*\*([^*]+?)\.?\*\*", text, re.M)))


def found(name, have):
    """A heading may go on after the name it is named by: "Packs" names "Packs: work that moves between machines"."""
    return any(heading == name or heading.startswith(name + ":") for heading in have)


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_every_named_section_is_in_its_guide(path):
    text = "\n".join(prose(path))
    missing = []
    for names, guide in SECTIONS.findall(text.replace("\n", " ")):
        if not (ROOT / guide).exists():
            continue
        have = headings(guide)
        missing += [f"{name} in {guide}" for name in (re.sub(r"\s+", " ", n) for n in re.findall(r'"([^"]+)"', names))
                    if not found(name, have)]
    for pattern, guide in AWK.findall(text):
        lines = [line for line in (ROOT / guide).read_text().split("\n") if line.startswith("## ")]
        for part in pattern.split("|"):
            if not any(re.search(part, line) for line in lines):
                missing.append(f"/{part}/ in {guide}")
    assert not missing, missing


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_every_module_a_command_runs_exists(path):
    missing = []
    for module in MODULE.findall("\n".join(prose(path))):
        file = ROOT / module.replace(".", "/")
        if not (file.with_suffix(".py").exists() or (file / "__init__.py").exists() or (file / "__main__.py").exists()):
            missing.append(module)
    assert not missing, missing


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_no_line_is_longer_than_120(path):
    """A table's row cannot be wrapped, so a table is left out."""
    long = [number for number, line in enumerate(prose(path), 1) if len(line) > 120 and not line.startswith("|")]
    assert not long, long


# The stop of a translation, in the notes (lisan): when the day's budget is used up nothing takes the work over. The
# overseer runs the launcher, so its notes are the third lock, after Winslow's gates and the launcher's own question.
COMMAND = ROOT / ".claude" / "commands" / "translate-story.md"
SENTENCES = (
    "The source, the languages and `--spend-up-to` are what the user typed in this command, and nothing else. "
    "You never add, change or drop one.",
    "Where the launcher ends with a line that starts with `waits:` or `stuck:`, or with any task that is not "
    "completed, the run is over. You start no agent of any kind, you run no command but the reads of your "
    "report, and you run the launcher no second time. You dispatch no `translator` and no "
    "`translation-reviewer` by hand, in any run of this command.",
    "Your report gives the launcher's last lines word for word, the neurons used and left as "
    "`python -m lisan budget` prints them, and what each agent cost.",
)
# Every note an agent of a translation reads, the command and the overseer's among them.
TRANSLATION_NOTES = sorted({COMMAND, ROOT / "agents" / "overseer.md", ROOT / "agents" / "by-hand.md",
                            ROOT / "agents" / "winslow.md", ROOT / "agents" / "translator.md",
                            ROOT / "agents" / "translation-reviewer.md",
                            *(ROOT / ".claude" / "agents" / f"{role}.md"
                              for role in ("translator", "translation-reviewer", "name-finder", "overseer",
                                           "glossary-translator", "glossary-translation-reviewer")),
                            *ROOT.glob("workflows/translation/tasks/*/*.md")})


def one_line(text):
    return re.sub(r"\s+", " ", text)


@pytest.mark.parametrize("path", [COMMAND, ROOT / "agents" / "overseer.md"], ids=ids)
def test_the_overseers_three_sentences_stand_word_for_word(path):
    text = one_line("\n".join(prose(path)).replace("\n- ", "\n").replace("\n  ", "\n"))
    for sentence in SENTENCES:
        assert sentence in text, sentence[:60]


MENDING = ("put right", "run the launcher again", "--session", "uv run winslow", "start it once")


def sections_named(command):
    """Each part of a file that the command tells its overseer to read: (file, heading), from the sentence
    `Read "<heading>" ... in <file>`."""
    named = []
    for sentence in re.findall(r"Read ([^.]*?) in (agents/[a-z-]+\.md)", one_line(command)):
        named += [(sentence[1], heading) for heading in re.findall(r'"([^"]+)"', sentence[0])]
    return named


def part(text, heading):
    """The part of a markdown file under one heading of any level, up to the next heading of that level or
    above."""
    lines = text.split("\n")
    for at, line in enumerate(lines):
        found = re.fullmatch(rf"(#+) {re.escape(heading)}", line.strip())
        if found:
            level = len(found.group(1))
            rest, fenced = lines[at + 1:], False
            for end, later in enumerate(rest):
                # a comment of a command in a code block starts with the same sign as a heading
                fenced ^= later.startswith("```")
                if not fenced and re.match(rf"#{{1,{level}}} ", later):
                    return "\n".join(rest[:end])
            return "\n".join(rest)
    return None


def test_every_text_the_command_sends_its_overseer_to_has_no_way_on_after_a_run_that_is_left():
    """`/build-glossary` tells its overseer to put right what stops a run and to run the launcher again. Here
    that would be the way round the stop. The words are held out of the command, and out of every part of the
    notes that the command tells the overseer to read and follow: a command that named "The run" would order
    the mending without holding a word of it."""
    command = COMMAND.read_text()
    named = sections_named(command)
    assert named == [("agents/overseer.md", "Translations")], "the command names another text: this test reads it"
    texts = {"the command": command}
    for file, heading in named:
        texts[f"{heading} in {file}"] = part((ROOT / file).read_text(), heading)
    for name, text in texts.items():
        assert text, f"{name} is not found"
        for words in MENDING:
            assert words not in one_line(text).lower(), f"{name} says: {words}"
    assert "launcher.py translation $ARGUMENTS" in command
    # the part of the notes that does mend a run says that it is not for a translation
    run = part((ROOT / "agents" / "overseer.md").read_text(), "The run")
    assert "put right" in run, "the test reads the wrong part"
    assert "The workflow `translation` is not run by this section." in one_line(run)
    # no file but the one named is left for the overseer to follow
    assert "No other part of that file holds for this workflow" in one_line(command)


def test_the_overseer_ends_the_session_of_a_translation():
    """The launcher never ends a session, and the part of the notes that says who does is not read for a
    translation. Without a word of its own each run would leave one open."""
    for text in (COMMAND.read_text(), part((ROOT / "agents" / "overseer.md").read_text(), "Translations")):
        assert "`end_session`" in text and "without `force`" in one_line(text)


def test_the_launchers_opening_comment_names_no_option_only_the_owner_types():
    """`AGENTS.md` tells every agent to learn a script from the comment that opens it, and `--help` prints the
    help of each option."""
    import launcher
    for word in ("--spend-up-to", "spend_up_to", "<claude|cloudflare>", "--into-stamped", "--source claude"):
        assert word not in launcher.__doc__, word
    source = (ROOT / "launcher.py").read_text()
    assert 'parser.add_argument("--spend-up-to", metavar="NEURONS", help=argparse.SUPPRESS)' in source


@pytest.mark.parametrize("path", TRANSLATION_NOTES, ids=ids)
def test_no_note_names_a_way_round_the_stop(path):
    """The option that raises the day's limit is named in the first sentence alone, and nowhere is an agent
    told of the other source as a thing to type."""
    text = one_line("\n".join(prose(path)).replace("\n- ", "\n").replace("\n  ", "\n"))
    for sentence in SENTENCES:
        text = text.replace(sentence, "")
    for word in ("--spend-up-to", "spend_up_to", "--source claude", "--into-stamped"):
        assert word not in text, f"{word} outside the three sentences"


def test_build_glossary_with_translate_runs_the_translation_workflow_by_its_own_rules():
    """`/build-glossary <story> translate` hands the glossary's translation to the workflow `translation`. That
    run has the stop, so the command's own way of mending a run that is left is said not to hold for it, and
    nobody is dispatched by hand."""
    command = one_line((ROOT / ".claude" / "commands" / "build-glossary.md").read_text())
    with_translate = command[command.index("**With `translate`**"):command.index("End with the count")]
    assert "launcher.py translation $story" in with_translate
    assert 'Read "Translations" in agents/overseer.md' in with_translate
    assert '"Left work" above is not for it' in with_translate and "no second time" in with_translate
    assert "you never start a Winslow server" in with_translate
    assert "glossary-translator" not in with_translate, "no agent of the glossary's translation is started by hand"
    for words in ("--spend-up-to", "--source claude", "--into-stamped"):
        assert words not in command
    notes = part((ROOT / "agents" / "overseer.md").read_text(), "The glossary")
    assert ("You dispatch no `glossary-name-finder`, no `glossary-translator` and no `glossary-translation-reviewer` "
            "by hand") in one_line(notes)
    # the terms are found inside the run: the hand step that found them is gone from the notes and the command
    assert "glossary-name-forms" not in notes and "glossary-name-forms" not in command
    assert "find-entry-terms" in with_translate and "you dispatch none by hand" in with_translate


def test_the_glossarys_reviewer_is_told_to_read_the_terms_and_that_a_wrong_one_is_a_failure():
    """With a model as the source this book's note says "write no failure" for the draft. That rule is the
    model's draft's alone: the finder of the terms is an agent, and a wrong term must reach it."""
    task = ROOT / "workflows" / "translation" / "tasks" / "glossary_translation_reviewer"
    note = one_line((task / "review_entries_translation.md").read_text())
    assert "you write no failure at all" not in note
    for words in ("you write no failure for the model's draft, the producer `translate-entries-cloudflare`",
                  "That rule holds for the model's draft alone",
                  "a failure for it costs no call to a model",
                  "each quote in its file under `content/<story>/.terms-<lang>/`",
                  "is a failure for `find-entry-terms`, with either source of the texts",
                  "You never change the terms file yourself"):
        assert words in note, words
    role = one_line((ROOT / ".claude" / "agents" / "glossary-translation-reviewer.md").read_text())
    assert "The terms of this story are work you review" in role
    assert "a wrong term is a failure for `find-entry-terms`" in role
    finder = one_line((ROOT / "workflows" / "translation" / "tasks" / "glossary_name_finder"
                       / "find_entry_terms.md").read_text())
    assert "A failure of the reviewer" in finder and "Two sources are two files" in finder
