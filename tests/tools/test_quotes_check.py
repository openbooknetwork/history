"""Runs story/tools/quotes_check.py, the port of scripts/quotes-check.mjs, on wrong arguments, on made-up stories and
names files in a temporary folder, and on one real story, and asserts the same exit code, stdout and stderr as the
script gave. What the script gave is kept under expected/quotes_check/, one JSON file a case; with RECORD_NODE=1 in
the environment the script is run again and the file rewritten, so normal runs need no node. Where node threw, its
stack trace is not ported: the port prints the line of it that names the error, and the test asserts that line, or
only the error's name where js-yaml words a fault of YAML its own way."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "quotes-check.mjs"
MODULE = "story.tools.quotes_check"
EXPECTED = Path(__file__).resolve().parent / "expected" / "quotes_check"
RECORD = os.environ.get("RECORD_NODE") == "1"


def port(cwd, args):
    """The port's (status, stdout, stderr)."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    r = subprocess.run([sys.executable, "-m", MODULE, *args], cwd=cwd, env=env, capture_output=True, timeout=60)
    return r.returncode, r.stdout.decode(), r.stderr.decode()


def node(case, cwd, args):
    """The script's (status, stdout, stderr), run and kept where RECORD_NODE=1, else read from its file."""
    file = EXPECTED / f"{case}.json"
    if RECORD:
        r = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True, timeout=60)
        out = {"args": args, "code": r.returncode, "stdout": r.stdout.decode(),
               "stderr": r.stderr.decode().replace(str(cwd), "<root>").replace(str(REPO), "<repo>")}
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    out = json.loads(file.read_text())
    return out["code"], out["stdout"], out["stderr"]


def assert_same(case, cwd, args):
    """The port answers as the script did."""
    ncode, nout, nerr = node(case, cwd, args)
    pcode, pout, perr = port(cwd, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and "\n    at " in nerr:
        # the error's name, and its words where js-yaml's are not PyYAML's
        name = perr.split(":", 1)[0]
        assert any(line.startswith(name + ": ") for line in nerr.splitlines())
        assert name == "YAMLException" or perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr


def write(root, files):
    """Writes each file of a mapping of paths to texts under root."""
    for name, text in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)


SOURCE = """'''Garibaldi''' landed at [[Marsala|Marsala]] on 11 May 1860 with {{lang|it|the Thousand}}.<ref>Trevelyan</ref>
The “Bourbon” army   fell back to Palermo.<!-- a note --> Its ‘garrison’ sailed away in June.
A long sentence about the 𝔣ancy siege of Gaeta that goes on and on well past sixty characters of text.
"""

STORY = {
    "content/group/tale/story.yaml": "title: Tale\n",
    "content/group/tale/.wikipedia/Garibaldi.txt": SOURCE,
    "content/group/tale/.references/Trevelyan (1909).txt": "The Bourbon army fell back to Palermo, and Garibaldi "
                                                           "followed it.\n",
    "content/shared/story.yaml": "title: shared is skipped\n",
    "content/tale/story.yaml": "title: the real tale\n",
}

DIGEST = """# Research for Tale

## 010 The landing

- 010.1 Garibaldi landed at Marsala. "garibaldi landed at marsala" (Garibaldi.txt, Landing, wikipedia)
- 010.2 Two quotes. "The “Bourbon” army fell back" (Garibaldi.txt, Landing, wikipedia) "fell back to Palermo, and"\
 (Trevelyan (1909).txt, p. 4, scholarly)
- 010.2 Twice. "with the thousand" (Garibaldi.txt, Landing, wikipedia)
- 010.3 Ellipsis. "landed at … the Thousand ... June" (Garibaldi.txt, Landing, wikipedia)
- 010.4 Wrong order. "the Thousand … landed at" (Garibaldi.txt, Landing, wikipedia)
- 010.5 Missing file. "anything at all here" (Nowhere.txt, x, primary)
- 010.6 Long. "A long sentence about the 𝔣ancy siege of Gaeta that goes on and on well past sixty and more"\
 (Garibaldi.txt, Siege, wikipedia)
- no id here "garibaldi" (Garibaldi.txt, x, wikipedia)
- 010.7 no quote at all
- 010.8 Path from the root. "garrison' sailed away" (content/group/tale/.wikipedia/Garibaldi.txt, x, wikipedia)
Free text "not a line" (Garibaldi.txt, x, wikipedia)
"""

PLANS = {
    ".plan/010-landing/pages.yaml": "- id: landing\n  rests_on: [010.1, \"010.3\", 10.30]\n"
                                    "- id: march\n  rests_on: [010.9]\n- just text\n- id: none\n",
    ".plan/010-landing/text.yaml": "pages:\n  landing:\n    disputes:\n      - claim: 010.2\n      - claim: 011.1\n"
                                   "      - {}\n  march: {}\n",
    ".plan/020-palermo/pages.yaml": "- id: [unclosed\n",
    ".plan/020-palermo/text.yaml": "pages: 5\n",
    ".plan/030-gaeta/pages.yaml": "- id: gaeta\n  rests_on: [true, null, 16.10]\n",
    ".plan/030-gaeta/text.yaml": "pages: [ {disputes: [ {claim: 010.4} ]} ]\n",
    ".plan/notes/pages.yaml": "- id: x\n  rests_on: [99.9]\n",
    ".plan/040-file": "a file, no folder\n",
}

NAMES = """garibaldi:
  name: Garibaldi
  status: sourced
  sources:
    - { file: content/group/tale/.wikipedia/Garibaldi.txt, quote: "Garibaldi landed at Marsala" }
    - { file: content/group/tale/.references/Trevelyan (1909).txt, quote: "and Garibaldi followed it" }
marsala:
  name: Marsala
  status: sourced
  sources:
    - { file: content/group/tale/.wikipedia/Garibaldi.txt, quote: "landed at Marsala on 11 May" }
palermo:
  name: Palermu
  forms: [palermo]
  status: single
  sources:
    - { file: nowhere.txt, quote: "fell back to Palermo" }
    - { quote: "no file named here" }
    - { file: content/group/tale/.wikipedia/Garibaldi.txt, quote: "fell back to Rome" }
gaeta:
  name: Gaeta
  status: single
  sources:
    - { file: content/group/tale/.wikipedia/Garibaldi.txt, quote: "the 𝔣ancy siege" }
naples:
  status: unsourced
2024: { name: Two, status: odd, sources: [] }
"""


@pytest.fixture
def tale(tmp_path):
    """A folder with a made-up story, content/group/tale, its digest, plans and a names file."""
    write(tmp_path, STORY)
    write(tmp_path / "content/group/tale", {".plan/research.md": DIGEST, **PLANS,
                                            ".plan/research/010.md": DIGEST.split("## 010 The landing\n")[1]})
    write(tmp_path, {"i18n/names/it.yaml": NAMES, "i18n/names/empty.yaml": "", "i18n/names/null.yaml": "a:\nb: 1\n",
                     "i18n/names/bad.yaml": "a: [\n", "i18n/names/list.yaml": "- x\n- {sources: [], name: y}\n",
                     "i18n/names/text.yaml": "just text\n"})
    return tmp_path


CASES = {
    "no-arguments": [],
    "no-story": ["no-such-story"],
    "names-no-lang": ["--names"],
    "names-missing": ["--names", "fr"],
    "names": ["--names", "it"],
    "names-empty": ["--names", "empty"],
    "names-null-entry": ["--names", "null"],
    "names-bad-yaml": ["--names", "bad"],
    "names-list": ["--names", "list"],
    "names-text": ["--names", "text"],
    "group-is-no-story": ["group"],
    "digest": ["tale"],
    "digest-flag-first": ["--digest", "content/group/tale/.plan/research/010.md", "tale"],
    "digest-part": ["tale", "--digest", "content/group/tale/.plan/research/010.md"],
    "digest-part-missing": ["tale", "--digest", "nowhere.md"],
    "digest-flag-last": ["tale", "--digest"],
    "shared-skipped": ["shared"],
}


@pytest.mark.parametrize("case", CASES)
def test_made_up(tale, case):
    assert_same(case, tale, CASES[case])


def test_story_without_digest(tmp_path):
    write(tmp_path, {"content/tale/story.yaml": "title: Tale\n"})
    assert_same("story-without-digest", tmp_path, ["tale"])


def test_digest_clean(tmp_path):
    write(tmp_path, {**STORY, "content/group/tale/.plan/research.md":
                     '- 010.1 x "garibaldi landed" (Garibaldi.txt, x, wikipedia)\n'})
    assert_same("digest-clean", tmp_path, ["tale"])


def test_no_content(tmp_path):
    assert_same("no-content", tmp_path, ["tale"])


def test_real_story_without_digest():
    assert_same("real-expedition", REPO, ["expedition-of-the-thousand"])


def test_a_turkish_name_stands_in_a_quote_that_prints_scholarly_marks():
    from story.tools.quotes_check import plain, squash

    # the names of Turkish take no circumflex and no ayn mark; a source's sentence may print them
    assert plain("tr", "Şah İsmâil’in Ma‘noğulları ve Pîrî Reis") == "Şah İsmail’in Manoğulları ve Piri Reis"
    assert squash("Ebu Bekir b. Ceyan") in squash(plain("tr", "Ebû Bekir b. Cey‘ân’dan bilgi alınmıştı"))
    assert plain("fr", "château de la côte") == "château de la côte" and plain("tr", None) is None


def test_the_digest_keeps_the_bars_of_a_quote_so_its_file_holds_it(tmp_path):
    from story.markdown import claim_line

    # a link, a template, and a template with a slash of its own, as a researcher copies them from the file
    quotes = ["left [[Kodok|Fashoda]] with {{lang|de|Gepäck}} on", "on {{nowrap|1/2 November,}}\n at night",
              "left [[Kodok|Khartoum]] with"]
    lines = [claim_line({"id": f"010.{n}", "type": "event", "says": "x", "standing": "sourced",
                         "quotes": [{"quote": quote, "file": "March.wiki", "kind": "wikipedia"}]})
             for n, quote in enumerate(quotes, 1)]
    assert '"left [[Kodok|Fashoda]] with {{lang|de|Gepäck}} on" (March.wiki, wikipedia)' in lines[0]
    assert '"on {{nowrap|1/2 November,}} at night"' in lines[1]
    write(tmp_path, {"content/tale/story.yaml": "title: Tale\n", "content/tale/.wikipedia/March.wiki":
                     "A column left [[Kodok|Fashoda]] with {{lang|de|Gepäck}} on {{nowrap|1/2 November,}} at night.\n",
                     "content/tale/.plan/research.md": "\n".join(lines) + "\n"})
    code, out, _ = port(tmp_path, ["tale"])
    assert code == 1 and out.count("is not in") == 1 and "Khartoum" in out and "1 problems in 3 quotes" in out


def test_a_file_is_found_by_a_name_that_holds_a_comma(tmp_path):
    write(tmp_path, {"content/tale/story.yaml": "title: Tale\n",
                     "content/tale/.wikipedia/Douglas_Haig,_1st_Earl_Haig_(soldier).wiki": "Haig took command.\n",
                     "content/tale/.plan/research.md":
                     '- 010.1 x "Haig took command" (Douglas_Haig,_1st_Earl_Haig_(soldier).wiki, wikipedia)\n'
                     '- 010.2 x "Haig took command" (Douglas_Haig,_2nd_Earl.wiki, wikipedia)\n'})
    code, out, _ = port(tmp_path, ["tale"])
    assert code == 1 and "no file Douglas_Haig," in out and "1 problems in 2 quotes" in out
