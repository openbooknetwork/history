"""Tests of story/pack.py, the engine, with small limits so that no test needs a large file, and of the command
story/tools/pack.py in a temporary folder with a kind of its own. `test_end_to_end` packs 130 MB at the real
limits and takes them through a push and a clone: it runs where the environment sets PACK_E2E=1."""

import hashlib
import json
import os
import subprocess
import zipfile
from pathlib import Path

import pytest

from story import pack as engine
from story.tools import pack as tool

KIND, MATCH = "things", r"^keep/"
STORY = "a-story"


def put(base, rel, data=b"x", mode=None):
    p = Path(base) / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(data if isinstance(data, bytes) else data.encode())
    if mode is not None:
        p.chmod(mode)
    return p


def tree(base):
    base = Path(base)
    return {p.relative_to(base).as_posix(): p.read_bytes() for p in sorted(base.rglob("*")) if p.is_file()}


def manifest(folder):
    return json.loads((Path(folder) / "manifest.json").read_text())


def archives(folder):
    return sorted(p.name for p in Path(folder).glob("pack-*.zip"))


def run_pack(tmp_path, **more):
    said = []
    code = engine.pack(str(tmp_path / "src"), MATCH, str(tmp_path / "packs"), KIND, say=said.append, **more)
    return code, said


def run_unpack(tmp_path, target="out", **more):
    said = []
    code = engine.unpack(str(tmp_path / "packs"), str(tmp_path / target), MATCH, KIND, say=said.append, **more)
    return code, said


@pytest.fixture(autouse=True)
def keys(tmp_path_factory, monkeypatch):
    """No test reads the key of the machine it runs on: the key file is one of a folder of its own, outside the
    test's repo, and is not there until a test makes it."""
    folder = tmp_path_factory.mktemp("keys")
    monkeypatch.delenv(tool.KEY_ENV, raising=False)
    monkeypatch.setenv(tool.KEY_FILE_ENV, str(folder / "key"))
    return folder


KEY, OTHER_KEY = b"k" * 32, b"o" * 32


@pytest.fixture
def src(tmp_path):
    put(tmp_path, "src/keep/b.txt", "bee")
    put(tmp_path, "src/keep/a.txt", "ay")
    put(tmp_path, "src/keep/deep/c.txt", "sea")
    put(tmp_path, "src/other/d.txt", "no")
    return tmp_path / "src"


# discovery

def test_discovery_is_sorted_and_takes_what_the_pattern_finds(src):
    put(src, "keep/.DS_Store", "junk")
    os.symlink(src / "keep/a.txt", src / "keep/link.txt")
    assert engine.discover(str(src), MATCH) == (["keep/a.txt", "keep/b.txt", "keep/deep/c.txt"], 1)


def test_discovery_of_a_folder_that_is_not_there_finds_nothing(tmp_path):
    assert engine.discover(str(tmp_path / "none"), MATCH) == ([], 0)


def test_discovery_stops_on_paths_that_differ_in_case_alone(tmp_path):
    put(tmp_path, "src/keep/a.txt")
    put(tmp_path, "src/keep/A.txt")
    if len(list((tmp_path / "src/keep").iterdir())) < 2:
        pytest.skip("this file system folds case")
    with pytest.raises(engine.PackError, match="differ in case"):
        engine.discover(str(tmp_path / "src"), MATCH)


def test_discovery_stops_on_a_path_under_the_folder_of_pieces(tmp_path):
    put(tmp_path, "src/__pieces__/a.txt")
    with pytest.raises(engine.PackError, match="cannot be packed"):
        engine.discover(str(tmp_path / "src"), r"")


# chunking

def part(name, length):
    return ("p", name, 0, length)


def test_an_archive_is_closed_when_the_next_member_does_not_fit():
    cost = lambda name, length: length + 256 + 2 * len(name)
    limit = cost("a", 100) + cost("b", 100)
    assert [len(g) for g in engine.groups([part("a", 100), part("b", 100), part("c", 100)], limit)] == [2, 1]
    assert [len(g) for g in engine.groups([part("a", 100), part("b", 101), part("c", 99)], limit)] == [1, 2]


def test_a_member_larger_than_the_chunk_takes_an_archive_of_its_own():
    assert [len(g) for g in engine.groups([part("a", 10), part("b", 5000), part("c", 10)], 1000)] == [1, 1, 1]


def test_a_large_file_is_cut_into_pieces_and_joined_again(tmp_path):
    big = os.urandom(2500)
    put(tmp_path, "src/keep/big.bin", big)
    put(tmp_path, "src/keep/small.txt", "small")
    code, _ = run_pack(tmp_path, chunk=1000, hard=4000)
    assert code == 0
    parts = manifest(tmp_path / "packs")["files"]["keep/big.bin"]["parts"]
    key = hashlib.sha256(b"keep/big.bin").hexdigest()
    assert [p[1] for p in parts] == [f"__pieces__/{key}/000{n}" for n in (1, 2, 3)]
    assert len({p[0] for p in parts}) == 3
    assert run_unpack(tmp_path)[0] == 0
    assert tree(tmp_path / "out") == {"keep/big.bin": big, "keep/small.txt": b"small"}


def test_two_files_of_the_same_content_are_both_carried(tmp_path):
    data = os.urandom(2500)
    put(tmp_path, "src/keep/one.bin", data)
    put(tmp_path, "src/keep/two.bin", data)
    put(tmp_path, "src/keep/empty.txt", b"")
    assert run_pack(tmp_path, chunk=1000, hard=4000)[0] == 0
    assert run_unpack(tmp_path)[0] == 0
    assert tree(tmp_path / "out") == {"keep/one.bin": data, "keep/two.bin": data, "keep/empty.txt": b""}


def test_an_archive_over_the_hard_limit_fails_and_changes_nothing(tmp_path):
    put(tmp_path, "src/keep/a.bin", os.urandom(3000))
    with pytest.raises(engine.PackError, match="over the limit"):
        run_pack(tmp_path, chunk=5000, hard=1000)
    assert list((tmp_path / "packs").iterdir()) == []
    put(tmp_path, "src/keep/a.bin", os.urandom(300))
    run_pack(tmp_path, chunk=5000, hard=1000)
    before = tree(tmp_path / "packs")
    put(tmp_path, "src/keep/b.bin", os.urandom(3000))
    with pytest.raises(engine.PackError, match="over the limit"):
        run_pack(tmp_path, chunk=5000, hard=1000)
    assert tree(tmp_path / "packs") == before


@pytest.mark.parametrize("change", [b"x" * 4000, b"x" * 100, os.urandom(2500), None])
def test_a_file_that_changes_while_it_is_packed_stops_the_pack_and_changes_nothing(tmp_path, monkeypatch, change):
    put(tmp_path, "src/keep/a.bin", os.urandom(300))
    run_pack(tmp_path, chunk=1000, hard=4000)
    before = tree(tmp_path / "packs")
    target = put(tmp_path, "src/keep/b.bin", os.urandom(2500))
    planned = engine.members

    def members(*args):
        out = planned(*args)
        target.unlink() if change is None else target.write_bytes(change)
        return out

    monkeypatch.setattr(engine, "members", members)
    with pytest.raises(engine.PackError, match="while it was packed"):
        run_pack(tmp_path, chunk=1000, hard=4000)
    assert tree(tmp_path / "packs") == before


def test_random_bytes_at_the_chunk_stay_under_the_hard_limit(tmp_path):
    for n in range(40):
        put(tmp_path, f"src/keep/a-rather-long-name-of-a-file-{n:03d}.bin", os.urandom(25_000))
    assert run_pack(tmp_path, chunk=900_000, hard=1_000_000)[0] == 0
    sizes = [a["size"] for a in manifest(tmp_path / "packs")["archives"].values()]
    assert len(sizes) == 2 and max(sizes) < 1_000_000


# a second pack

def test_a_pack_writes_each_file_once_and_names_its_archive_by_content(src, tmp_path):
    code, said = run_pack(tmp_path)
    m = manifest(tmp_path / "packs")
    assert code == 0 and sorted(m["files"]) == ["keep/a.txt", "keep/b.txt", "keep/deep/c.txt"]
    (name,) = m["archives"]
    data = (tmp_path / "packs" / name).read_bytes()
    assert name == f"pack-{hashlib.sha256(data).hexdigest()[:16]}.zip"
    assert m["archives"][name] == {"sha256": hashlib.sha256(data).hexdigest(), "size": len(data)}
    assert m["files"]["keep/a.txt"] == {"sha256": hashlib.sha256(b"ay").hexdigest(), "size": 2, "exec": False,
                                        "parts": [[name, "keep/a.txt"]], "was": []}
    assert "3 files packed" in said[-1]


def test_the_same_files_give_the_same_archive_on_another_day(src, tmp_path):
    run_pack(tmp_path)
    first = archives(tmp_path / "packs")
    for p in (tmp_path / "packs").iterdir():
        p.unlink()
    os.utime(src / "keep/a.txt", (1, 1))
    run_pack(tmp_path)
    assert archives(tmp_path / "packs") == first


def test_a_second_pack_adds_what_is_new_or_changed_alone(src, tmp_path):
    run_pack(tmp_path)
    first = archives(tmp_path / "packs")
    assert run_pack(tmp_path)[1] == ["nothing new among 3 files since the last pack"]
    put(src, "keep/a.txt", "ay again")
    put(src, "keep/e.txt", "new")
    code, said = run_pack(tmp_path)
    m = manifest(tmp_path / "packs")
    (second,) = set(archives(tmp_path / "packs")) - set(first)
    assert code == 0 and "2 files packed" in said[-1]
    assert m["files"]["keep/a.txt"]["parts"] == [[second, "keep/a.txt"]]
    assert m["files"]["keep/a.txt"]["was"] == [hashlib.sha256(b"ay").hexdigest()]
    assert m["files"]["keep/b.txt"]["parts"] == [[first[0], "keep/b.txt"]]
    with zipfile.ZipFile(tmp_path / "packs" / second) as z:
        assert sorted(z.namelist()) == ["keep/a.txt", "keep/e.txt"]


def test_an_archive_that_no_file_needs_any_more_is_deleted(src, tmp_path):
    run_pack(tmp_path)
    first = archives(tmp_path / "packs")
    for name in ("a", "b", "deep/c"):
        put(src, f"keep/{name}.txt", "all new")
    run_pack(tmp_path)
    assert len(archives(tmp_path / "packs")) == 1 and archives(tmp_path / "packs") != first


def test_a_pack_stops_where_an_archive_it_keeps_is_gone_or_broken(src, tmp_path):
    run_pack(tmp_path)
    (name,) = archives(tmp_path / "packs")
    data = (tmp_path / "packs" / name).read_bytes()
    (tmp_path / "packs" / name).write_bytes(data[:-1])
    with pytest.raises(engine.PackError, match="broken or half fetched"):
        run_pack(tmp_path)
    put(src, "keep/a.txt", "ay again")
    (tmp_path / "packs" / name).unlink()
    with pytest.raises(engine.PackError, match="is missing"):
        run_pack(tmp_path)
    assert archives(tmp_path / "packs") == []
    put(src, "keep/b.txt", "bee again")
    put(src, "keep/deep/c.txt", "sea again")
    assert run_pack(tmp_path)[0] == 0 and run_unpack(tmp_path)[0] == 0


def test_what_a_stopped_pack_left_is_cleaned_by_a_pack_with_nothing_to_do(src, tmp_path):
    run_pack(tmp_path)
    kept = archives(tmp_path / "packs")
    put(tmp_path, "packs/pack-0123456789abcdef.zip", "an orphan")
    put(tmp_path, "packs/.manifest-123.tmp", "{}")
    put(tmp_path, "packs/.pack-123-0.tmp", "half")
    put(tmp_path, "packs/README.md", "not ours")
    assert run_pack(tmp_path)[1] == ["nothing new among 3 files since the last pack"]
    assert sorted(p.name for p in (tmp_path / "packs").iterdir()) == sorted([*kept, "README.md", "manifest.json"])


def test_prune_on_a_machine_without_the_files_empties_the_pack(src, tmp_path):
    run_pack(tmp_path)
    for p in list((src / "keep").rglob("*.txt")):
        p.unlink()
    code, said = run_pack(tmp_path, prune=True)
    assert code == 0 and "3 taken out" in said[-1]
    assert manifest(tmp_path / "packs")["files"] == {} and archives(tmp_path / "packs") == []


def test_a_pack_on_a_machine_without_the_files_changes_nothing(src, tmp_path):
    run_pack(tmp_path)
    before = tree(tmp_path / "packs")
    for p in list((src / "keep").rglob("*.txt")):
        p.unlink()
    code, said = run_pack(tmp_path)
    assert code == 0 and "3 packed files are not on this machine and stay packed" in said[-1]
    assert tree(tmp_path / "packs") == before


def test_a_gone_file_stays_packed_beside_a_new_one_until_it_is_pruned(src, tmp_path):
    run_pack(tmp_path)
    (src / "keep/b.txt").unlink()
    put(src, "keep/e.txt", "new")
    run_pack(tmp_path)
    assert "keep/b.txt" in manifest(tmp_path / "packs")["files"]
    code, said = run_pack(tmp_path, prune=True)
    assert code == 0 and "1 taken out" in said[-1]
    assert sorted(manifest(tmp_path / "packs")["files"]) == ["keep/a.txt", "keep/deep/c.txt", "keep/e.txt"]


def test_fresh_packs_everything_anew_and_keeps_what_each_file_was(src, tmp_path):
    run_pack(tmp_path)
    put(src, "keep/a.txt", "ay again")
    run_pack(tmp_path)
    assert len(archives(tmp_path / "packs")) == 2
    run_pack(tmp_path, fresh=True)
    m = manifest(tmp_path / "packs")
    assert len(archives(tmp_path / "packs")) == 1 == len(m["archives"])
    assert m["files"]["keep/a.txt"]["was"] == [hashlib.sha256(b"ay").hexdigest()]


def test_fresh_refuses_to_lose_the_files_that_are_not_on_this_machine(src, tmp_path):
    run_pack(tmp_path)
    (src / "keep/b.txt").unlink()
    with pytest.raises(engine.PackError, match="--fresh would lose them"):
        run_pack(tmp_path, fresh=True)
    assert run_pack(tmp_path, fresh=True, prune=True)[0] == 0
    assert "keep/b.txt" not in manifest(tmp_path / "packs")["files"]


def test_a_manifest_with_merge_marks_stops_a_pack_and_deletes_nothing(src, tmp_path):
    run_pack(tmp_path)
    kept = archives(tmp_path / "packs")
    (tmp_path / "packs/manifest.json").write_text("<<<<<<< HEAD\n{}\n=======\n{}\n>>>>>>> other\n")
    with pytest.raises(engine.PackError, match="cannot be read as JSON"):
        run_pack(tmp_path)
    with pytest.raises(engine.PackError, match="cannot be read as JSON"):
        run_unpack(tmp_path)
    assert archives(tmp_path / "packs") == kept


# unpack

def test_unpack_writes_the_bytes_and_the_execute_bit(src, tmp_path):
    put(src, "keep/run.sh", "#!/bin/sh\n", mode=0o755)
    run_pack(tmp_path)
    code, said = run_unpack(tmp_path)
    assert code == 0 and said[-1].startswith("4 files written")
    assert tree(tmp_path / "out") == {p: d for p, d in tree(src).items() if p.startswith("keep/")}
    assert os.access(tmp_path / "out/keep/run.sh", os.X_OK)
    assert not os.access(tmp_path / "out/keep/a.txt", os.X_OK)


def test_unpack_leaves_the_same_overwrites_an_older_copy_and_stops_on_a_local_change(src, tmp_path):
    run_pack(tmp_path)
    run_unpack(tmp_path)
    put(src, "keep/a.txt", "ay again")
    put(src, "keep/b.txt", "bee again")
    run_pack(tmp_path)
    put(tmp_path, "out/keep/b.txt", "mine")
    (tmp_path / "out/keep/deep/c.txt").unlink()
    code, said = run_unpack(tmp_path)
    assert code == 1 and said[0].endswith("out/keep/b.txt") and "nothing was written" in said[-1]
    assert (tmp_path / "out/keep/a.txt").read_bytes() == b"ay"
    assert not (tmp_path / "out/keep/deep/c.txt").exists()

    code, said = run_unpack(tmp_path, conflicts="keep")
    assert code == 0 and "1 changed here and kept" in said[-1]
    assert (tmp_path / "out/keep/a.txt").read_bytes() == b"ay again"
    assert (tmp_path / "out/keep/b.txt").read_bytes() == b"mine"
    assert (tmp_path / "out/keep/deep/c.txt").read_bytes() == b"sea"

    assert run_unpack(tmp_path, conflicts="force")[0] == 0
    assert (tmp_path / "out/keep/b.txt").read_bytes() == b"bee again"


def test_unpack_never_deletes(src, tmp_path):
    run_pack(tmp_path)
    put(tmp_path, "out/keep/mine.txt", "mine")
    run_unpack(tmp_path)
    assert (tmp_path / "out/keep/mine.txt").read_bytes() == b"mine"


def test_unpack_stops_on_a_broken_or_a_missing_archive(src, tmp_path):
    run_pack(tmp_path)
    (name,) = archives(tmp_path / "packs")
    data = (tmp_path / "packs" / name).read_bytes()
    (tmp_path / "packs" / name).write_bytes(data[:-10] + b"0123456789")
    with pytest.raises(engine.PackError, match="broken or half fetched"):
        run_unpack(tmp_path)
    (tmp_path / "packs" / name).unlink()
    with pytest.raises(engine.PackError, match="is missing"):
        run_unpack(tmp_path)
    assert not (tmp_path / "out").exists()


def edit(folder, change):
    m = manifest(folder)
    change(m)
    (Path(folder) / "manifest.json").write_text(json.dumps(m))


@pytest.mark.parametrize("path", ["../escape.txt", "/abs.txt", "keep/../../escape.txt", "keep\\a.txt", "keep//a.txt",
                                  "other/d.txt", "__pieces__/a"])
def test_unpack_refuses_a_manifest_with_a_path_that_is_not_of_its_kind(src, tmp_path, path):
    run_pack(tmp_path)
    edit(tmp_path / "packs", lambda m: m["files"].update({path: m["files"]["keep/a.txt"]}))
    with pytest.raises(engine.PackError, match="not one of this kind"):
        run_unpack(tmp_path)
    assert not (tmp_path / "out").exists() and not (tmp_path / "escape.txt").exists()


@pytest.mark.parametrize("change, why", [
    (lambda m: m.update(version=2), "version"),
    (lambda m: m.update(version=True), "version"),
    (lambda m: m["files"]["keep/a.txt"].update(parts=[[["x"], "keep/a.txt"]]), "names no archive"),
    (lambda m: m["files"].update({"keep/\ud800.txt": m["files"]["keep/a.txt"]}), "not one of this kind"),
    (lambda m: m.update(kind="other"), "it is of 'other'"),
    (lambda m: m.update(story="x"), "story 'x'"),
    (lambda m: m["archives"].update({"../../x.zip": {"sha256": "0" * 64, "size": 1}}), "an archive is named"),
    (lambda m: m["files"]["keep/a.txt"].update(parts=[["pack-0000000000000000.zip", "keep/a.txt"]]),
     "names no archive"),
    (lambda m: m["files"]["keep/a.txt"]["parts"][0].__setitem__(1, "keep/b.txt"), "other names"),
    (lambda m: m["files"]["keep/a.txt"].update(size=-1), "no sha256 or no size"),
    (lambda m: m["files"]["keep/a.txt"].update(exec="yes"), "whether it is a program"),
    (lambda m: m.update(files=[]), "no archives or no files"),
])
def test_unpack_refuses_a_manifest_this_tool_did_not_write(src, tmp_path, change, why):
    run_pack(tmp_path)
    edit(tmp_path / "packs", change)
    with pytest.raises(engine.PackError, match=why):
        run_unpack(tmp_path)
    with pytest.raises(engine.PackError, match=why):
        run_pack(tmp_path)


def test_unpack_reads_no_more_of_a_member_than_the_manifest_says(tmp_path):
    put(tmp_path, "src/keep/zeros.bin", b"\0" * 5_000_000)
    run_pack(tmp_path)
    edit(tmp_path / "packs", lambda m: m["files"]["keep/zeros.bin"].update(size=1000))
    with pytest.raises(engine.PackError, match="larger in"):
        run_unpack(tmp_path)
    assert tree(tmp_path / "out") == {}


def test_a_manifest_nested_too_deep_is_a_checked_stop(src, tmp_path):
    run_pack(tmp_path)
    (tmp_path / "packs/manifest.json").write_text("[" * 100_000 + "]" * 100_000)
    with pytest.raises(engine.PackError, match="cannot be read as JSON"):
        run_unpack(tmp_path)


def rezip(folder, change):
    """Writes the one archive of a pack again, with its members changed, and names it in the manifest."""
    (name,) = archives(folder)
    with zipfile.ZipFile(Path(folder) / name) as z:
        held = {n: z.read(n) for n in z.namelist()}
    new = Path(folder) / "new.zip"
    with zipfile.ZipFile(new, "w") as z:
        for member, data in change(held):
            z.writestr(member, data)
    data = new.read_bytes()
    new.unlink()
    (Path(folder) / name).write_bytes(data)
    edit(folder, lambda m: m["archives"][name].update(sha256=hashlib.sha256(data).hexdigest(), size=len(data)))


@pytest.mark.parametrize("change, why", [
    (lambda held: [(n, d) for n, d in held.items() if n != "keep/a.txt"], "does not hold what the manifest names"),
    (lambda held: [(n, b"other" if n == "keep/a.txt" else d) for n, d in held.items()], "larger in"),
    (lambda held: [(n, b"zz" if n == "keep/a.txt" else d) for n, d in held.items()], "as it was packed"),
    (lambda held: [*held.items(), ("../escape.txt", b"out"), ("/abs.txt", b"out")], None),
])
def test_unpack_trusts_the_manifest_and_not_the_archive(src, tmp_path, change, why):
    run_pack(tmp_path)
    rezip(tmp_path / "packs", change)
    if why is None:
        assert run_unpack(tmp_path)[0] == 0
    else:
        with pytest.raises(engine.PackError, match=why):
            run_unpack(tmp_path)
    assert not (tmp_path / "escape.txt").exists() and not (tmp_path / "out/keep/a.txt.tmp").exists()
    assert all(not p.name.endswith(".tmp") for p in (tmp_path / "out").rglob("*"))


def test_unpack_refuses_a_link_inside_the_target_that_folds_two_paths_into_one(tmp_path):
    put(tmp_path, "src/keep/d/a.txt", "of d")
    put(tmp_path, "src/keep/e/a.txt", "of e")
    run_pack(tmp_path)
    (tmp_path / "out/keep/e").mkdir(parents=True)
    os.symlink(tmp_path / "out/keep/e", tmp_path / "out/keep/d")
    with pytest.raises(engine.PackError, match="through a link"):
        run_unpack(tmp_path)
    assert tree(tmp_path / "out/keep/e") == {}


def test_unpack_refuses_to_write_through_a_link(src, tmp_path):
    run_pack(tmp_path)
    (tmp_path / "elsewhere").mkdir()
    (tmp_path / "out").mkdir()
    os.symlink(tmp_path / "elsewhere", tmp_path / "out/keep")
    with pytest.raises(engine.PackError, match="through a link"):
        run_unpack(tmp_path)
    assert tree(tmp_path / "elsewhere") == {}


def test_status_names_what_differs_and_changes_nothing(src, tmp_path):
    run_pack(tmp_path)
    before = tree(tmp_path / "packs")
    put(src, "keep/a.txt", "ay again")
    put(src, "keep/e.txt", "new")
    (src / "keep/b.txt").unlink()
    said = []
    assert engine.status(str(src), MATCH, str(tmp_path / "packs"), KIND, say=said.append) == 0
    assert said[:4] == ["new: keep/e.txt", "changed: keep/a.txt", "not on this machine: keep/b.txt",
                        "1 new, 1 changed, 1 the same, 1 packed and not on this machine, 0 skipped"]
    assert tree(tmp_path / "packs") == before


# the command

@pytest.fixture
def repo(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    put(tmp_path, f"content/{STORY}/story.yaml", "title: A\n")
    put(tmp_path, "content/a.story/story.yaml", "title: Dot\n")
    monkeypatch.setitem(tool.KINDS, "rounds", tool.Kind(root="ignored/rounds", story=True,
                                                        match=r"^(plan|build)-{story}-[0-9a-f]{8}/"))
    monkeypatch.setitem(tool.KINDS, "plain", tool.Kind(root="ignored/plain", match=r""))
    put(tmp_path, f"ignored/rounds/build-{STORY}-0123abcd/review-1/a.yaml", "a")
    put(tmp_path, f"ignored/rounds/plan-{STORY}-0123abcd/b.yaml", "b")
    put(tmp_path, f"ignored/rounds/build-{STORY}-more-0123abcd/c.yaml", "c")
    put(tmp_path, "ignored/rounds/build-aXstory-0123abcd/d.yaml", "d")
    put(tmp_path, "ignored/rounds/build-a.story-0123abcd/f.yaml", "f")
    put(tmp_path, "ignored/plain/e.txt", "e")
    monkeypatch.setattr(tool, "branch", lambda: "work")
    return tmp_path


def test_the_command_packs_a_kind_of_one_story_and_unpacks_it_elsewhere(repo, capsys):
    assert tool.main(["pack", "rounds", "--story", STORY]) == 0
    folder = repo / "packs/rounds" / STORY
    m = manifest(folder)
    assert sorted(m["files"]) == [f"build-{STORY}-0123abcd/review-1/a.yaml", f"plan-{STORY}-0123abcd/b.yaml"]
    assert (m["kind"], m["story"]) == ("rounds", STORY)
    assert not (repo / ".cache/pack-rounds-a-story.lock").exists()
    assert tool.main(["unpack", "rounds", "--story", STORY, "--to", "there"]) == 0
    assert sorted(tree(repo / "there")) == sorted(m["files"])
    assert tool.main(["status", "rounds", "--story", STORY]) == 0
    assert "2 files in 1 archives" in capsys.readouterr().out


def test_only_narrows_a_pack_to_the_paths_it_holds_and_keeps_what_was_packed_before(src, tmp_path):
    assert run_pack(tmp_path, only={"keep/a.txt"})[0] == 0
    assert list(manifest(tmp_path / "packs")["files"]) == ["keep/a.txt"]
    code, said = run_pack(tmp_path, only={"keep/b.txt", "other/d.txt"})
    assert code == 0 and "1 that are not on this machine or not named any more stay packed" in said[-1]
    assert sorted(manifest(tmp_path / "packs")["files"]) == ["keep/a.txt", "keep/b.txt"]


def test_the_snapshots_of_a_story_are_those_its_rounds_name_and_all_is_both_kinds(repo, monkeypatch, capsys):
    one, two, other, absent = "1" * 64, "2" * 64, "3" * 64, "4" * 64
    put(repo, f".winslow/local/reviews/build-{STORY}-0123abcd/review-1/a.yaml",
        f'fingerprint: "{one}"\nafter: "{two}"\nold: "{absent}"\nnot: "{one}5"\n')
    put(repo, f".winslow/local/reviews/build-other-0123abcd/review-1/a.yaml", f'fingerprint: "{other}"\n')
    for name in (one, two, other):
        put(repo, f".winslow/local/snapshots/{name}.json", name)
    put(repo, ".winslow/local/snapshots/notes.txt", "no snapshot")
    assert tool.named_snapshots(STORY) == {f"{one}.json", f"{two}.json", f"{absent}.json"}
    monkeypatch.delitem(tool.KINDS, "rounds")
    assert tool.main(["pack", "all", "--story", STORY]) == 0
    assert sorted(manifest(repo / "packs/snapshots" / STORY)["files"]) == [f"{one}.json", f"{two}.json"]
    assert list(manifest(repo / "packs/reviews" / STORY)["files"]) == [f"build-{STORY}-0123abcd/review-1/a.yaml"]
    import shutil
    shutil.rmtree(repo / ".winslow")
    assert tool.main(["unpack", "all", "--story", STORY]) == 0
    assert sorted(p.name for p in (repo / ".winslow/local/snapshots").iterdir()) == [f"{one}.json", f"{two}.json"]
    assert tool.main(["pack", "all"]) == 2 and tool.main(["unpack", "all", "--story", STORY, "--to", "x"]) == 2
    # this machine unpacked this pack last: a round changed here is its own later work, and is kept
    put(repo, f".winslow/local/reviews/build-{STORY}-0123abcd/review-1/a.yaml", "mine")
    (repo / f".winslow/local/snapshots/{one}.json").unlink()
    assert tool.main(["unpack", "all", "--story", STORY]) == 0
    assert (repo / f".winslow/local/reviews/build-{STORY}-0123abcd/review-1/a.yaml").read_text() == "mine"
    assert (repo / f".winslow/local/snapshots/{one}.json").exists()
    # a pack from elsewhere: a conflict in the second kind stops the first from being written too
    for mark in (repo / ".cache").glob("pack-*.seen"):
        mark.unlink()
    (repo / f".winslow/local/reviews/build-{STORY}-0123abcd/review-1/a.yaml").unlink()
    put(repo, f".winslow/local/snapshots/{two}.json", "another content")
    capsys.readouterr()
    assert tool.main(["unpack", "all", "--story", STORY]) == 1
    assert "changed on this machine" in capsys.readouterr().out
    assert not (repo / f".winslow/local/reviews/build-{STORY}-0123abcd/review-1/a.yaml").exists()
    assert tool.main(["unpack", "all", "--story", STORY, "--keep"]) == 0
    assert (repo / f".winslow/local/reviews/build-{STORY}-0123abcd/review-1/a.yaml").exists()
    assert (repo / f".winslow/local/snapshots/{two}.json").read_text() == "another content"
    assert tool.main(["status", "all", "--story", STORY]) == 0


def test_a_machine_keeps_its_own_later_work_in_an_unpack_of_the_pack_it_made(repo, capsys):
    assert tool.main(["pack", "plain"]) == 0
    put(repo, "ignored/plain/e.txt", "later work")
    assert tool.main(["unpack", "plain"]) == 0
    assert (repo / "ignored/plain/e.txt").read_text() == "later work"
    assert tool.main(["unpack", "plain", "--force"]) == 0
    assert (repo / "ignored/plain/e.txt").read_text() == "e"
    # a pack that came from elsewhere is none this machine remembers
    put(repo, "ignored/plain/e.txt", "later work")
    manifest_file = repo / "packs/plain/manifest.json"
    manifest_file.write_text(manifest_file.read_text() + "\n")
    assert tool.main(["unpack", "plain"]) == 1
    assert "changed on this machine" in capsys.readouterr().out


def test_a_dot_in_a_story_name_matches_a_dot_alone(repo):
    assert tool.main(["pack", "rounds", "--story", "a.story"]) == 0
    assert list(manifest(repo / "packs/rounds/a.story")["files"]) == ["build-a.story-0123abcd/f.yaml"]


def test_unpack_without_a_folder_writes_into_the_root_of_the_kind(repo):
    assert tool.main(["pack", "plain"]) == 0
    (repo / "ignored/plain/e.txt").unlink()
    assert tool.main(["unpack", "plain"]) == 0
    assert (repo / "ignored/plain/e.txt").read_text() == "e"


@pytest.mark.parametrize("argv, code", [
    ([], 2), (["pack"], 2), (["pack", "nothing"], 2), (["pack", "rounds"], 2), (["pack", "plain", "--story", STORY], 2),
    (["pack", "rounds", "--story", "no-such-story"], 2), (["pack", "plain", "--root", "x"], 2),
    (["unpack", "plain", "--force", "--keep"], 2), (["unpack", "plain", "--prune"], 2), (["unpack", "plain"], 1),
    (["status", "plain", "extra"], 2), (["drop", "--story", STORY], 2), (["drop", "plain"], 2),
])
def test_the_status_codes_of_wrong_arguments_and_of_a_pack_that_is_not_there(repo, argv, code):
    assert tool.main(argv) == code
    assert not (repo / "packs").exists()


def test_pack_refuses_on_main(repo, monkeypatch, capsys):
    monkeypatch.setattr(tool, "branch", lambda: "main")
    assert tool.main(["pack", "plain"]) == 1
    assert "never here" in capsys.readouterr().err and not (repo / "packs").exists()
    monkeypatch.setattr(tool, "branch", lambda: "work")
    assert tool.main(["pack", "plain"]) == 0
    monkeypatch.setattr(tool, "branch", lambda: "main")
    (repo / "ignored/plain/e.txt").unlink()
    assert tool.main(["unpack", "plain"]) == 0 and (repo / "ignored/plain/e.txt").exists()


def test_a_held_lock_stops_a_pack_and_an_unpack_and_a_dead_one_does_not(repo, capsys):
    lock = repo / ".cache/pack-plain.lock"
    lock.mkdir(parents=True)
    (lock / "pid").write_text(str(os.getppid()))
    assert tool.main(["pack", "plain"]) == 1
    assert "another pack of this kind runs" in capsys.readouterr().err
    assert tool.main(["unpack", "plain"]) == 1
    assert "another pack of this kind runs" in capsys.readouterr().err
    assert lock.exists()
    dead = subprocess.Popen(["true"])
    dead.wait()
    (lock / "pid").write_text(str(dead.pid))
    assert tool.main(["pack", "plain"]) == 0
    assert not lock.exists()


def test_a_lock_that_is_being_taken_holds_and_an_old_one_without_an_id_does_not(repo):
    lock = repo / ".cache/pack-plain.lock"
    lock.mkdir(parents=True)
    assert tool.main(["pack", "plain"]) == 1
    os.utime(lock, (1, 1))
    assert tool.main(["pack", "plain"]) == 0


def git(cwd, *args):
    return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True, text=True).stdout


def init(cwd):
    git(cwd, "init", "-q", "-b", "work")
    git(cwd, "config", "user.name", "Pack Test")
    git(cwd, "config", "user.email", "pack-test@example.invalid")
    git(cwd, "config", "commit.gpgsign", "false")
    put(cwd, ".gitignore", "ignored/\n.cache/\n")


RECORD = f"content/{STORY}/.plan/run/a-story-reader-20261231T152631Z.json"


def test_drop_refuses_on_any_branch_but_main(repo, capsys):
    init(repo)
    assert tool.main(["pack", "plain"]) == 0
    git(repo, "add", "-A")
    git(repo, "commit", "-q", "-m", "packed")
    assert tool.main(["drop"]) == 1 and tool.main(["drop", "--force"]) == 1
    assert "drop runs on main alone" in capsys.readouterr().err
    assert (repo / "packs/plain/manifest.json").exists()


def test_drop_clears_the_packs_and_the_run_records_of_a_squash(repo, monkeypatch, capsys):
    init(repo)
    git(repo, "add", "-A")
    git(repo, "commit", "-q", "-m", "start")
    git(repo, "branch", "main")
    assert tool.main(["pack", "plain"]) == 0
    notes, other = f"content/{STORY}/.plan/run/notes.md", f"content/{STORY}/.plan/run/b2454564-72e1.json"
    gone = [RECORD, f"content/{STORY}/.plan/run/agents/costs.jsonl", "transcripts-pack/pack-001.tar.gz",
            "images-pack/manifest.json"]
    for path in [*gone, notes, other]:
        put(repo, path)
    git(repo, "add", "-A")
    git(repo, "commit", "-q", "-m", "packed")
    git(repo, "checkout", "-q", "main")
    git(repo, "merge", "-q", "--squash", "work")
    monkeypatch.setattr(tool, "branch", lambda: "main")
    assert tool.main(["drop"]) == 0
    assert "2 records" in capsys.readouterr().out
    git(repo, "commit", "-q", "-m", "merged")
    tracked = git(repo, "ls-files").split()
    assert notes in tracked and other in tracked
    assert not [p for p in tracked if p in gone or p.startswith("packs/")]
    assert not any((repo / p).exists() for p in [*gone, "packs", "transcripts-pack"])
    assert git(repo, "status", "--porcelain") == "" and tool.main(["drop"]) == 0


def test_drop_keeps_everything_where_a_file_is_on_no_branch(repo, monkeypatch, capsys):
    init(repo)
    git(repo, "checkout", "-q", "-b", "main")
    monkeypatch.setattr(tool, "branch", lambda: "main")
    put(repo, RECORD, "committed")
    put(repo, "packs/plain/manifest.json", "{}")
    git(repo, "add", "-A")
    git(repo, "commit", "-q", "-m", "packed")
    put(repo, "packs/plain/n\u00f6te.txt", "not committed")
    assert tool.main(["drop"]) == 1
    assert "n\u00f6te.txt" in capsys.readouterr().err and (repo / RECORD).exists()
    git(repo, "add", "-A")   # staged, and still on no branch
    assert tool.main(["drop"]) == 1 and (repo / "packs/plain/n\u00f6te.txt").exists()
    assert tool.main(["drop", "--force"]) == 0
    assert not (repo / "packs").exists() and not (repo / RECORD).exists()


def test_drop_keeps_a_pack_where_git_cannot_say_what_is_committed(repo, monkeypatch, capsys):
    assert tool.main(["pack", "plain"]) == 0
    monkeypatch.setattr(tool, "branch", lambda: "main")
    assert tool.main(["drop"]) == 1
    assert "git cannot say" in capsys.readouterr().err and (repo / "packs/plain/manifest.json").exists()
    assert tool.main(["drop", "--force"]) == 0 and not (repo / "packs").exists()


def test_the_guard_fails_while_git_tracks_a_pack(repo, monkeypatch):
    init(repo)
    script = Path(__file__).resolve().parents[2] / "scripts" / "no-packs.sh"
    assert tool.main(["pack", "plain"]) == 0
    assert subprocess.run(["sh", str(script)], cwd=repo).returncode == 0
    assert subprocess.run(["sh", str(script)], cwd="/", capture_output=True).returncode == 1
    git(repo, "add", "-A")
    git(repo, "commit", "-q", "-m", "packed")
    r = subprocess.run(["sh", str(script)], cwd=repo, capture_output=True, text=True)
    assert r.returncode == 1 and "  packs/" in r.stdout
    git(repo, "checkout", "-q", "-b", "main")
    monkeypatch.setattr(tool, "branch", lambda: "main")
    assert tool.main(["drop"]) == 0
    git(repo, "add", "-A")
    assert subprocess.run(["sh", str(script)], cwd=repo).returncode == 0


@pytest.mark.skipif(os.environ.get("PACK_E2E") != "1", reason="130 MB through a push and a clone: set PACK_E2E=1")
def test_end_to_end(repo, tmp_path_factory, monkeypatch):
    """Pack at the real limits, commit, push to a bare repo, clone, unpack in the clone, compare byte by byte."""
    for n in range(14):
        put(repo, f"ignored/plain/blob-{n:02d}.bin", os.urandom(5 * 1024 * 1024))
    put(repo, "ignored/plain/large.bin", os.urandom(60 * 1024 * 1024))
    put(repo, "ignored/plain/text/notes.md", "plain text\n" * 100_000)
    put(repo, "ignored/plain/run.sh", "#!/bin/sh\n", mode=0o755)
    init(repo)
    assert tool.main(["pack", "plain"]) == 0
    m = manifest(repo / "packs/plain")
    sizes = [(repo / "packs/plain" / name).stat().st_size for name in m["archives"]]
    assert len(sizes) >= 3 and max(sizes) <= 50 * 1024 * 1024
    assert len(m["files"]["large.bin"]["parts"]) == 2

    bare = tmp_path_factory.mktemp("bare")
    git(bare, "init", "-q", "--bare")
    git(repo, "add", "-A")
    git(repo, "commit", "-q", "-m", "packed")
    git(repo, "remote", "add", "origin", str(bare))
    git(repo, "push", "-q", "origin", "work")
    clone = tmp_path_factory.mktemp("clone") / "repo"
    git(clone.parent, "clone", "-q", "-b", "work", str(bare), "repo")
    assert not (clone / "ignored").exists()

    monkeypatch.chdir(clone)
    assert tool.main(["unpack", "plain"]) == 0
    assert tree(clone / "ignored/plain") == tree(repo / "ignored/plain")
    assert os.access(clone / "ignored/plain/run.sh", os.X_OK)
    assert tool.main(["unpack", "plain"]) == 0

    # the other machine changes a file and sends it back
    put(clone, "ignored/plain/text/notes.md", "changed there\n")
    assert tool.main(["pack", "plain"]) == 0
    git(clone, "add", "-A")
    git(clone, "commit", "-q", "-m", "packed there")
    git(clone, "push", "-q", "origin", "work")
    monkeypatch.chdir(repo)
    git(repo, "pull", "-q", "origin", "work")
    assert tool.main(["unpack", "plain"]) == 0
    assert (repo / "ignored/plain/text/notes.md").read_text() == "changed there\n"
    assert tree(clone / "ignored/plain") == tree(repo / "ignored/plain")


def test_the_wikipedia_files_and_the_agents_records_of_a_story_travel_with_all(repo, capsys):
    put(repo, f"content/{STORY}/.wikipedia/en/Alamo.md", "w")
    put(repo, f"content/{STORY}/.references/book.pdf", "may not be published")
    put(repo, f"content/{STORY}/pages/010/text/en.md", "tracked by git")
    put(repo, f"content/{STORY}-more/story.yaml", "title: More\n")
    put(repo, f"content/{STORY}-more/.wikipedia/en/Other.md", "o")
    put(repo, "content/group/grouped/story.yaml", "title: In a group folder\n")
    put(repo, "content/group/grouped/.wikipedia/en/Group.md", "g")
    put(repo, f".winslow/local/agents/{STORY}-editor-20261207T191519Z.json", "{}")
    put(repo, f".winslow/local/agents/{STORY}-fact-checker-010-20261207T191519Zb.json", "{}")
    put(repo, f".winslow/local/agents/{STORY}-more-editor-20261207T191519Z.json", "{}")
    put(repo, ".winslow/local/agents/costs.jsonl", "{}")
    assert tool.main(["pack", "all", "--story", STORY]) == 0
    assert list(manifest(repo / "packs/wikipedia" / STORY)["files"]) == [".wikipedia/en/Alamo.md"]
    assert sorted(manifest(repo / "packs/agents" / STORY)["files"]) == [
        f"{STORY}-editor-20261207T191519Z.json", f"{STORY}-fact-checker-010-20261207T191519Zb.json"]
    assert tool.main(["pack", "wikipedia", "--story", "grouped"]) == 0
    assert list(manifest(repo / "packs/wikipedia/grouped")["files"]) == [".wikipedia/en/Group.md"]
    import shutil
    shutil.rmtree(repo / "content" / STORY / ".wikipedia")
    shutil.rmtree(repo / "content/group/grouped/.wikipedia")
    shutil.rmtree(repo / ".winslow")
    for mark in (repo / ".cache").glob("pack-*.seen"):
        mark.unlink()
    assert tool.main(["unpack", "all", "--story", STORY]) == 0
    assert tool.main(["unpack", "wikipedia", "--story", "grouped"]) == 0
    assert (repo / f"content/{STORY}/.wikipedia/en/Alamo.md").read_text() == "w"
    assert (repo / "content/group/grouped/.wikipedia/en/Group.md").read_text() == "g"
    assert (repo / f".winslow/local/agents/{STORY}-editor-20261207T191519Z.json").exists()
    # a kind with no folder is passed over; a folder with no manifest, a story with no pack and no such story
    # are refused
    shutil.rmtree(repo / "packs/agents")
    assert tool.main(["unpack", "all", "--story", STORY]) == 0
    assert "agents: no pack of it here" in capsys.readouterr().out
    (repo / "packs/wikipedia" / STORY / "manifest.json").unlink()
    assert tool.main(["unpack", "all", "--story", STORY]) == 1
    shutil.rmtree(repo / "packs")
    assert tool.main(["unpack", "all", "--story", STORY]) == 1
    assert tool.main(["unpack", "all", "--story", "nosuch"]) == 2


def test_the_image_originals_of_a_story_travel_its_own_and_the_shared_ones_it_names(repo):
    put(repo, f"content/{STORY}/shared/images/own-1a2b3c/image.jpg", "own")
    put(repo, f"content/{STORY}/shared/images/own-1a2b3c/image.yaml", "file: image.jpg\n")
    put(repo, f"content/{STORY}/.plan/images/010.yaml", "- placeholder: church\n  image: church-ef4c5f\n")
    put(repo, "content/shared/images/church-ef4c5f/image.png", "shared and named")
    put(repo, "content/shared/images/church-ef4c5f/image.yaml", "file: image.png\n")
    put(repo, "content/shared/images/other-000000/image.jpg", "shared, of another story")
    put(repo, "content/group/grouped/story.yaml", "title: In a group folder\n")
    put(repo, "content/group/grouped/shared/images/far-999999/image.jpg", "of another story")
    put(repo, f"content/{STORY}/pages/010/images/note.txt", "no original")
    put(repo, "content/shared/images/text-abcdef/image.jpg", "shared, and named in a text alone")
    put(repo, f"content/{STORY}/pages/010/text/en.md", "![A church](text-abcdef)\n")
    put(repo, "content/shared/images/wiki-fedcba/image.jpg", "shared, and named in a source alone")
    put(repo, f"content/{STORY}/.wikipedia/en/A.md", "wiki-fedcba\n")
    import re
    pattern = re.compile(tool.ORIGINAL.replace("{story}", re.escape(STORY)))
    assert not pattern.search("other/shared/images/x/image.jpg")
    assert not pattern.search(f"{STORY}/shared/images/x/image.YAML")
    assert pattern.search(f"group/{STORY}/shared/images/x/image.jpg") and pattern.search("shared/images/x/image.png")
    assert tool.story_images(STORY) == {f"{STORY}/shared/images/own-1a2b3c/image.jpg",
                                        "shared/images/church-ef4c5f/image.png",
                                        "shared/images/text-abcdef/image.jpg"}
    assert tool.main(["pack", "images", "--story", STORY]) == 0
    assert sorted(manifest(repo / "packs/images" / STORY)["files"]) == [
        f"{STORY}/shared/images/own-1a2b3c/image.jpg", "shared/images/church-ef4c5f/image.png",
        "shared/images/text-abcdef/image.jpg"]
    (repo / "content/shared/images/church-ef4c5f/image.png").unlink()
    for mark in (repo / ".cache").glob("pack-*.seen"):
        mark.unlink()
    assert tool.main(["unpack", "images", "--story", STORY]) == 0
    assert (repo / "content/shared/images/church-ef4c5f/image.png").read_text() == "shared and named"
    assert (repo / f"content/{STORY}/shared/images/own-1a2b3c/image.yaml").read_text() == "file: image.jpg\n"


def test_a_sealed_pack_holds_no_byte_of_its_files_and_unpacks_with_its_key_alone(src, tmp_path):
    put(tmp_path, "src/keep/a.txt", "a text that may not be published " * 40)
    assert run_pack(tmp_path, key=KEY)[0] == 0
    folder = tmp_path / "packs"
    m = manifest(folder)
    assert m["sealed"] is True and sorted(m["files"]) == ["keep/a.txt", "keep/b.txt", "keep/deep/c.txt"]
    names = sorted(p.name for p in folder.glob("pack-*"))
    assert names == sorted(m["archives"]) and all(n.endswith(".sealed") for n in names)
    for name in names:
        data = (folder / name).read_bytes()
        assert data.startswith(engine.SEAL) and b"PK" not in data[:len(engine.SEAL) + 16]
        assert b"may not be published" not in data and b"keep/a.txt" not in data
        assert not zipfile.is_zipfile(folder / name)
    assert run_unpack(tmp_path, key=KEY)[0] == 0
    assert tree(tmp_path / "out") == {k: v for k, v in tree(tmp_path / "src").items() if k.startswith("keep/")}
    # another key opens nothing, and writes nothing; neither does a call without a key
    with pytest.raises(engine.PackError, match="another key"):
        run_unpack(tmp_path, target="wrong", key=OTHER_KEY)
    with pytest.raises(engine.PackError, match="another key"):
        run_unpack(tmp_path, target="wrong", key=OTHER_KEY, dry=True)
    with pytest.raises(engine.PackError, match="sealed pack"):
        run_unpack(tmp_path, target="wrong")
    assert not (tmp_path / "wrong").exists() or tree(tmp_path / "wrong") == {}


def test_a_sealed_pack_adds_what_changed_and_a_changed_archive_is_refused(src, tmp_path):
    assert run_pack(tmp_path, key=KEY)[0] == 0
    first = sorted(manifest(tmp_path / "packs")["archives"])
    code, said = run_pack(tmp_path, key=KEY)
    assert code == 0 and "nothing new" in said[-1]
    put(tmp_path, "src/keep/new.txt", "new")
    assert run_pack(tmp_path, key=KEY)[0] == 0
    m = manifest(tmp_path / "packs")
    assert set(first) < set(m["archives"]) and len(m["archives"]) == 2
    assert run_unpack(tmp_path, key=KEY)[0] == 0
    assert (tmp_path / "out/keep/new.txt").read_text() == "new"
    # a plain pack never joins a sealed one, nor a sealed one a plain
    with pytest.raises(engine.PackError, match="sealed pack"):
        run_pack(tmp_path)
    # a byte changed in an archive whose manifest was made to fit is caught by the encryption itself
    name = first[0]
    data = bytearray((tmp_path / "packs" / name).read_bytes())
    data[-1] ^= 1
    (tmp_path / "packs" / name).write_bytes(bytes(data))
    m["archives"][name]["sha256"] = hashlib.sha256(bytes(data)).hexdigest()
    (tmp_path / "packs/manifest.json").write_text(json.dumps(m))
    with pytest.raises(engine.PackError, match="does not open"):
        run_unpack(tmp_path, target="again", key=KEY)


def test_a_plain_kind_refuses_a_sealed_manifest_and_a_sealed_kind_a_plain_one(src, tmp_path):
    assert run_pack(tmp_path)[0] == 0
    with pytest.raises(engine.PackError, match="plain pack"):
        run_unpack(tmp_path, key=KEY)
    with pytest.raises(engine.PackError, match="plain pack"):
        run_pack(tmp_path, key=KEY)
    m = manifest(tmp_path / "packs")
    m["sealed"] = True
    (tmp_path / "packs/manifest.json").write_text(json.dumps(m))
    with pytest.raises(engine.PackError, match="an archive is named"):
        run_unpack(tmp_path, key=KEY)


def test_the_references_of_a_story_travel_sealed_where_the_machine_has_a_key(repo, keys, capsys, monkeypatch):
    put(repo, f"content/{STORY}/.references/book.txt", "may not be published")
    put(repo, f"content/{STORY}/.wikipedia/en/Alamo.md", "w")
    # without a key: `all` carries the rest and says so, and the kind alone is refused
    assert tool.main(["pack", "all", "--story", STORY]) == 0
    assert "references: passed over, not packed" in capsys.readouterr().out
    assert not (repo / "packs/references").exists() and (repo / "packs/wikipedia" / STORY).is_dir()
    assert tool.main(["pack", "references", "--story", STORY]) == 1
    assert "has no key" in capsys.readouterr().err
    # `key` makes one, once, readable by its owner alone, and never prints it
    assert tool.main(["key"]) == 0
    text = (keys / "key").read_text().strip()
    said = capsys.readouterr().out
    assert len(text) >= tool.KEY_MIN and text not in said and str(keys / "key") in said
    assert (keys / "key").stat().st_mode & 0o777 == 0o600
    assert tool.main(["key"]) == 0 and (keys / "key").read_text().strip() == text
    assert tool.main(["key", "more"]) == 2
    # with it the references are packed, sealed
    assert tool.main(["pack", "all", "--story", STORY]) == 0
    folder = repo / "packs/references" / STORY
    m = manifest(folder)
    assert m["sealed"] is True and list(m["files"]) == [".references/book.txt"]
    for name in m["archives"]:
        assert b"may not be published" not in (folder / name).read_bytes()
    assert tool.main(["status", "references", "--story", STORY]) == 0
    capsys.readouterr()
    import shutil
    shutil.rmtree(repo / "content" / STORY / ".references")
    for mark in (repo / ".cache").glob("pack-*.seen"):
        mark.unlink()
    # a machine with another key writes nothing of any kind; one with no key takes the rest
    (keys / "key").write_text("another key of this length or more, 1234567890\n")
    shutil.rmtree(repo / "content" / STORY / ".wikipedia")
    assert tool.main(["unpack", "all", "--story", STORY]) == 1
    assert "another key" in capsys.readouterr().err
    assert not (repo / f"content/{STORY}/.wikipedia").exists()
    (keys / "key").unlink()
    assert tool.main(["unpack", "all", "--story", STORY]) == 0
    assert "references: passed over, not unpacked" in capsys.readouterr().out
    assert (repo / f"content/{STORY}/.wikipedia/en/Alamo.md").exists()
    assert not (repo / f"content/{STORY}/.references").exists()
    # the key of the environment opens it
    monkeypatch.setenv(tool.KEY_ENV, text)
    assert tool.main(["unpack", "all", "--story", STORY]) == 0
    assert (repo / f"content/{STORY}/.references/book.txt").read_text() == "may not be published"


def test_a_key_that_is_short_or_inside_the_repo_is_refused(repo, capsys, monkeypatch):
    put(repo, f"content/{STORY}/.references/book.txt", "b")
    monkeypatch.setenv(tool.KEY_ENV, "short")
    assert tool.main(["pack", "references", "--story", STORY]) == 1
    assert "32 or more" in capsys.readouterr().err
    assert tool.main(["pack", "all", "--story", STORY]) == 1
    capsys.readouterr()
    monkeypatch.delenv(tool.KEY_ENV)
    monkeypatch.setenv(tool.KEY_FILE_ENV, str(repo / "secret/key"))
    assert tool.main(["key"]) == 1
    assert "inside the repo" in capsys.readouterr().err
    assert not (repo / "secret").exists()
    assert tool.main(["pack", "references", "--story", STORY]) == 1
    assert not (repo / "packs").exists()
