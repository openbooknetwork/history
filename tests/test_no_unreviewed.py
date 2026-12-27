"""H1, this book's part: the check of CI that no translated text is in git without its review's stamp
(scripts/no_unreviewed.py). The script is lisan's, and each of its cases is tested there. Here: this book's copy
is that script, its list of old translations is exact, the three workflows of CI run it before a build, and git
ignores the record of what a model wrote."""

import functools
import subprocess
from pathlib import Path

import pytest
from lisan import no_unreviewed

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "no_unreviewed.py"
EXCEPTIONS = ROOT / "scripts" / "no_unreviewed.exceptions"
RUN = "python3 scripts/no_unreviewed.py"


def test_the_script_is_lisans_as_it_is():
    assert SCRIPT.read_text() == Path(no_unreviewed.__file__).read_text()


def at_head():
    """The paths of the last commit and a reader of each, as CI meets them after a push. Not the working tree: a
    run of a translation lists its language in `story.yaml`, a tracked file, long before its stamps are added
    to git, and a test that read the disk would then be red with nothing wrong in the code."""
    listed = subprocess.run(["git", "ls-tree", "-r", "-z", "--name-only", "HEAD"], cwd=ROOT, capture_output=True,
                            check=True).stdout
    tracked = [path for path in listed.decode().split("\0") if path]

    # the check asks for a story's `story.yaml` once for each of its texts, and each ask is a process
    @functools.cache
    def read(path):
        shown = subprocess.run(["git", "show", f"HEAD:{path}"], cwd=ROOT, capture_output=True, check=True)
        return shown.stdout.decode("utf-8", errors="replace")

    return tracked, read


def test_the_last_commit_passes_with_its_eight_old_pairs_and_no_other():
    """The script's own run, on what git tracks and the disk holds, is CI's: `test_ci_runs_the_check` holds
    that. The list of exceptions is read from the disk, where this work wrote it."""
    tracked, read = at_head()
    listed = no_unreviewed.exceptions_of(EXCEPTIONS.read_text())
    assert no_unreviewed.faults(tracked, read, listed) == []
    assert len(listed) == 8 and {lang for _, lang in listed} == {"tr"}
    assert all(count > 0 for count in listed.values()), "a pair with no count excuses nothing"
    assert sum(1 for folder, _ in listed if folder.startswith("content/ottoman/")) == 4


def test_a_count_that_is_too_high_or_too_low_fails_at_the_last_commit():
    """The list cannot grow in silence, and it gets shorter as the old pairs are reviewed."""
    tracked, read = at_head()
    listed = no_unreviewed.exceptions_of(EXCEPTIONS.read_text())
    pair = ("content/viking-age", "tr")
    for count in (listed[pair] - 1, listed[pair] + 1):
        found = no_unreviewed.faults(tracked, read, {**listed, pair: count})
        assert found and all("content/viking-age" in line for line in found)


@pytest.mark.parametrize("name", ["check.yml", "build.yml", "deploy.yml"])
def test_ci_runs_the_check_and_a_build_comes_after_it(name):
    text = (ROOT / ".github" / "workflows" / name).read_text()
    assert f"- run: {RUN}\n" in text
    if "npm run build" in text:
        assert text.index(RUN) < text.index("npm ci") < text.index("npm run build")


def test_git_ignores_the_record_of_what_a_model_wrote():
    paths = ["content/genpei-war/i18n/machine/tr.yaml", "content/shared/glossary/legion/i18n/machine/tr.yaml",
             "content/ottoman/ottoman-mehmed-ii/i18n/machine/de.yaml", ".cache/lisan/check/genpei-war/tr.json", ".env"]
    done = subprocess.run(["git", "check-ignore", *paths], cwd=ROOT, capture_output=True, text=True)
    assert done.stdout.split() == paths


GUARD = ROOT / "scripts" / "no-path-sources.sh"


def test_a_package_from_a_folder_beside_the_book_keeps_the_pull_request_red(tmp_path):
    """lisan is a path source while it is built beside this book. On main that breaks `uv sync` on every machine
    without the folder, and the launcher imports lisan, so no workflow would start. The check of a pull request
    fails until the source names a tag."""
    file = tmp_path / "pyproject.toml"
    tagged = ('[tool.uv.sources]\nsozluk = { git = "https://github.com/openbooknetwork/sozluk", tag = "v0.1.1" }\n'
              '# a comment that says path = "../x" is no source\n')
    file.write_text(tagged)
    passed = subprocess.run([str(GUARD), str(file)], capture_output=True, text=True)
    assert (passed.returncode, passed.stdout) == (0, "")
    file.write_text(tagged + 'lisan = { path = "../lisan", editable = true }\n')
    failed = subprocess.run([str(GUARD), str(file)], capture_output=True, text=True)
    assert failed.returncode == 1 and 'lisan = { path = "../lisan", editable = true }' in failed.stdout
    assert "tag it" in failed.stdout
    assert "- run: scripts/no-path-sources.sh\n" in (ROOT / ".github" / "workflows" / "check.yml").read_text()
