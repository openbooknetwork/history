"""How a quote is found in its source (story/quotes.py): the words that a print breaks or draws together."""

import pytest

from story.quotes import holds, parts, places, squash
from story.tools import quotes_check

# a scanned book, a PDF with ligatures, and a page with hyphens that a browser hides
SCAN = """rations lost in previous cam- 
paigns, raise the question of what the United King- 


dom could send. A 700-mile- 
long front, from 19 August- 
15 September 1940- 
41."""
PDF = ("an  unspeciﬁed  date  in the so-\ncalled Western camps. The  non-\naggression pact, the oﬃcers\n"
       "of the ﬂeet")
SOFT = "the sol\u00addiers of the for\u00ad\ntress held the west\u2011ern gate"


@pytest.mark.parametrize("text, quote", [
    (SCAN, "lost in previous campaigns, raise the question"),
    (SCAN, "lost in previous cam- paigns, raise the question"),
    (SCAN, "what the United Kingdom could send"),
    (SCAN, "A 700-mile-long front, from 19 August"),
    (SCAN, "lost in previous campaigns … a 700-mile-long front"),
    (SCAN, "15 September 1940-41"),
    (PDF, "an unspecified date in the so-called Western camps"),
    (PDF, "an unspeciﬁed date in the so- called Western camps"),
    (PDF, "The non-aggression pact, the officers of the fleet"),
    (SOFT, "the soldiers of the fortress held the western gate"),
])
def test_a_quote_stands_as_its_reader_writes_it(text, quote):
    assert holds(squash(text), quote)
    # the validators of a finished story give the same answer
    assert quotes_check.holds(quotes_check.squash(text), quote)


@pytest.mark.parametrize("text, quote", [
    (SCAN, "a 700-mile-long front … lost in previous campaigns"),     # the parts in another order
    (SCAN, "lost in previous wars, raise the question"),
    (SCAN, "15 September 194041"),                                    # a hyphen beside a figure is no print's own
    (SCAN, "what the UnitedKingdom could send"),
    (PDF, "an unspecific date in the so-called Western camps"),
])
def test_other_words_do_not_stand(text, quote):
    assert not holds(squash(text), quote)
    assert not quotes_check.holds(quotes_check.squash(text), quote)


def test_the_places_of_a_quote_are_those_of_the_text_itself():
    """A reviewer is shown the text around a quote, so a broken word may not move the place."""
    body = squash(SCAN)
    (start, end), = places(body, parts("previous campaigns, raise"))
    assert body[start:end] == "previous cam- paigns, raise"
    # the parts of a quote within one passage alone, and each place once
    text = squash("The king left Olden. He rode north. " + "It rained. " * 9 + "The king left Olden. He rode south.")
    pieces = parts("the king left Olden … rode south")
    assert len(list(places(text, pieces[:1]))) == 2
    assert [text[a:b] for a, b in places(text, pieces, within=20)] == ["the king left olden. he rode south"]
    assert len(list(places(text, pieces))) == 2
