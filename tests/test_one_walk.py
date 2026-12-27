"""The walk of the repository that the tests keep (conftest.OneWalk) gives Winslow what a real walk gives.

OneWalk copies two rules of Winslow's own walk: which folders it leaves out, and that it reads `.py` files alone.
A Winslow that changes either would load other modules in the tests than in a real run, and no test would say so.
"""

import os

import pytest
import winslow.util

from conftest import ROOT


@pytest.mark.parametrize("select", [{}, {"only": {"cache.py"}, "under": {"cache"}}, {"recursive": False}],
                         ids=["every-module", "the-caches", "the-top-folder"])
def test_the_kept_walk_gives_winslow_the_modules_a_real_walk_gives(monkeypatch, select):
    kept = list(winslow.util.iter_dir_module_names(str(ROOT), **select))
    with monkeypatch.context() as real:
        real.setattr(winslow.util, "os", os)
        walked = list(winslow.util.iter_dir_module_names(str(ROOT), **select))
    assert kept == walked
