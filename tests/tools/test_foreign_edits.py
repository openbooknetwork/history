"""The count of foreign edits (story.tools.foreign_edits): a scratch build with one recorded change, the
transcripts of its author, of the producer's own agent and of another reviewer, and snapshots saved at set times."""

import json
import os
from datetime import datetime, timezone
from pathlib import Path

import pytest
import yaml

from story import changes
from story.tools import foreign_edits, sessions

WORKFLOW = "build-a-story-0a1b2c3d"
EDITOR, REVIEWER = "edit-story-1ca49c0a", "review-texts-00a60bc4"
PRODUCER, OTHER = "write-texts-a7017546", "draw-maps-35b77b12"
PAGES = "content/a-story/pages/030-yoshinaka"
ONE, TWO, THREE = (f"{PAGES}/{page}/text/en.md" for page in ("010-kiyomori-dies", "020-kurikara", "030-the-capital"))
MARKERS = f"{PAGES}/020-kurikara/markers.yaml"


def at(clock):
    """A time of the build's day, in seconds since 1970."""
    return datetime.fromisoformat(f"2026-12-02T{clock}+00:00").timestamp()


def line(kind, content, clock):
    stamp = datetime.fromtimestamp(at(clock), timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    return json.dumps({"type": kind, "timestamp": stamp, "message": {"role": kind, "content": content}})


def call(number, clock, name, **given):
    return line("assistant", [{"type": "tool_use", "id": f"t{number}", "name": name, "input": given}], clock)


def dispatch(agent, keys, clock):
    return line("user", f"story: a-story\nwinslow session: build-20261202T122129-65e61deb\nagent name: {agent}\n\n"
                        f"Your task keys: {json.dumps(keys)}\n", clock)


def asked(number, clock):
    """The answer of `check_tasks`, as a transcript holds it: the context of the signal, its quotes escaped."""
    found = {"context": {"write": f".winslow/local/reviews/{WORKFLOW}/{EDITOR}/review-1", "tasks": [PRODUCER]}}
    return line("user", [{"type": "tool_result", "tool_use_id": f"t{number}",
                          "content": json.dumps(json.dumps(found))[1:-1]}], clock)


@pytest.fixture
def build(tmp_path, monkeypatch):
    """The reviews folder of a build and its transcripts. The editor changes the text from `a` to `c`: it edits
    at 12:10 and 12:12 and writes its round at 12:20."""
    local = tmp_path / ".winslow" / "local"
    monkeypatch.setattr(changes, "SNAPSHOTS", local / "snapshots")
    changes.SNAPSHOTS.mkdir(parents=True)
    # each version of the text as (its three files, the time a check first saw it)
    versions = {"a": ("111", "11:00:00"), "b": ("211", "12:10:20"), "d": ("311", "12:13:00"),
                "h": ("312", "12:14:00"),        # the third text changes, and no transcript edits it
                "c": ("422", "12:19:00"), "z": ("423", "12:30:00")}      # and again, after the round
    for name, (texts, seen) in versions.items():
        file = changes.SNAPSHOTS / f"{name}.json"
        file.write_text(json.dumps({"part": "{}", **{path: f"text {v}" for path, v in zip((ONE, TWO, THREE), texts)}}))
        os.utime(file, (at(seen), at(seen)))
    maps = changes.SNAPSHOTS / "m.json"            # another producer's work, seen inside the window
    maps.write_text(json.dumps({"part": "{}", MARKERS: "x"}))
    os.utime(maps, (at("12:13:30"), at("12:13:30")))
    reviews = local / "reviews" / WORKFLOW
    for reviewer, number, fields in ((EDITOR, 1, {"fingerprint": "a", "after": "c", "changes": ["story-fact"]}),
                                     (REVIEWER, 1, {"fingerprint": "a"}),
                                     (REVIEWER, 2, {"fingerprint": "c", "after": "z", "changes": ["section-fact"]})):
        path = reviews / reviewer / f"review-{number}" / f"{PRODUCER}.yaml"
        path.parent.mkdir(parents=True)
        path.write_text(yaml.safe_dump({"failures": [], "actioned": False, **fields}))
    transcripts = tmp_path / "transcripts"
    transcripts.mkdir()
    folder = f".winslow/local/reviews/{WORKFLOW}/{EDITOR}"
    (transcripts / "s-author.jsonl").write_text("\n".join([
        dispatch("editor", [EDITOR], "12:00:00"),
        call(1, "12:00:05", "mcp__winslow__check_tasks", session="s"), asked(1, "12:00:06"),
        call(2, "12:10:00", "Edit", file_path=f"/repo/{ONE}"),
        call(3, "12:11:00", "Bash", command=f"sed -i '' 's/a/b/' {MARKERS}"),          # no file of the text
        # an edit and the naming command in one call, with a file that is only read
        call(4, "12:12:00", "Bash", command=f"cd /repo/{PAGES}; sed -i '' 's/a/b/' 010-kiyomori-dies/text/en.md; "
                                            f"uv run python -m story.fingerprint a-story texts 030 --since a "
                                            f"--round {folder}/review-1; grep -n Kyoto 020-kurikara/text/en.md"),
        call(5, "12:20:00", "Bash", command=f"mv {folder}/.review-1.tmp {folder}/review-1"),
        call(6, "12:21:00", "Edit", file_path=f"/repo/{ONE}"),                         # after the round
    ]))
    (transcripts / "s-writer.jsonl").write_text("\n".join([
        dispatch("section-writer-030", [PRODUCER], "12:04:00"),
        call(1, "12:05:00", "Edit", file_path=f"/repo/{TWO}"),                         # before the window
        call(2, "12:15:00", "Edit", file_path=f"/repo/{TWO}"),                         # inside it
        call(3, "12:25:00", "Edit", file_path=f"/repo/{TWO}"),                         # after it
    ]))
    (transcripts / "s-checker.jsonl").write_text("\n".join([
        dispatch("fact-checker-030", ["check-texts-00a60bc3"], "12:15:30"),
        call(1, "12:16:00", "Bash", command=f"f={ONE}; perl -0pi -e 's/a/b/' $f"),
        call(2, "12:17:00", "Bash", command=f"cat {TWO}"),                             # a read
        call(3, "12:18:00", "Edit", file_path=f"/repo/{MARKERS}"),                     # another producer's file
    ]))
    return reviews, transcripts


def test_the_edits_of_other_sessions_inside_an_authors_window_are_listed_by_kind(build):
    reviews, transcripts = build
    found, without = foreign_edits.windows(reviews, transcripts)
    assert len(found) == 1 and without == [
        f"{PRODUCER} | {REVIEWER} round 2: no session that was asked for the round wrote it"]
    window = found[0]
    assert (window["producer"], window["reviewer"], window["round"]) == (PRODUCER, EDITOR, 1)
    assert (window["session"].id, window["start"], window["stop"]) == ("s-author", at("12:10:00"), at("12:20:00"))
    # the writer's edits of 12:05 and 12:25 are outside the window, and the checker's read is no edit
    assert [(when, other.id, foreign_edits.kind(other, PRODUCER), file) for when, other, file in window["foreign"]] \
        == [(at("12:15:00"), "s-writer", "producer", TWO), (at("12:16:00"), "s-checker", "task", ONE)]


def test_a_change_that_no_transcript_shows_is_a_hand_change(build):
    """The third text differs between the versions seen at 12:13 and 12:14. The version of 12:30 changes it again,
    after the round, and the versions of 12:10 and 12:19 differ in files that a transcript shows an edit of."""
    reviews, transcripts = build
    found, _ = foreign_edits.windows(reviews, transcripts)
    assert found[0]["hand"] == [(at("12:13:00"), at("12:14:00"), THREE)]


def test_the_longest_quiet_stretch_runs_between_the_authors_edits_or_to_its_round(build):
    reviews, transcripts = build
    found, _ = foreign_edits.windows(reviews, transcripts)
    assert found[0]["own"] == [at("12:10:00"), at("12:12:00")]        # the edit of the markers is none of the text
    assert foreign_edits.stretch(found[0]) == 8 * 60                  # from 12:12 to the round at 12:20
    (transcripts / "s-author.jsonl").write_text(
        (transcripts / "s-author.jsonl").read_text().replace("T12:12:00", "T12:19:00"))
    found, _ = foreign_edits.windows(reviews, transcripts)
    assert foreign_edits.stretch(found[0]) == 9 * 60                  # from 12:10 to the edit at 12:19


def test_the_printed_lines_and_the_totals_by_role(build, capsys):
    reviews, transcripts = build
    foreign_edits.main([str(reviews), "--transcripts", str(transcripts)])
    out = capsys.readouterr().out.splitlines()
    clock = foreign_edits.clock
    head = f"{PRODUCER} | {EDITOR} round 1 | editor s-author | {clock(at('12:10:00'))} to {clock(at('12:20:00'))}"
    assert out[0] == f"{WORKFLOW}: 2 recorded changes, 1 with a window"
    assert f"{head} | producer | section-writer s-writer | {clock(at('12:15:00'))} | {TWO}" in out
    assert f"{head} | task | fact-checker s-checke | {clock(at('12:16:00'))} | {ONE}" in out
    assert (f"{head} | hand | no transcript | between {clock(at('12:13:00'))} and {clock(at('12:14:00'))} | "
            f"{THREE}") in out
    assert f"{head} | 2 | 8.0" in out
    assert "editor | 1 | 1 | 1 | 1 | 8.0" in out
    assert {"fact-checker | task | 1", "no transcript | hand | 1", "section-writer | producer | 1"} <= set(out)
    assert out[-1] == f"{PRODUCER} | {REVIEWER} round 2: no session that was asked for the round wrote it"


def test_a_file_is_named_by_its_path_by_its_end_or_after_a_cd():
    known = {ONE, TWO, THREE, MARKERS}
    finders = {file: foreign_edits.finder(file, known) for file in known}
    assert foreign_edits.names(f"sed -i '' 's/a/b/' {ONE}", ONE, finders)
    assert foreign_edits.names("P=pages/030-yoshinaka; perl -pi -e 's/a/b/' $P/010-kiyomori-dies/text/en.md", ONE,
                               finders)
    assert not foreign_edits.names("cd somewhere; sed -i '' 's/a/b/' text/en.md", ONE, finders)       # three end so
    assert foreign_edits.names(f"cd /repo/{PAGES}/010-kiyomori-dies/text && sed -i '' 's/a/b/' en.md", ONE, finders)
    assert not foreign_edits.names(f"cd /repo/{PAGES}/020-kurikara/text && sed -i '' 's/a/b/' en.md", ONE, finders)
    assert foreign_edits.names("perl -pi -e 's/a/b/' content/a-story/pages/*/010-*/text/en.md", ONE, finders)
    # a script that builds its paths from the names of the pages names no file, and hints at the page's files
    script = f"cd /repo/{PAGES}; python3 - <<'E'\nfor page in ['020-kurikara']: open(page + '/text/en.md', 'w')\nE"
    assert not foreign_edits.names(script, TWO, finders) and foreign_edits.hints(script, TWO, finders)
    assert not foreign_edits.hints(script, ONE, finders)
    assert foreign_edits.hints("node content/a-story/.plans/pages030.mjs", MARKERS, finders)
    assert foreign_edits.changing(f"sed -i '' 's/a/b/' {ONE}; grep -c b {TWO}") == f"sed -i '' 's/a/b/' {ONE};"


def test_a_session_keeps_the_time_of_each_event(build):
    _, transcripts = build
    writer = next(s for s in sessions.read(transcripts, "a-story") if s.id == "s-writer")
    assert writer.times == [at("12:04:00"), at("12:05:00"), at("12:15:00"), at("12:25:00")]
    assert len(writer.times) == len(writer.events)


def test_it_reads_only_and_needs_one_folder(build, capsys):
    reviews, transcripts = build

    def kept(folder):
        return {path: (path.read_bytes(), path.stat().st_mtime) for path in sorted(Path(folder).rglob("*"))
                if path.is_file()}

    before = kept(reviews.parents[1]), kept(transcripts)
    foreign_edits.main([str(reviews), "--transcripts", str(transcripts)])
    assert (kept(reviews.parents[1]), kept(transcripts)) == before
    for arguments in ([], [str(reviews / "none")], [str(reviews), "--verbose"]):
        with pytest.raises(SystemExit):
            foreign_edits.main(arguments)
