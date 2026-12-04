"""The four counts of a build (story.tools.asked, refused, after_edit and direction): a scratch folder of rounds
and scratch transcripts, and that each reads only."""

import json
from pathlib import Path

import pytest
import yaml

from story import changes
from story.tools import after_edit, asked, direction, refused, sessions

TEXT = "In 1181 Kiyomori dies in Kyoto."
WORKFLOW = "build-a-story-0a1b2c3d"
EDITOR, CHECKER, REVIEWER = "edit-story-1ca49c0a", "check-texts-00a60bc3", "review-texts-00a60bc4"
PRODUCER = "write-texts-a7017546"
FILE = "content/a-story/pages/030-yoshinaka/010-kiyomori-dies/text/en.md"


def write(folder, reviewer, number, producer=PRODUCER, **fields):
    path = folder / reviewer / f"review-{number}" / f"{producer}.yaml"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(yaml.safe_dump({"failures": [], "actioned": False, **fields}))


@pytest.fixture
def local(tmp_path, monkeypatch):
    """A checkout's `.winslow/local`: the rounds of one build, its snapshots, its agents folder, and beside it
    the transcripts of two sessions of the editor."""
    local = tmp_path / ".winslow" / "local"
    monkeypatch.setattr(changes, "SNAPSHOTS", local / "snapshots")
    changes.SNAPSHOTS.mkdir(parents=True)
    texts = {"a": TEXT, "b": TEXT.replace("1181", "1180"), "c": TEXT.replace("1181", "1180").replace("dies", "died")}
    for name, text in texts.items():
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"text/en.md": text}))
    reviews = local / "reviews" / WORKFLOW
    write(reviews, CHECKER, 1, fingerprint="a")
    write(reviews, REVIEWER, 1, fingerprint="a")
    write(reviews, EDITOR, 1, fingerprint="a", changes=["story-fact"], after="b",
          fixed=[{"page": "kiyomori-dies", "did": "1181; claim 030.4 gives 1180."}])
    write(reviews, EDITOR, 1, producer="build-battle-f5189511", fingerprint="k")
    write(reviews, CHECKER, 2, fingerprint="b")                       # backward: it found nothing
    write(reviews, REVIEWER, 2, fingerprint="b", changes=["section-wording"], after="c",
          fixed=[{"page": "kiyomori-dies", "did": "Died reads better."}])     # backward, and a fix
    write(reviews, EDITOR, 2, fingerprint="c", failures=["The page tells the death twice."])   # forward
    (local / "agents").mkdir()
    (local / "agents" / "costs.jsonl").write_text(json.dumps({"session_id": "s-one", "usd": 1.5}) + "\n")
    (local / "agents" / "a-story-editor-2.json").write_text(json.dumps({"session_id": "s-two",
                                                                         "total_cost_usd": 2.25}))
    return local


def line(kind, content):
    return json.dumps({"type": kind, "message": {"role": kind, "content": content}})


def call(number, name, **given):
    return line("assistant", [{"type": "tool_use", "id": f"t{number}", "name": name, "input": given}])


def answer(number, text):
    return line("user", [{"type": "tool_result", "tool_use_id": f"t{number}", "content": text}])


def context(number, tasks):
    """The answer of `check_tasks`, as a transcript holds it: the context of the signal, its quotes escaped."""
    found = {"context": {"write": f".winslow/local/reviews/{WORKFLOW}/{EDITOR}/review-{number}",
                         "files": {"030": {"file": f"{PRODUCER}.yaml", "fingerprint": "a"}},
                         **({} if tasks is None else {"tasks": tasks})}}
    return json.dumps(json.dumps(found, indent=2))[1:-1]


DISPATCH = "story: a-story\nwinslow session: build-20261202T122129-65e61deb\nagent name: editor\n"


def second(tasks):
    """The editor's second session: asked for these producers, it edits a text with a command and writes at once."""
    return "\n".join([
        line("user", DISPATCH),
        call(1, "mcp__winslow__check_tasks", session="s"),
        answer(1, context(2, tasks)),
        call(2, "Bash", command=f"sed -i '' 's/dies/died/' {FILE}"),
        call(3, "Write", file_path=f".winslow/local/reviews/{WORKFLOW}/{EDITOR}/.review-2.tmp/{PRODUCER}.yaml"),
    ])


@pytest.fixture
def transcripts(tmp_path):
    folder = tmp_path / "transcripts"
    folder.mkdir()
    dispatch = DISPATCH
    (folder / "s-one.jsonl").write_text("\n".join([
        line("user", dispatch),
        call(1, "mcp__winslow__check_tasks", session="s"), answer(1, context(1, [PRODUCER])),
        call(2, "Read", file_path=f"/repo/{FILE}"),
        call(3, "Edit", file_path=f"/repo/{FILE}", old_string="1181", new_string="1180"),
        call(4, "Bash", command="uv run python -m story.fingerprint a-story texts 030 --since a --round "
                                f".winslow/local/reviews/{WORKFLOW}/{EDITOR}/.review-1.tmp"),
        call(5, "Bash", command="cat content/a-story/pages/030-*/010-*/text/en.md"),
        call(6, "Bash", command=f"grep -rn did .winslow/local/reviews/{WORKFLOW}/{CHECKER}/review-1/"),
        call(7, "Bash", command=f"mv .winslow/local/reviews/{WORKFLOW}/{EDITOR}/.review-1.tmp "
                                f".winslow/local/reviews/{WORKFLOW}/{EDITOR}/review-1"),
        call(8, "Read", file_path=f"/repo/{FILE}"),          # after the round: it does not count
    ]))
    # the second session is asked for two producers and edits a text with a command, then writes at once
    (folder / "s-two.jsonl").write_text(second([PRODUCER, "build-battle-f5189511"]))
    # a session of another story, and a file that is no agent's session
    (folder / "s-other.jsonl").write_text(line("user", dispatch.replace("a-story", "another")))
    (folder / "s-person.jsonl").write_text(line("user", "where we at") + "\nnot json\n")
    return folder


def kept(folder):
    return {path: path.read_bytes() for path in sorted(Path(folder).rglob("*")) if path.is_file()}


def test_the_sessions_of_a_story_are_read_with_their_agent_and_their_cost(local, transcripts):
    found = sessions.read(transcripts, "a-story")
    assert [(s.id, s.agent, s.role, s.story) for s in found] == [("s-one", "editor", "editor", "a-story"),
                                                                 ("s-two", "editor", "editor", "a-story")]
    assert sessions.costs(local / "agents") == {"s-one": 1.5, "s-two": 2.25}
    assert sessions.story_of(WORKFLOW) == "a-story"
    assert sessions.folder(local / "reviews" / WORKFLOW).name == str(local.parent.parent.resolve()).replace(
        "/", "-").replace("_", "-").replace(".", "-")


def test_each_round_is_joined_to_the_producers_asked_and_to_its_cost(local, transcripts, capsys):
    reviews = local / "reviews" / WORKFLOW
    rows = {(row["reviewer"], row["round"]): row for row in asked.joined(reviews, transcripts, local / "agents")}
    one, two = rows[(EDITOR, 1)], rows[(EDITOR, 2)]
    assert one["asked"] == {PRODUCER} and one["read"] == {PRODUCER, "build-battle-f5189511"}
    assert (one["session"], one["usd"]) == ("s-one", 1.5)
    assert two["asked"] == {PRODUCER, "build-battle-f5189511"} and two["read"] == {PRODUCER} and two["usd"] == 2.25
    assert rows[(CHECKER, 1)]["asked"] is None and rows[(CHECKER, 1)]["usd"] is None
    asked.main([str(reviews), "--transcripts", str(transcripts)])     # the agents folder beside the reviews
    out = capsys.readouterr().out
    assert f"{EDITOR} round 1: asked 1, read 2, 1 not asked (build-battle-f5189511), session s-one, 1.50 USD" in out
    assert f"{CHECKER} round 2: read 1, asked in no transcript" in out
    assert "edit-story | 2 | 2 | 2 | 3 | 3 | 1" in out


def test_a_round_whose_signal_named_no_producers_keeps_its_session_and_its_cost(local, transcripts, capsys):
    # the signal of an older Winslow: `write`, and no `tasks`
    (transcripts / "s-two.jsonl").write_text(second(None))
    reviews = local / "reviews" / WORKFLOW
    row = next(r for r in asked.joined(reviews, transcripts, local / "agents")
               if (r["reviewer"], r["round"]) == (EDITOR, 2))
    assert row["asked"] is None and row["joined"] and (row["session"], row["usd"]) == ("s-two", 2.25)
    asked.main([str(reviews), "--transcripts", str(transcripts)])
    out = capsys.readouterr().out
    assert f"{EDITOR} round 2: no producers named, read 1, session s-two, 2.25 USD" in out
    assert "edit-story | 2 | 2 | 1 | 1 | 3 | 1" in out


def test_a_refused_change_is_listed_with_its_file_and_why(local, capsys):
    reviews = local / "reviews" / WORKFLOW
    assert refused.refusals(reviews) == (2, [])
    write(reviews, "audit-story-1", 1, fingerprint="a", changes=["section-fact"], after="b")   # two authors, too
    write(reviews, REVIEWER, 3, fingerprint="c", changes=["section-wording"], after="gone")
    write(reviews, CHECKER, 3, fingerprint="b", changes=["section-wording"], after="a")     # it changes a number
    write(reviews, CHECKER, 4, fingerprint="k", after="l")
    count, rows = refused.refusals(reviews)
    assert count == 6
    assert {row["file"].split("/")[0]: row["why"] for row in rows} == {
        "audit-story-1": f"{EDITOR} changed the same version",
        EDITOR: "audit-story-1 changed the same version",
        REVIEWER: "a snapshot is missing",
        CHECKER: "it names no type"}
    assert [row["why"] for row in rows if row["file"].startswith(f"{CHECKER}/review-3")] == [
        f"{REVIEWER} changed the same version"]
    refused.main([str(reviews)])
    out = capsys.readouterr().out
    assert out.startswith(f"{WORKFLOW}: 6 recorded changes, 6 refused; of a text 6, 6 refused\n")
    write(reviews, "audit-battle-1", 1, producer="build-battle-f5189511", fingerprint="k", after="l")
    refused.main([str(reviews)])
    assert capsys.readouterr().out.startswith(f"{WORKFLOW}: 7 recorded changes, 7 refused; of a text 6, 6 refused\n")
    assert f"{REVIEWER}/review-3/{PRODUCER}.yaml: a snapshot is missing" in out


def test_a_change_named_with_another_compartment_or_too_little_is_refused(local):
    reviews = local / "reviews" / WORKFLOW
    write(reviews, EDITOR, 1, fingerprint="a", changes=["section-fact"], after="b")
    write(reviews, REVIEWER, 2, fingerprint="b", changes=["section-wording"], after="a")
    assert [(row["why"], row["computed"]) for row in refused.refusals(reviews)[1]] == [
        ("it does not name what it records", ["story-fact"]),
        ("it does not name what it records", ["section-fact"])]
    # a story built before the wall: its plain names are accepted, the wall's are not declared
    old = reviews.rename(reviews.with_name("build-genpei-war-ff5b6496"))
    write(old, EDITOR, 1, fingerprint="a", changes=["fact"], after="b")
    assert [row["why"] for row in refused.refusals(old)[1]] == ["the producer does not declare ['section-wording']"]


def test_what_a_session_did_between_its_last_edit_and_its_round_is_counted_by_role(local, transcripts, capsys):
    reviews = local / "reviews" / WORKFLOW
    roles = after_edit.counted(reviews, transcripts)
    assert dict(roles["editor"]) == {"sessions": 2, "command": 1, "earlier did": 1, "edited a text": 2,
                                     "read again": 1, "fact changes": 1, "grounded": 1}
    after_edit.main([str(reviews), "--transcripts", str(transcripts)])
    assert capsys.readouterr().out.splitlines()[-1] == "editor | 2 | 1 | 2 | 1 | 1 | 1 | 1"


def test_a_did_is_grounded_by_a_claim_id_or_a_file_and_a_line():
    assert after_edit.grounded({"fixed": [{"page": "p", "did": "70 men; claim 050.3 gives 30."}]})
    assert after_edit.grounded({"fixed": [{"page": "p", "did": "heike.md, line 12 gives 30."}]})
    assert after_edit.grounded({"fixed": [{"page": "p", "did": "30 by research/050.yaml:41."}]})
    assert not after_edit.grounded({"fixed": [{"page": "p", "did": "70 men; the source gives 30."}]})
    assert not after_edit.grounded({})


def test_a_session_with_no_edit_before_a_round_is_not_counted(transcripts):
    session = sessions.read(transcripts, "a-story")[0]
    session.events = [e for e in session.events if e[0] != "Edit"]
    assert after_edit.measured(session, "a-story") is None


def test_the_reads_of_anothers_fix_are_counted_by_direction(local, capsys):
    reviews = local / "reviews" / WORKFLOW
    found, pairs = direction.directions(reviews)
    assert dict(found) == {("backward", "nothing"): 1, ("backward", "fixed"): 1, ("forward", "failed"): 1}
    assert dict(pairs) == {("edit-story", "check-texts"): 1, ("edit-story", "review-texts"): 1,
                           ("review-texts", "edit-story"): 1}
    # the seats come last: a read of theirs is forward, and a read of their fix by the editor backward
    write(reviews, "revise-wording-1", 1, fingerprint="c", changes=["revise-wording"], after="a")
    write(reviews, "revise-facts-1", 1, fingerprint="c")
    write(reviews, "revise-facts-1", 2, fingerprint="a")
    write(reviews, EDITOR, 3, fingerprint="a")
    found, pairs = direction.directions(reviews)
    assert found[("backward", "nothing")] == 3 and found[("forward", "nothing")] == 0
    assert pairs[("revise-wording", "revise-facts")] == 1 and pairs[("revise-wording", "edit-story")] == 1
    direction.main([str(reviews)])
    out = capsys.readouterr().out.splitlines()
    assert out[0] == f"{WORKFLOW}: 5 reads of another reviewer's recorded fix of a text"
    assert out[2:4] == ["backward | 0 | 1 | 3", "forward | 1 | 0 | 0"]


def test_each_script_reads_only_and_needs_one_folder(local, transcripts, capsys):
    reviews, before = local / "reviews" / WORKFLOW, (kept(local), kept(transcripts))
    for script in (asked, after_edit):
        script.main([str(reviews), "--transcripts", str(transcripts)])
    for script in (refused, direction):
        script.main([str(reviews)])
    assert (kept(local), kept(transcripts)) == before
    for script in (asked, refused, after_edit, direction):
        with pytest.raises(SystemExit):
            script.main([])
        with pytest.raises(SystemExit):
            script.main([str(reviews / "none")])
