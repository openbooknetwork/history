# Writing a text

For whoever writes, reviews or edits a page's English text. Where a story's `rules.md` and this file differ,
this file holds.

The reader steps through the story on a map, often on a phone, and may open any page first. They know no more of
the subject than a school leaver does. Each page changes the map once, and its text tells what happened there and
why.

## What matters, in order

Where two of these pull apart, the earlier one wins.

1. **True to the sources.** Each date, name, place and figure is in a source file of the story. Where the sources
   differ on a figure or on who did what, the body gives a wording true for each: "three or four thousand men".
   Where they leave a question open, the text says that it is open. `agents/evidence.md` gives the standing of a
   claim and how a text tells each.
2. **The text and the map agree.** The text tells the change the page's map shows, and each place the event turns
   on is on the map. A place the text only passes through stays a name, with no marker and no link: "Zones and
   markers from page to page" in `agents/pages.md`.
3. **The reader can follow.** Each event has its who, where and when, and the cause that led to it. A person gets
   a few words on who they are where the page first names them, since a reader may start at this page.
4. **Even handed.** The text uses the words a historian of neither side would use. A massacre, an atrocity or a
   claim one side disputes is told as what it is: "the Burgundians blame her for his death".
5. **Concrete.** A number, a date or a consequence stands where "many", "soon" or "significant" would. A sentence
   that could sit in any story about any war goes.
6. **In the book's own words.** Wikipedia is CC BY-SA, and the book takes facts from it and no sentences. A quote
   from a chronicle or a letter is short, and its giver stands in a note unless that person acts in the event:
   "Notes" below.
7. **Short.** A body has three limits. It is never under 150 words and never over 350: both are hard, and a
   check fails on either. 300 is the soft limit: aim to stay under it, and a body between 300 and 350 passes
   where its writer says in its report why it runs long. The limits are the body's: the notes of "Notes" below
   do not count.

## Only the story

The text tells the story and nothing else. The reader is inside it, and a sentence about the book takes them out.
No sentence of a body or a note names the map, a page, a chapter, the book or the story itself.
`story/validators/rules_lint.py` fails a text that does.

- **No map.** Not "the map shows", "on the map", "the line drawn along the river", "is not marked" or "the box
  at the top". A change of the map is told as the event: "Normandy is now English".
- **No pages and no chapters.** Not "this page follows Arrian", "a later chapter tells it", "the next pages" or
  "in this chapter". What another page tells gets its clause as part of the story, or nothing.
- **No book.** Not "the account here follows him", "this book counts" or "from here this story calls him
  Charles VII". The account the text follows is simply told, and a dispute is told in a wording true for every
  account: "by the Trojan pass or the Shipka".
- **No excuse for the drawing.** A border or a route that is a reconstruction gets no sentence: not "the routes
  are approximate" and not "the sources do not give the exact roads". Its basis stays in the plan. Something
  unknown is told only where it is part of the history, as a historian would tell it: "Where Sochi stood is not
  known."
- A sentence that only lists what the map shows goes.

## Who says it

The body tells what happens, in the present tense, and names no one who reports it. A body that reports a report
falls into the past and into two tenses at once: "Joan told her judges that she was about thirteen when she
first heard a voice." The body tells the event: "Joan is about thirteen when she first hears a voice she takes
to be from God."

- **No witness in the body.** Not "she told her judges", "Poulengy remembered it at the retrial", "he later
  said" or "by her own account".
- **No historian in the body.** Not "Lang puts it at twelve miles", "by Lowell's count", "Ramsay has it in
  September", "historians think", "the chronicler writes" or a name in brackets after a claim. The body tells the
  account it follows, or a wording true for every account: "on 23 February or 6 March", "twelve or thirteen miles",
  "by one account". Where the reader should know who gives it, an asterisk marks the sentence and the page's note
  names the giver: "Notes" below.
- **No more than the witness knew.** What only one person could know is told as theirs: "a voice she takes to
  be from God", and not that God speaks to her.
- **A person of the time who acts is part of the story.** A letter written, a sermon preached or a chronicle
  begun at the time of the page is an event, and its author stands in the body: "On 22 March Joan dictates a
  letter to the English." So does a hearing: on the pages of a trial, "Joan answers that she will not tell
  them" is the event itself.
- **A quote keeps its speaker and its own tense**, and is introduced in the present: "'Bishop, I die through
  you,' she says."

`story/validators/rules_lint.py` reports a body sentence that names a count or an account as someone's ("by Lang's
count"), reports speech in the past ("she said", "he recalled", "told her judges"), speaks of historians or
says "according to".

A map or a book of the time is a thing of the story and keeps its name: "the map of Cresques", "his last chapter
breaks off in the middle of a sentence".

## Language

The English and every translation follow `node_modules/@openbooknetwork/kitap/writing/README.md`, and a
translation also follows that folder's file for its language, such as `tr.md`.

The English tells history in the present tense: "In January 1348 the plague reaches Pisa." No body mixes the
present with the past: what came before the page's event is told in the present perfect or with its date, "Paris
has been English since 1420", and "Who says it" above keeps the reports that pull a body into the past out of
it. A quote keeps its own tense.

A person or a place takes the form `content/<story>/.plan/names.yaml` gives it for the year of the page.

## Marks

An English text uses one form of each mark, and `story/marks.py` holds every task that writes one to it: page
texts, titles, map labels, cards, captions and glossary entries. Another language has marks of its own, and this is
not its rule.

- **Straight** apostrophes and quotes, `'` and `"`, also inside a quotation.
- **The en dash** closed up between two words or figures, `Albert–Bapaume`, `1914–1915`, or with spaces in a span of
  dates, `October – December 1348`. Never as a break in a sentence.
- **No em dash and no ellipsis**, but inside a quotation whose source has it: `—`, `…`, never `--` or `...`.
- **One space** between words. A no-break space stands only between a figure and its unit.

## Notes

**Nobody who reports a thing is named outside a page's notes.** This holds for a modern historian, a chronicler
or an ancient writer as the giver of a fact (Arrian, Doukas, Monstrelet), an official history, a museum, a website
and Wikipedia. It holds for a body, a battle card (strength, casualties, result, date), a marker's label or note,
a tally, a route's or a zone's name, an image's caption and a glossary entry. An asterisk marks the figure or the
sentence, and the page's note names who gives it. The doubt stays where the reader sees it: "about", "or", "by one
account", "it is disputed". A doubt is never dropped with the name.

What stays outside the notes: a person of the time who acts in the event (Doukas as envoy, Alençon as commander),
a work of the time as a thing of the story ("his chronicle breaks off in 1348"), and in a caption the maker or the
book a picture comes from. Image credits, the `sources` of a page and the plans under `.plan/` keep their names:
a plan writes "Badsey: about 20,000", since the plan is where the proof is kept.

A page has a note where its text would confuse a reader without it, a quote whose moment the body cannot give or a
word of the time the sentence has no room to explain, and where it names who gives a sentence marked with an
asterisk. A note has 25 words at most, and a page has two notes at most. Most pages have none.

The body marks the sentence with an escaped marker, `\*` and then `\*\*`: without the backslash Markdown reads
the marker as italics. After the body comes the heading `### Notes`, with one paragraph per note that starts
with its marker:

```
Her mother teaches her to sew and spin so well that she "feared no woman in Rouen".\*

### Notes

\* Her own words to her judges at Rouen in 1431.
```

A quote keeps its words, and its giver goes into the note unless that person acts in the event. The note names an
author as the sources list does: by the last name, or the first and last where two share one. A name is written
out, never as initials: "National Army Museum", not "NAM".

- **A note names somebody.** "Modern historians." tells the reader nothing: the body says "by modern estimates", and
  the sentence gets no asterisk.
- **Where one writer gives most of a page**, one note at the first such sentence says so: "Arrian, here and below,
  where no other is named."
- **The body may say what kind of witness speaks**, where it matters: "by a crusader's count", "by the account of his
  enemy's court". Only the name goes into the note.

### The note of a battle card

A battle card names no author. Its figure ends with a plain `*`, and the authors go into one note in the text of
the page that shows the card (`battle: <battle id>` in its `page.yaml`). The section writer writes that note, from
the card's plan, which keeps each figure's author.

```yaml
strength: "Over 2,000 guns; 342 Mark V tanks and 72 Whippets, or almost 600 tanks*"
casualties: "About 20,000 British for the battle*"
```

```
### Notes

\* Figures: Badsey; Wikipedia for the 600 tanks and the second count of the German divisions.
```

- **One note for the whole card**, however many figures carry the asterisk. It opens with "Figures:", and comes on
  top of the page's two other notes. It has 60 words at most, and most cards need under 25.
- **Each giver is tied to its figure** where there are two or more: "Bean for the 130,000". Never "in order: Bean;
  Falls; Bean", which no reader can match to the card.
- **Two accounts of one figure** stand side by side with "or": "About 239,000, or 303,450 from 21 March to 4
  April*". What a figure counts stays on the card.
- **A figure the plan gives no author** gets no asterisk.
- **The card's note takes the first marker**, `\*`, and the body's notes take the next ones, `\*\*` and
  `\*\*\*`.

A marker's label or note on the map has no room for a note: it drops the name and keeps "about".

`story/validators/rules_lint.py` reports a note over its limit, a note too many, a card's note "in order" and a card
figure that names its author. `story/validators/card_guard.py` reports a card that names an author of its plan, a
figure of an author without its `*`, and an author missing from the notes of the page that shows the card.

## Places in the text

A page's text links each place its markers show the first time it names it, in every language:
`[Gelibolu’ya](@gallipoli)`. The link text is the word as the text writes it, with its Turkish suffix, and the id is
one of the page's `markers`. On a battle plan page the commanders the text names link to their units' markers.
`./node_modules/.bin/harita check <story> --places` lists, per text file, the markers whose label the text names
without a link.

## Across pages

A page tells its own event. An event another page tells gets one clause and the reader moves on. No text points at
another page or chapter: "Only the story" above.

## The story moves forward

The book tells history as a story, and the reader meets it page by page. Each page tells what happens next, in its
own moment.

- **No page tells what a later page tells.** No result, death or fall before its page comes, and no "would later",
  "was to prove" or "never again". A page may say what is at stake, or what a side fears or hopes, where the sources
  give it.
- **No page goes back.** A page does not tell again what the reader has read. An earlier event a page needs gets one
  clause.
- **It holds for all of a page.** The title, the map, the images and their captions keep to the page's moment too:
  no retreat drawn before the battle, no picture of the aftermath on the eve, no title that names the end.
- **The card is a summary.** A battle's card keeps its result and its figures: the reader opens it on purpose.

### A battle with phase pages

The page that holds the card of a battle with phase pages leads into the battle and stops where the fighting
starts: why the armies meet there, who leads them, how many they are, and what hangs on the day. Its map is drawn
as "Battle plans" in `agents/pages.md` says.

- The first phase page opens where the lead page stops. Where the lines or the first moves are the first phase's, the
  lead page leaves them to it. The lead page names no day after the day its first phase page opens, and tells no
  fighting of the battle from the days before it.
- Each phase page tells only its phase, forward from the one before.
- The last phase page tells how the battle ends: who holds the field, who falls back, and the losses the sources
  give. What follows goes on that page or the page after it.

A battle with a card alone has no phase pages: its page tells the whole battle, from the start to the end.
