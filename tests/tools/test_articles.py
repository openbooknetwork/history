"""story/articles.py and story/tools/articles.py: what the source reviewer reads of an article, its opening
paragraph and the dates and places of its infobox, and the file the first command writes. What a template holds is
kept: a date, a ship or a foreign word is written as one, and the text without it has a hole where it stood."""

from story.articles import NO_OPENING, NOT_FETCHED, Articles, facts, opening, title_of
from story.disk import addresses
from story.tools import articles as tool
from workflows.outline.sources import Sources

PERSON = """{{Short description|German admiral (1863–1928)}}
{{Use dmy dates|date=May 2020}}
{{Infobox military person
| name = Reinhard Scheer
| image = [[File:Scheer.jpg|thumb|250px|The admiral in [[Kiel]]]]
| birth_date = {{Birth date|1863|09|30|df=y}}
| death_date = {{Death date and age|1928|11|26|1863|09|30|df=y}}
| rank = [[Admiral]]
}}
[[File:Fleet.jpg|thumb|The fleet at sea, with a caption that is longer than sixty characters in all]]
'''Reinhard Scheer''' was an admiral of the fleet.<ref name="a">A book, p. 1.</ref> He led the High Seas Fleet
({{lang|de|Hochseeflotte}}) from the cruiser {{SMS|Emden|1908|6}}.<!-- a note of an editor -->

A second paragraph, which is long enough to be one and is not what the article opens with.

== Early life ==
He was born in a town.
"""
BATTLE = """{{About|the battle of 1914|the battle of 1916 at the same place, which is another thing|Second battle}}
{{Infobox military conflict
| conflict = Battle of Coronel
| partof = the [[First World War]]
| date = 1 November 1914{{snd}}2 November 1914
| place = Off [[Coronel, Chile|Coronel]]
| result = German victory
}}
The '''Battle of Coronel''' was a naval battle, fought off the coast of {{nowrap|central Chile}} near Coronel.

==Background==
"""
LIST = """'''Emden''' may refer to:

* [[Emden]], a town
* {{SMS|Emden}}, one of several ships
"""


def test_the_opening_is_the_first_paragraph_with_the_words_of_its_templates():
    assert opening(PERSON) == ("Reinhard Scheer was an admiral of the fleet. He led the High Seas Fleet "
                               "(de Hochseeflotte) from the cruiser Emden 1908 6.")
    # a note above the article is a line of templates alone, however long: it is no paragraph
    assert opening(BATTLE) == ("The Battle of Coronel was a naval battle, fought off the coast of central Chile "
                               "near Coronel.")
    assert opening(LIST) == NO_OPENING and opening("") == NO_OPENING
    long = opening("The article opens with a long paragraph. " + "It goes on. " * 80)
    assert len(long) == 600 + len(" [cut]") and long.endswith(" [cut]")


def box(text):
    """The infobox file of an article as the fetch writes it: the address, then the infobox."""
    inside = text[text.index("{{Infobox"):text.index("\n}}") + 3]
    return f"https://en.wikipedia.org/wiki/An_article\n\n{inside}\n"


def test_the_infobox_gives_its_dates_and_places_with_the_words_of_their_templates():
    assert facts(box(PERSON)) == ["name: Reinhard Scheer", "birth_date: 1863 09 30",
                                  "death_date: 1928 11 26 1863 09 30"]
    assert facts(box(BATTLE)) == ["conflict: Battle of Coronel", "partof: the First World War",
                                  "date: 1 November 1914 2 November 1914", "place: Off Coronel"]
    assert facts("https://en.wikipedia.org/wiki/An_article\n\n(no infobox)\n") == [] and facts("") == []
    (place,) = facts("{{Infobox event\n| place = " + "a long way off, " * 20 + "\n}}")
    assert len(place) == len("place: ") + 160 + len(" [cut]")


def test_an_article_has_one_name_for_the_list_the_fetch_and_the_review(tmp_path):
    address = "https://en.wikipedia.org/wiki/Blockade_of_Germany_(1914%E2%80%931919)"
    assert title_of(address) == title_of(f"{address}#Aftermath") == "Blockade_of_Germany_(1914–1919)"
    assert title_of("https://de.wikipedia.org/wiki/AC/DC?action=raw") == "AC_DC"
    assert title_of("https://example.org/wiki/A_page") is None
    story = tmp_path / "content" / "a-story"
    story.mkdir(parents=True)
    (story / "wikipedia.urls").write_text(f"# A heading\n{address}  # the British blockade\n\nno address # a note\n")
    assert Sources(story, "wikipedia", 5).file(address).name == f"{Articles(story).titles[0]}.wiki"
    assert Articles(story).lines == [("Blockade_of_Germany_(1914–1919)", "the British blockade")]


def story_with(tmp_path, files, urls):
    story = tmp_path / "content" / "a-story"
    (story / ".wikipedia").mkdir(parents=True)
    (story / "wikipedia.urls").write_text(urls)
    for name, text in files.items():
        (story / ".wikipedia" / name).write_text(text)
    return story


URLS = ("# The men\nhttps://en.wikipedia.org/wiki/Reinhard_Scheer  # the German admiral\n"
        "https://en.wikipedia.org/wiki/Battle_of_Coronel  # Spee's victory off Chile, 1 November 1914\n")


def test_the_reviewers_file_has_a_block_for_each_line_and_its_fingerprint_first(tmp_path):
    story = story_with(tmp_path, {"Reinhard_Scheer.wiki": PERSON}, URLS)
    file, count = tool.write(story, tmp_path / "out")
    text = file.read_text()
    assert count == 2 and file.name == "articles.md"
    assert text.splitlines()[0] == f'read: "{Articles(story).fingerprint()}"'
    assert ("## Reinhard_Scheer\nline: the German admiral\nopens: Reinhard Scheer was an admiral of the fleet."
            in text)
    assert f"## Battle_of_Coronel\nline: Spee's victory off Chile, 1 November 1914\nopens: {NOT_FETCHED}\n" in text


def test_the_fingerprint_follows_what_the_review_reads_and_nothing_else(tmp_path):
    files = {"Reinhard_Scheer.wiki": PERSON, "Battle_of_Coronel.wiki": BATTLE,
             "Battle_of_Coronel.infobox.txt": box(BATTLE)}
    was = Articles(story_with(tmp_path / "a", files, URLS)).fingerprint()

    def now(name, files=files, urls=URLS):
        return Articles(story_with(tmp_path / name, files, urls)).fingerprint()

    # a heading of the list, the order of its lines, and an edit below an article's opening change nothing
    first, second = URLS.splitlines(True)[1:]
    assert now("b", urls=f"# All of it\n{second}\n{first}") == was
    assert now("c", {**files, "Reinhard_Scheer.wiki": PERSON + "\nA new part at the end.\n"}) == was
    # a note, an address, an opening and an infobox date each change it
    assert now("d", urls=URLS.replace("the German admiral", "the British admiral")) != was
    assert now("e", urls=URLS.replace("Battle_of_Coronel", "Battle_of_Coronel_(1914)")) != was
    assert now("f", {**files, "Reinhard_Scheer.wiki": PERSON.replace("an admiral", "a general")}) != was
    assert now("g", {**files, "Battle_of_Coronel.infobox.txt": box(BATTLE).replace("1 November", "3 November")}) != was


def test_the_command_prints_the_path_and_refuses_a_story_it_cannot_find(tmp_path, monkeypatch, capfd):
    story = story_with(tmp_path, {"Reinhard_Scheer.wiki": PERSON}, URLS)
    monkeypatch.setattr(tool, "story_dir", lambda name: story if name == "a-story" else None)
    monkeypatch.chdir(tmp_path)
    assert tool.main(["a-story"]) == 0
    path, counts = capfd.readouterr().out.splitlines()
    assert path == ".cache/source-reviewer/a-story/articles.md" and (tmp_path / path).is_file()
    assert counts == f"2 lines of wikipedia.urls, {(tmp_path / path).stat().st_size} bytes"
    assert tool.main(["no-story"]) == 2 and tool.main([]) == 2 and tool.main(["a-story", "--round"]) == 2


def test_the_fetch_and_the_review_read_one_list(tmp_path):
    """The fetch reads the list with `story.disk.addresses` and the review with `prose.url_lines`. The two cut a
    line in two ways, and agree on each title: a title ends at the first `?` or `#` of its address."""
    story = story_with(tmp_path, {}, "# A heading\n\n"
                       "https://en.wikipedia.org/wiki/Battle_of_Coronel  # a note # with a second mark\n"
                       "https://en.wikipedia.org/wiki/Reinhard_Scheer#Early_life  # a part of an article\n"
                       "https://en.wikipedia.org/wiki/Grand_Fleet# a note with no space before it\n"
                       "\thttps://de.wikipedia.org/wiki/Skagerrakschlacht?action=raw\t#\ta note after a tab\n"
                       "https://tr.wikipedia.org/wiki/B%C3%B6rkl%C3%BCce_Mustafa\xa0# a note after a wide space\n"
                       "https://en.wikipedia.org/wiki/AC/DC # a title with a bar\n"
                       "  # https://en.wikipedia.org/wiki/A_line_taken_off  # as a comment\n")
    titles = ["Battle_of_Coronel", "Reinhard_Scheer", "Grand_Fleet", "Skagerrakschlacht", "Börklüce_Mustafa", "AC_DC"]
    assert Articles(story).titles == titles
    assert [title_of(address) for address in addresses(story / "wikipedia.urls")] == titles
    assert [file[:-5] for file in Sources(story, "wikipedia", 5).files] == titles


def test_only_an_article_file_of_no_line_is_left_over_and_removed(tmp_path):
    urls = ("https://en.wikipedia.org/wiki/AC/DC  # a title with a bar\n"
            "https://tr.wikipedia.org/wiki/B%C3%B6rkl%C3%BCce_Mustafa  # a title with letters beyond ASCII\n"
            "https://en.wikipedia.org/wiki/B%C3%B6rkl%C3%BCce_Mustafa  # the same title in a second wiki\n"
            "https://en.wikipedia.org/wiki/St._Vincent_(1797)  # a title with a full stop\n")
    kept = ["AC_DC.wiki", "AC_DC.infobox.txt", "Börklüce_Mustafa.wiki", "Börklüce_Mustafa.infobox.txt",
            "St._Vincent_(1797).wiki", "St._Vincent_(1797).infobox.txt",
            # a page saved by hand, and a file that is no article's
            "AC_DC.html", "Battle_of_Gibeon.html", "notes.txt", "a-reference.pdf"]
    gone = ["Battle_of_Gibeon.wiki", "Battle_of_Gibeon.infobox.txt", "St.wiki", "AC.infobox.txt"]
    story = story_with(tmp_path, dict.fromkeys([*kept, *gone], "x"), urls)
    (story / ".wikipedia" / "A_folder.wiki").mkdir()
    (story / ".references").mkdir()
    (story / ".references" / "Battle_of_Gibeon.wiki").write_text("x")
    sources, said = Sources(story, "wikipedia", 5), []
    assert sources.left_over == sorted(gone)
    sources.clear(said.append)
    assert sorted(file.name for file in (story / ".wikipedia").iterdir()) == sorted([*kept, "A_folder.wiki"])
    assert (story / ".references" / "Battle_of_Gibeon.wiki").is_file()
    assert len(said) == 4 and sources.left_over == []
    # a list that is not there names nothing, and the folder of a story with no list is left as it is by its task
    assert Sources(tmp_path / "content" / "no-story", "wikipedia", 5).left_over == []


def test_two_lines_of_one_title_are_one_block_with_both_notes(tmp_path):
    urls = URLS + "https://de.wikipedia.org/wiki/Reinhard_Scheer  # the admiral, in German\n"
    story = story_with(tmp_path, {"Reinhard_Scheer.wiki": PERSON}, urls)
    text = Articles(story).text()
    assert text.count("## Reinhard_Scheer\n") == 1 and len(Articles(story).lines) == 3
    assert "## Reinhard_Scheer\nline: the German admiral\nline: the admiral, in German\nopens: Reinhard" in text
    assert Articles(story).fingerprint() != Articles(story_with(tmp_path / "b", {"Reinhard_Scheer.wiki": PERSON},
                                                                URLS)).fingerprint()
