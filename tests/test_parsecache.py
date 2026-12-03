"""story.parsecache: each YAML text parsed once a process for each loader, and every reader that goes through it
answering as it does with the memo off (HISTORY_PARSE_CACHE=0). Run from the root:

    UV_NO_SYNC=1 uv run --with pytest python -m pytest tests/test_parsecache.py
"""

import math
import sys
import threading
import traceback

import pytest
import yaml

from story import changes, disk, pagelists, parsecache, yamlread
from story.brief import Brief
from story.parsecache import clear, parsed, stats


@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    monkeypatch.delenv("HISTORY_PARSE_CACHE", raising=False)
    clear()
    yield
    clear()


def same(a, b):
    """Deep equality where nan equals nan, and types and key order count."""
    if type(a) is not type(b):
        return False
    if isinstance(a, float):
        return (math.isnan(a) and math.isnan(b)) or (a == b and math.copysign(1, a) == math.copysign(1, b))
    if isinstance(a, dict):
        return list(a) == list(b) and all(same(a[k], b[k]) for k in a)
    if isinstance(a, list):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    return a == b


def counting(parse):
    calls = []

    def wrapped(text):
        calls.append(text)
        return parse(text)
    return wrapped, calls


# --- the memo ---------------------------------------------------------------------------------------------------

def test_a_hit_is_an_equal_copy():
    parse, calls = counting(yaml.safe_load)
    text = "a: [1, 2.5, .nan]\nb: {c: text}\n"
    first = parsed("safe", text, parse)
    second = parsed("safe", text, parse)
    assert len(calls) == 1
    assert same(first, second) and first is not second
    second["b"]["c"] = "changed"
    second["a"].append(3)
    third = parsed("safe", text, parse)
    assert same(third, first) and third["b"]["c"] == "text"


def test_changing_the_first_value_leaves_the_memo_alone():
    first = parsed("safe", "a: {b: 1}\n", yaml.safe_load)
    first["a"]["b"] = 2
    assert parsed("safe", "a: {b: 1}\n", yaml.safe_load) == {"a": {"b": 1}}


def test_check_mode_catches_a_caller_that_changed_shared_data(monkeypatch):
    shared = parsed("safe", "a: [1]\n", yaml.safe_load, copy=False)
    assert parsed("safe", "a: [1]\n", yaml.safe_load, copy=False) is shared
    monkeypatch.setenv("HISTORY_PARSE_CACHE", "check")
    assert parsed("safe", "a: [1]\n", yaml.safe_load, copy=False) is shared
    shared["a"].append(2)
    with pytest.raises(AssertionError):
        parsed("safe", "a: [1]\n", yaml.safe_load, copy=False)


def test_mixed_copy_modes_on_one_key():
    shared = parsed("base", "a: b\n", disk.parse_base, copy=False)
    copied = parsed("base", "a: b\n", disk.parse_base)
    assert copied == shared and copied is not shared


def test_without_copy_the_same_object_comes_back():
    first = parsed("safe", "a: 1\n", yaml.safe_load, copy=False)
    assert parsed("safe", "a: 1\n", yaml.safe_load, copy=False) is first


def test_anchors_stay_shared_after_the_copy():
    text = "base: &b {x: 1}\none: *b\ntwo: *b\n"
    parsed("safe", text, yaml.safe_load)
    value = parsed("safe", text, yaml.safe_load)
    assert value["one"] is value["two"] is value["base"]


def test_a_changed_text_and_another_loader_parse_again():
    parse, calls = counting(yaml.safe_load)
    parsed("safe", "a: 1\n", parse)
    parsed("safe", "a: 2\n", parse)
    parsed("other", "a: 1\n", parse)
    assert len(calls) == 3


def test_two_loaders_keep_their_own_results():
    text = "z: 0x1f\n1: -0\nb: +5\nd: 1184-09-25\n"
    plain, safe = yamlread.load(text), parsed("safe", text, yaml.safe_load)
    assert same(yamlread.load(text), plain) and same(parsed("safe", text, yaml.safe_load), safe)
    assert list(plain) == ["z", "1", "b", "d"] and list(safe) == ["z", 1, "b", "d"]
    assert plain["d"] == "1184-09-25" and safe["d"] != "1184-09-25"


def raise_and_catch(fn):
    try:
        fn()
    except Exception as error:  # noqa: BLE001
        return error
    raise AssertionError("no error")


def test_a_memoised_error_is_raised_again_as_a_fresh_copy():
    text = "a: [1, 2\nb: 3\n"
    first = raise_and_catch(lambda: parsed("safe", text, yaml.safe_load))
    second = raise_and_catch(lambda: parsed("safe", text, yaml.safe_load))
    assert stats()["hits"] == 1 and stats()["errors"] == 1
    assert type(second) is type(first) and str(second) == str(first) and second is not first
    assert (second.problem_mark.line, second.problem_mark.column) == (first.problem_mark.line,
                                                                     first.problem_mark.column)
    frames = traceback.extract_tb(second.__traceback__)
    assert not any("scanner" in frame.filename or "parser.py" in frame.filename for frame in frames)
    assert second.__cause__ is None and second.__context__ is None


def test_the_reader_chains_a_memoised_error_as_it_does_a_fresh_one():
    def reader(chain):
        try:
            return parsed("safe", "a: [1, 2\n", yaml.safe_load)
        except yaml.YAMLError as e:
            if chain:
                raise ValueError("no YAML") from e
            raise ValueError("no YAML") from None

    for _ in range(2):
        error = raise_and_catch(lambda: reader(True))
        assert isinstance(error.__cause__, yaml.YAMLError) and "expected ','" in str(error.__cause__)
        error = raise_and_catch(lambda: reader(False))
        assert error.__cause__ is None and error.__suppress_context__
    for _ in range(2):
        error = raise_and_catch(lambda: yamlread.load("a: 1\na: 2\n"))
        assert isinstance(error, yamlread.YamlError) and error.reason == "duplicated mapping key 'a'"
        assert error.mark == (2, 1)


def test_a_recursion_error_is_not_memoised():
    calls = []

    def parse(text):
        calls.append(text)
        raise RecursionError("deep")
    for _ in range(2):
        with pytest.raises(RecursionError):
            parsed("safe", "a: 1\n", parse)
    assert len(calls) == 2 and stats()["entries"] == 0


def test_the_lru_evicts_the_oldest_past_each_bound(monkeypatch):
    monkeypatch.setattr(parsecache, "MAX_ENTRIES", 3)
    for n in range(4):
        parsed("safe", f"a: {n}\n", yaml.safe_load)
    assert stats()["entries"] == 3
    parse, calls = counting(yaml.safe_load)
    parsed("safe", "a: 0\n", parse)
    parsed("safe", "a: 3\n", parse)
    assert len(calls) == 1
    clear()
    monkeypatch.setattr(parsecache, "MAX_ENTRIES", 4096)
    monkeypatch.setattr(parsecache, "MAX_BYTES", 20)
    for n in range(3):
        parsed("safe", f"key: {n:04}\n", yaml.safe_load)  # 10 bytes each
    assert stats()["entries"] == 2 and stats()["bytes"] == 20
    parse, calls = counting(yaml.safe_load)
    parsed("safe", "key: 0000\n", parse)
    assert len(calls) == 1


def test_the_switch_is_read_on_each_call(monkeypatch):
    parse, calls = counting(yaml.safe_load)
    monkeypatch.setenv("HISTORY_PARSE_CACHE", "0")
    parsed("safe", "a: 1\n", parse)
    parsed("safe", "a: 1\n", parse)
    assert len(calls) == 2 and stats()["entries"] == 0
    monkeypatch.delenv("HISTORY_PARSE_CACHE")
    parsed("safe", "a: 1\n", parse)
    parsed("safe", "a: 1\n", parse)
    assert len(calls) == 3


def test_two_threads_on_one_key_and_the_counts():
    text = "a: [" + ", ".join(str(n) for n in range(2000)) + "]\n"
    results, barrier = [], threading.Barrier(2)

    def parse(t):
        barrier.wait(timeout=10)  # both threads are inside a miss at once
        return yaml.safe_load(t)

    def run():
        results.append(parsed("safe", text, parse))
    threads = [threading.Thread(target=run) for _ in range(2)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    assert len(results) == 2 and all(r == {"a": list(range(2000))} for r in results)
    parsed("safe", text, yaml.safe_load)
    counts = stats()
    assert counts == {**counts, "hits": 1, "misses": 2, "entries": 1}


# --- each reader, with the memo on and off ----------------------------------------------------------------------

GOOD = "number: 010\nid: the-start\nwhen: -0335-03\nflag: yes\nn: 0x1f\nlist: [1, 2.50, .nan, ~]\nsections:\n" \
       "  - {number: '010', id: one}\n  - {number: '020', id: two}\n"
BROKEN = "a: [1, 2\nb: {c: 3\n"
TWICE = "a: 1\na: 2\n"
CASES = {"good": GOOD, "broken": BROKEN, "twice": TWICE, "empty": "", "missing": None}


def outcome(fn):
    """What a call gives: its value, or its error's type, text and marks."""
    try:
        return ("value", fn())
    except Exception as error:  # noqa: BLE001
        mark = getattr(error, "problem_mark", None)
        return ("error", type(error), str(error), getattr(error, "reason", None), getattr(error, "mark", None),
                (mark.line, mark.column) if mark else None)


def same_outcome(a, b):
    return a[0] == b[0] and (same(a[1], b[1]) if a[0] == "value" else a == b)


def brief_story(tmp_path, text):
    story = tmp_path / "story"
    (story / ".plan" / "brief").mkdir(parents=True, exist_ok=True)
    data = story / ".plan" / "brief.yaml"
    data.unlink(missing_ok=True)
    for f in (story / ".plan" / "brief").glob("*"):
        f.unlink()
    if text is not None:
        data.write_text(text)
        (story / ".plan" / "brief" / "010.yaml").write_text(text)
    return story


READERS = {
    "disk.load": lambda f: disk.load(f),
    "disk.read_text_yaml": lambda f: disk.read_text_yaml(f),
    "disk.read_json_yaml": lambda f: disk.read_json_yaml(f),
    "disk.read_json_yaml without copy": lambda f: disk.read_json_yaml(f, copy=False),
    "pagelists.read": lambda f: pagelists.read(f),
    "changes._parse": lambda f: changes._parse("x.yaml", f.read_text() if f.is_file() else ""),
    "yamlread.load": lambda f: yamlread.load(yamlread.read(f)),
    "yamlread.load_file": lambda f: yamlread.load_file(f),
}


@pytest.mark.parametrize("case", CASES)
@pytest.mark.parametrize("reader", READERS)
def test_each_reader_answers_as_with_the_memo_off(tmp_path, monkeypatch, reader, case):
    file = tmp_path / "file.yaml"
    if CASES[case] is not None:
        file.write_text(CASES[case])
    read = READERS[reader]
    monkeypatch.setenv("HISTORY_PARSE_CACHE", "0")
    off = outcome(lambda: read(file))
    monkeypatch.delenv("HISTORY_PARSE_CACHE")
    miss, hit = outcome(lambda: read(file)), outcome(lambda: read(file))
    assert same_outcome(miss, off) and same_outcome(hit, off)


@pytest.mark.parametrize("case", CASES)
def test_the_brief_answers_as_with_the_memo_off(tmp_path, monkeypatch, case):
    story = brief_story(tmp_path, CASES[case])

    def read():
        brief = Brief(story)
        return outcome(lambda: brief.entries), outcome(lambda: brief.cut)
    monkeypatch.setenv("HISTORY_PARSE_CACHE", "0")
    off = read()
    monkeypatch.delenv("HISTORY_PARSE_CACHE")
    for on in (read(), read()):
        assert all(same_outcome(a, b) for a, b in zip(on, off))


if __name__ == "__main__":
    sys.exit(pytest.main([__file__]))
