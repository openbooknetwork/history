"""The two commands of the review of a story's list of articles (the task `review-articles`). Run from the repo root:

    uv run python -m story.tools.articles <story>                  # writes what the reviewer reads
    uv run python -m story.tools.articles <story> --round <path>   # writes the next round from the answers

An article has some thousand lines and the question is only what it is about. So the first command lays out, in
`.cache/source-reviewer/<story>/articles.md`, each line of `wikipedia.urls` with its note beside the dates and
places of the article's infobox and its opening paragraph (story/articles.py). Its first line is `read`, the
fingerprint of all of it. It prints the path, the count of lines and the bytes.

The reviewer writes one answer for each line into `content/<story>/.plan/articles.yaml`. The second command makes
the round of Winslow from those answers: a failure for each `not-same`, under the fingerprint the answers were
given on. A round written by hand could pass a list no answer was given on, so no hand writes it. `<path>` is the
folder of the next round, as the task's context gives it.

Status 0 where the round is written, or was written before from the same answers: a second round of the same
answers has no reason, and Winslow counts it toward the reviewer's limit. Status 1, with the lines, where the
answers do not stand, `<path>` is not the next round, or the story has no review of its list. Status 2 for a story
that has no folder.
"""

import sys
from collections import Counter
from pathlib import Path

from winslow.review import ReviewFolder

from story import rules
from story.articles import Articles
from story.forms.articles import NOT_SAME, SAME, Answers
from story.forms.base import read
from story.forms.files import articles_reviewed
from story.reviews import producer_key
from story.validators.common import say, story_dir

USAGE = "usage: uv run python -m story.tools.articles <story> [--round <path>], from the repo root"
PRODUCER = "find-articles"


def write(story, out):
    """Writes the reviewer's file for the story in the folder `story`, and gives its path and its count of lines."""
    articles = Articles(story)
    out.mkdir(parents=True, exist_ok=True)
    file = out / "articles.md"
    file.write_text(articles.text())
    return file, len(articles.lines)


def write_round(story, path):
    """Writes the round at `path` from the story's answers: (status, the lines to print)."""
    articles, folder = Articles(story), ReviewFolder(Path(path).parent)
    if not articles_reviewed(story):
        return 1, [f"the list of {Path(story).name} has no review: it was listed before it (story/forms/files.py)"]
    found = rules.run("article-review", story)
    if found.unwritten:
        return 1, [f"{found.unwritten} is not written: write the answers first"]
    if found.faults:
        return 1, [f"{found.says} has {len(found.faults)} lines, and no round is written:", *found.lines]
    key = producer_key(PRODUCER, {})
    if articles.agrees(folder.last_file(key)):
        return 0, ["the round is written: check the task"]
    if Path(path).resolve() != folder.round_path(folder.last_round + 1).resolve():
        return 1, [f"{path} is not the next round of its folder, which is "
                   f"{folder.round_path(folder.last_round + 1)}: check the task, and take the path it gives"]
    answers = read(Answers, articles.answers).value
    folder.write_round({key: {"failures": articles.failures(), "actioned": False, "fingerprint": answers.read}})
    counts = Counter(entry.answer for entry in answers.articles)
    return 0, [f"round written: {counts[SAME]} {SAME}, {counts[NOT_SAME]} {NOT_SAME}. Check the task."]


def main(argv):
    args, path = list(argv), None
    if "--round" in args:
        at = args.index("--round")
        if at + 1 >= len(args):
            say("err", USAGE)
            return 2
        path = args[at + 1]
        del args[at:at + 2]
    if len(args) != 1:
        say("err", USAGE)
        return 2
    story = story_dir(args[0])
    if story is None:
        say("err", f"no story folder is named {args[0]}")
        return 2
    if path is None:
        file, count = write(story, Path(".cache") / "source-reviewer" / args[0])
        say("out", f"{file}\n{count} lines of wikipedia.urls, {file.stat().st_size} bytes")
        return 0
    status, lines = write_round(story, path)
    say("out" if status == 0 else "err", "\n".join(lines))
    return status


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
