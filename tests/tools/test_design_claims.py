"""story/tools/design_claims.py on the story of tests/new_form_story.py: the two files the reviewer of a map design
reads, the zones beside the claims they name and what every claim says."""

from story.tools import design_claims
from tests import new_form_story

WORDS = "\nIt holds the words of the source that carry the claim.\n"


def quoted(files):
    """A change: the one quote of the story stands in the book, and in no article."""
    files[".references/book.txt"] += WORDS
    files[".plan/map-design.yaml"]["zones"][1]["claims"] = ["010.1", "020.3", "020.9"]
    files[".plan/map-design.yaml"]["zones"].append(
        {"id": "germany-1915", "family": "germany", "same_as": "germany-1914", "years": "1915",
         "stands": [{"from": "1915-01", "to": "1915-03"}], "sections": ["020"], "pages": {"020": ["after"]}}
    )


def made(tmp_path):
    story = new_form_story.build(tmp_path, quoted)
    files = design_claims.write(story, tmp_path / "out")
    assert [file.name for file in files] == ["zones.md", "claims.md"]
    return [file.read_text() for file in files]


def test_the_zones_stand_by_family_with_the_claims_they_name_and_their_passages(tmp_path):
    zones, _ = made(tmp_path)
    germany, russia = zones.index("## Family `germany`: The German Empire."), zones.index("## Family `russia`")
    first, later = zones.index("### Zone `germany-1914`"), zones.index("### Zone `germany-1915`")
    assert germany < first < later < russia < zones.index("### Zone `russia-1914`")
    for line in ("- land: Its land in 1914.", "- years: 1914", "- stands: from 1914 to the story's end",
                 "- basis: By its borders of 1914.", "- sections: 010, 020", "- claims: 010.1"):
        assert line in zones[first:later], line
    # the claim with what it says and the text of the source round its quote
    assert "#### 010.1 (Event, single)\n\nGermany mobilised in Berlin on 1 August 1914.\n" in zones[first:later]
    assert "Passage, book.txt, from line 1:" in zones[first:later] and WORDS.strip() in zones[first:later]
    # a zone with `same_as` has its own days and the pages it is given to
    assert "- same_as: `germany-1914`, whose land it has" in zones[later:russia]
    assert "- stands: from 1915-01 to 1915-03" in zones[later:russia]
    assert "- pages, of the section 020 only: after" in zones[later:russia]


def test_a_claim_is_printed_once_and_a_quote_or_a_claim_that_is_not_found_is_said(tmp_path):
    zones, _ = made(tmp_path)
    own = zones[zones.index("### Zone `russia-1914`"):]
    assert "#### 010.1 (Event, single)\n\nPrinted above, at the zone `germany-1914`.\n" in own
    assert zones.count("Germany mobilised in Berlin on 1 August 1914.") == 1
    assert "#### 020.3 (Figure, single)" in own and 'Not placed: "the words of the source' in own
    assert "#### 020.9\n\nNo claim of the story has this id.\n" in own


def test_every_claim_of_the_story_is_listed_whatever_its_type(tmp_path):
    _, claims = made(tmp_path)
    assert claims.index("## 010") < claims.index("## 020")
    for line in ("- 010.1 (Event, single): Germany mobilised in Berlin on 1 August 1914.",
                 "- 020.1 (Battle, single): Hindenburg beat Samsonov's army at Tannenberg near Allenstein.",
                 "- 020.2 (Figure, single): The Eighth Army of Germany had about 150,000 men.",
                 "- 020.3 (Figure, single): Russia lost about 92,000 prisoners."):
        assert line in claims, line


def test_the_command_prints_the_two_paths_and_refuses_a_story_or_a_design_it_cannot_read(tmp_path, monkeypatch, capfd):
    story = new_form_story.build(tmp_path, quoted)
    monkeypatch.setattr(design_claims, "story_dir", lambda name: story if name == "a-story" else None)
    out = tmp_path / "mine"
    assert design_claims.main(["a-story", "--out", str(out)]) == 0
    assert capfd.readouterr().out.split() == [str(out / "zones.md"), str(out / "claims.md")]
    assert design_claims.main(["no-story", "--out", str(out)]) == 2
    assert design_claims.main(["a-story", "--out"]) == 2 and design_claims.main([]) == 2
    (story / ".plan" / "map-design.yaml").write_text("zones: [")
    assert design_claims.main(["a-story", "--out", str(out)]) == 2
    assert "does not parse" in capfd.readouterr().err
