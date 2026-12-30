"""The fetch of a source (story/sources.py), with a stub in the place of the net: what a page's bytes say, what is no
source, and how a busy site is asked again. The pages are small copies of ones that a survey met."""

from types import SimpleNamespace

import pytest
import requests

from story import sources
from story.sources import Sources, names_of

RUSSIAN = ("Рабоче-Крестьянская Красная Армия в войне с Финляндией. "
           "30 ноября 1939 года войска перешли границу. ") * 6
HEAD = '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">\r\n<html><head><title>x</title>\r\n'
META = '<meta http-equiv="Content-Type" content="text/html; charset=windows-1251">\r\n'
LONG = "Den 9. april 1940 gikk tyske styrker i land på Sørlandet, i Bergen, i Trondheim og i Narvik. " * 6


class Answer:
    def __init__(self, content=b"", status=200, url=None, data=None, **headers):
        self.content = content if isinstance(content, bytes) else content.encode()
        self.status_code, self.url, self.data, self.headers = status, url, data, headers

    @property
    def text(self):
        return self.content.decode()

    def json(self):
        return self.data

    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.HTTPError(f"{self.status_code} for {self.url}")


@pytest.fixture
def net(monkeypatch):
    """The answers by address, or by the title of an article: a list is given one after another. `slept` is what was
    waited, and `asked` what was asked."""
    held = SimpleNamespace(answers={}, asked=[], slept=[])

    def get(address, params=None, **more):
        key = (params or {}).get("title", address)
        held.asked.append(key)
        found = held.answers[key]
        found = found.pop(0) if isinstance(found, list) else found
        found.url = found.url or address
        return found

    monkeypatch.setattr(requests, "get", get)
    monkeypatch.setattr(sources.time, "sleep", held.slept.append)
    return held


def fetched(tmp_path, address):
    """The text an address gives, or why it gives none."""
    story = tmp_path / "content" / "a-story"
    story.mkdir(parents=True, exist_ok=True)
    (story / "references.urls").write_text(f"{address}  # a source\n")
    one = Sources(story, "references", 1)
    one.fetch(lambda line: None)
    file = story / ".references" / names_of(address)[0]
    assert file.is_file() == (not one.missing)
    return one.refused[address] if one.missing else file.read_text()


@pytest.mark.parametrize("content, kind", [
    ((HEAD + "</head>" + RUSSIAN).encode("cp1251"), "text/html; charset=windows-1251"),       # the header says it
    ((HEAD + META + "</head>" + RUSSIAN).encode("cp1251"), "text/html"),                      # the page says it
    ((HEAD + META + "</head>" + RUSSIAN).encode("cp1251"), "text/html; charset=no-such-one"),
    ((HEAD + "</head>" + RUSSIAN).encode(), "text/html"),                                     # nobody says it
    ((HEAD + META + "</head>" + RUSSIAN).encode(), "text/html; charset=ISO-8859-1"),          # both say it wrongly
    ((HEAD + "</head>" + RUSSIAN).encode("cp1251") + b"\x98", "text/html; charset=windows-1251"),  # one bad byte
])
def test_a_page_is_read_in_its_own_charset(net, tmp_path, content, kind):
    net.answers["http://example.org/army"] = Answer(content, **{"Content-Type": kind})
    assert "30 ноября 1939 года войска перешли границу" in fetched(tmp_path, "http://example.org/army")


def test_a_page_in_japanese_of_escapes_is_read(net, tmp_path):
    net.answers["http://example.org/jp"] = Answer(
        ("真珠湾攻撃は昭和十六年十二月八日に始まった。" * 30).encode("iso-2022-jp"),
        **{"Content-Type": "text/plain; charset=iso-2022-jp"})
    assert "真珠湾攻撃" in fetched(tmp_path, "http://example.org/jp")


def test_a_text_whose_letters_are_lost_is_no_source(net, tmp_path):
    net.answers["http://example.org/army"] = Answer((HEAD + "</head>" + RUSSIAN).encode("cp1251"))
    assert "cannot be read" in fetched(tmp_path, "http://example.org/army")


def test_a_pdf_whose_letters_are_lost_leaves_no_file(net, tmp_path, monkeypatch):
    net.answers["http://example.org/a.pdf"] = Answer(b"%PDF-1.4 x")
    monkeypatch.setattr(sources, "pdf_text", lambda file: "\ufffd" * 500)
    assert "cannot be read" in fetched(tmp_path, "http://example.org/a.pdf")
    monkeypatch.setattr(sources, "pdf_text", lambda file: file.read().decode())
    assert "%PDF-1.4 x" in fetched(tmp_path, "http://example.org/a.pdf")


@pytest.mark.parametrize("mark", [
    "#OMDIRIGERING [[Angrepet på Norge i 1940]]",
    "#перенаправление [[Angrepet på Norge i 1940]]",
    "＃転送[[Angrepet_på_Norge_i_1940#Narvik]]",
    "#REDIRECT: [[:Angrepet på Norge i 1940|x]]",
    "\n#تحويل [[Angrepet på Norge i 1940]]",
    "#YÖNLENDİRME [[Angrepet på Norge i 1940]]",
])
def test_a_redirect_of_any_wiki_is_followed(net, tmp_path, mark):
    net.answers |= {"Felttoget_i_Norge_1940": Answer(mark), "Angrepet_på_Norge_i_1940": Answer(LONG)}
    address = "https://no.wikipedia.org/wiki/Felttoget_i_Norge_1940"
    assert "gikk tyske styrker i land" in fetched(tmp_path, address)


def test_a_redirect_that_comes_back_ends(net, tmp_path):
    net.answers |= {"One": Answer("#REDIRECT [[Two]]"), "Two": Answer("#REDIRECT [[One]]")}
    assert "redirect" in fetched(tmp_path, "https://en.wikipedia.org/wiki/One")


@pytest.mark.parametrize("text", [
    "'''Battle of Quiberon''' may refer to:\n* [[Battle of Quiberon Bay]]\n* [[Battle of Quiberon (1795)]]",
    "# [[First thing]]\n# [[Second thing]]"])
def test_an_article_that_only_lists_titles_is_no_source(net, tmp_path, text):
    net.answers["Battle_of_Quiberon"] = Answer(text)
    assert "characters" in fetched(tmp_path, "https://en.wikipedia.org/wiki/Battle_of_Quiberon")


def test_the_page_about_a_book_is_refused_with_the_address_of_its_text(net, tmp_path):
    about = "https://archive.org/details/campaign-norway"
    stream = "https://archive.org/stream/campaign-norway/campaign-norway_djvu.txt"
    net.answers |= {about: Answer("<html>" + LONG), stream: Answer("<html>" + LONG, url=f"{about}/x?view=theater"),
                    "https://archive.org/metadata/campaign-norway/files": Answer(
                        data={"result": [{"name": "CampaignNorway.pdf"}, {"name": "Campaign Norway_djvu.txt"}]})}
    for address in (about, stream):
        assert "https://archive.org/download/campaign-norway/Campaign%20Norway_djvu.txt" in fetched(tmp_path, address)
    net.answers["https://archive.org/metadata/campaign-norway/files"] = Answer(status=500)
    assert "https://archive.org/download/campaign-norway/<name>_djvu.txt" in fetched(tmp_path, about)


@pytest.mark.parametrize("status, after, slept", [
    (429, "7", [7]), (503, None, [5]), (503, "Thu, 01 Jan 1970 00:00:00 GMT", [0])])
def test_a_busy_site_is_asked_again(net, tmp_path, status, after, slept):
    busy = Answer(status=status, **({"Retry-After": after} if after else {}))
    net.answers["http://example.org/a"] = [busy, Answer(LONG)]
    assert "9. april 1940" in fetched(tmp_path, "http://example.org/a")
    assert net.slept[: len(slept)] == slept


@pytest.mark.parametrize("status, after, asked", [(429, "3600", 1), (503, "1", sources.TRIES), (404, None, 1)])
def test_a_site_is_not_asked_without_end(net, tmp_path, status, after, asked):
    net.answers["http://example.org/a"] = Answer(status=status, **({"Retry-After": after} if after else {}))
    assert str(status) in fetched(tmp_path, "http://example.org/a")
    assert len(net.asked) == asked


def test_a_validation_reads_a_file_again_once_it_is_written(tmp_path, monkeypatch):
    """story/forms/files.py: the stamps of a file spare a second read, and hide no change of the same size."""
    from story.forms import files

    file = tmp_path / "a.txt"
    file.write_text("one")
    held = files.Files(tmp_path)
    held.text(file)
    assert files.unchanged(held.seen)
    read = []
    content = files.content
    monkeypatch.setattr(files, "content", lambda path: read.append(path) or content(path))
    assert files.unchanged(held.seen) and not read
    file.write_text("two")
    assert not files.unchanged(held.seen) and read
    file.unlink()
    assert not files.unchanged(held.seen)
