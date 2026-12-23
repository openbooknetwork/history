"""A value by its key, computed once for all the threads that ask for it at the same time.

The checks of a server's tasks run in threads and ask for the same reading at the same moment. Each would compute
it alone, 16 times for one answer; here the first computes and the others wait for what it finds. A thread waits
only for a value it would else compute itself: the lock is held for a lookup, never for a computation, so two keys
are computed side by side and nothing limits how many.

A key must be the content the value is read from, never a path or a time: then a kept value cannot be stale."""

import threading
from concurrent.futures import Future


class Once:
    def __init__(self):
        self.lock, self.kept = threading.Lock(), {}

    def get(self, key, compute):
        me = threading.get_ident()
        with self.lock:
            held = self.kept.get(key)
            if held is None:
                held = self.kept[key] = Future(), me
                mine = True
            else:
                mine = False
        future, owner = held
        if mine:
            try:
                future.set_result(compute())
            except BaseException as error:
                # A failed value is not kept: the next call computes again, as it would alone. The key goes
                # before the waiting threads wake, and only while it holds this future: a `keep` may have
                # dropped it since, and the future another thread then put in is not this one's to take out.
                with self.lock:
                    if self.kept.get(key) is held:
                        del self.kept[key]
                future.set_exception(error)
        elif owner == me and not future.done():
            # the thread would wait for its own answer, for ever
            raise RuntimeError(f"the computation of {key!r} asks for its own value")
        return future.result()

    def keep(self, test):
        with self.lock:
            self.kept = {key: held for key, held in self.kept.items() if test(key)}
