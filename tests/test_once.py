"""story/once.py under threads: one computation for a key, none kept that failed, and no wait that never ends.

A thread that could hang is joined with a time limit, so a fault fails the test and does not stop the run."""

import threading

import pytest

from story.once import Once

LIMIT = 10


def together(count, work):
    barrier, out = threading.Barrier(count), [None] * count

    def run(i):
        barrier.wait(LIMIT)
        try:
            out[i] = ("value", work(i))
        except BaseException as error:
            out[i] = ("error", error)

    threads = [threading.Thread(target=run, args=(i,), daemon=True) for i in range(count)]
    for t in threads:
        t.start()
    for t in threads:
        t.join(LIMIT)
    assert not any(t.is_alive() for t in threads), "a thread still waits"
    return out


def test_sixteen_threads_that_ask_for_one_key_compute_it_once():
    once, ran, started = Once(), [], threading.Event()

    def compute():
        ran.append(1)
        started.wait(0.2)   # the others reach the key while this one computes
        return object()

    got = together(16, lambda i: once.get("key", compute))
    assert len(ran) == 1
    assert {kind for kind, _ in got} == {"value"} and len({id(value) for _, value in got}) == 1
    assert once.get("key", compute) is got[0][1] and len(ran) == 1


def test_two_keys_are_computed_at_the_same_time():
    """Each computation ends only when the other has started: a lock held through a computation fails this."""
    once, started = Once(), {"a": threading.Event(), "b": threading.Event()}

    def compute(key, other):
        started[key].set()
        assert started[other].wait(LIMIT), f"{other} did not start while {key} was computed"
        return key

    got = together(2, lambda i: once.get(*[("a", lambda: compute("a", "b")), ("b", lambda: compute("b", "a"))][i]))
    assert got == [("value", "a"), ("value", "b")]


@pytest.mark.parametrize("error", [ValueError("no"), KeyboardInterrupt()], ids=["Exception", "BaseException"])
def test_a_computation_that_raises_gives_the_error_to_all_who_waited_and_is_not_kept(error):
    once, ran, started = Once(), [], threading.Event()

    def compute():
        ran.append(1)
        started.wait(0.2)
        raise error

    got = together(16, lambda i: once.get("key", compute))
    assert len(ran) == 1
    assert got == [("error", error)] * 16
    assert once.kept == {}
    assert once.get("key", lambda: 5) == 5


def test_a_failure_after_its_key_was_dropped_and_taken_again_leaves_the_new_value_in():
    once, running, fail = Once(), threading.Event(), threading.Event()

    def compute():
        running.set()
        assert fail.wait(LIMIT)
        raise ValueError("late")

    raised = []

    def first():
        with pytest.raises(ValueError, match="late"):
            once.get("key", compute)
        raised.append(1)

    thread = threading.Thread(target=first, daemon=True)
    thread.start()
    assert running.wait(LIMIT)
    once.keep(lambda key: False)
    assert once.get("key", lambda: "new") == "new"
    fail.set()
    thread.join(LIMIT)
    assert raised == [1]
    assert once.get("key", lambda: "computed again") == "new"


def test_a_computation_that_asks_for_its_own_key_raises_and_does_not_wait():
    once = Once()
    got = together(1, lambda i: once.get("key", lambda: once.get("key", lambda: 1)))
    assert got[0][0] == "error" and isinstance(got[0][1], RuntimeError)
    assert once.kept == {}
    assert once.get("key", lambda: 2) == 2


def test_a_computation_may_ask_for_a_key_it_computed_before():
    once = Once()
    assert once.get("a", lambda: 1) == 1
    assert once.get("b", lambda: once.get("a", lambda: 0) + 1) == 2


def test_keep_drops_the_keys_that_fail_its_test():
    once = Once()
    for key in ("a", "b", "c"):
        once.get(key, lambda: key.upper())
    once.keep(lambda key: key != "b")
    ran = []
    assert [once.get(key, lambda: ran.append(key)) for key in ("a", "b", "c")] == ["A", None, "C"]
    assert ran == ["b"]
