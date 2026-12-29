# Translator, this book's rules

The name keys of step 2 are the markers, zones, routes and labels of the story, and the names and sides of its
battles. A battle's strings sit in its folder's catalogue, which the command of step 1 lists. Step 4 also fills each
battle's strengths and casualties.

A person, place or state of `content/<story>/.plan/names.md` takes its form from `i18n/names/<lang>.yaml`. Report a
name with no entry there, and the `name-finder` looks it up.

## Marker labels and commanders

No catalogue lists a marker's label or a battle's commander until the key holds a value, and the page shows the
English until then. They are name keys of step 2 all the same:

    uv run python -m story.tools.name_keys <story> <lang>

It prints each key your language does not hold yet, with its catalogue file and its English text. Give every one its
form in your language, the form `i18n/names/<lang>.yaml` gives where the label names a person, place or state. A
language of another script fills them all. A language of the Latin script fills those whose form differs from the
English, as Marseille is Marsilya in Turkish and Napoleon is Napolyon. Write each key at the end of its file as
`key: "value"`, then run `harita i18n <lang> --story <story>`, which moves it under its heading.

Run it for an update too, beside the list of what is stale. That list leaves out a commander with no translation yet,
and a commander who moved into a force of his side has none under his new key.

## Marker notes

A marker's note is short in English, and it is a whole thought all the same. Your note says all of it: who acts, the
verb, and each detail. "Orders the retreat at 2:30 pm" is not "Retreat at 2:30 pm", and "the allied centre" is not
"the centre". Every language cut these down in this book's first full translation. Ruled on 7 December 2026.

## Names of the story's years

Ruled on 7 December 2026.

- A place takes the name it had in the story's years, in your language's form, and not today's name: Tilsit, Pressburg,
  Danzig, Königsberg, Eylau, Ceylon, and not Sovetsk, Bratislava, Gdańsk, Kaliningrad, Bagrationovsk, Sri Lanka. A
  treaty or a battle named after the place takes the same name.
- A place takes its short name, and not a long official one: Frankfurt, Talavera, Vitoria.
- A person takes the name or the title of the story's years, and not a later one: Bernadotte until 1810, the Duke of
  Chartres, the King of Rome.
- Where `i18n/names/<lang>.yaml` gives today's name, a long form, a later title, or another person or place of the
  same name, that entry is a fault. Do not follow it, and report it.

## Turkish

Turkish is written in the alphabet a reader uses today, with no scholarly marks. The owner ruled this on
7 December 2026, and it comes before the form of any source.

- A name takes no circumflex, and no mark for ayn or hamza, whatever the source prints. This holds for a person,
  a place, a state, a dynasty, an office and a title: Şah İsmail, Safevi, Piri Reis, Mercidabık, Ridaniye,
  Hersekzade, Alaüddevle, Manoğulları. Not İsmâil, Safevî, Pîrî, Mercidâbık, Ma‘noğulları.
- Where the scholarly name of a place is one a reader does not know, the form is the one on a Turkish map today:
  Gize and not Cîze, Kahire Kalesi and not Kal‘atülcebel, Reşit, El Ariş, Muradiye.
- A common word keeps the circumflex where TDK writes it, as the older stories do: hâlâ, ordugâh, dâhil, hikâye.
- A dynasty's name in -oğulları takes its suffix directly, as any plural does: Dulkadıroğullarına,
  Ramazanoğullarının.

The name finder writes `i18n/names/tr.yaml` by these rules, so a form there already follows them.

## Persian

Ruled on 7 December 2026.

- A name takes no short vowel mark (zebar, zir, pish), whatever the source prints: بایلن and ابرو, not بایلِن and
  اِبرو. Persian in print does not write the marks, and the older stories do not.

The name finder writes `i18n/names/fa.yaml` by this rule. A quote stays as its source prints it, and the names check
reads past the marks of a quote.

## Hindi

"To cover" a retreat, a flank or a crossing is not ढकना, which covers a thing with a cloth. Say what the troops
do: they guard it, shield it or hold the enemy off it. Ruled on 7 December 2026, after a review found the copied
form eight times in one story.

## Russian

A label does not end in a participle set off by a comma, as in «Колонна Лузиньяна, разгромленная». Put the
participle before its noun, or make it a verb: «Разгромленная колонна Лузиньяна». Ruled on 7 December 2026, after a
review found the form about a dozen times in one story.

A date that stands alone takes no «год», «года» or «гг.». This is the modern style, and the owner ruled it on
29 December 2026 for every Russian text.

- It holds for the titles of a story, a group and a page, for the date line of a page and of a battle, and for a date
  set off at the end of a label or a caption: «Верден и Сомма, 1916», «Западный фронт, 1918: последние наступления и
  перемирие», «Август 1914 — март 1915», «Город берут немцы, 25 июля 1917».
- The word stays where the date is part of a phrase, after a preposition or a noun: «в 1917 году», «с мая 1915 года»,
  «в ночь на 25 августа 1914 года», «начало октября 1914 года», «Армии 1914 года». So the text of a page keeps it.

## French

A range of dates or hours takes both its words: «du 27 octobre au 2 décembre», «d’avril à août», «de 6 h à 10 h»,
never «27 octobre au 2 décembre». The English "by 10 pm" is «avant 22 h», not «vers» or «à». Ruled on 7 December
2026, after a review found the bare range about 125 times in one story.

## Japanese

A line of battle is 戦列, or 線 in a compound. 列 alone is a rank of men, so "two lines of infantry" is
歩兵の二つの戦列 and not 2列の歩兵. Ruled on 7 December 2026, after a review found the fault twice in one story.

## Korean

An army named after the land it serves in is that land's 방면군: the Army of Portugal is 포르투갈 방면군, the Army
of Poland is 폴란드 방면군. 포르투갈군 means Portuguese troops. The French Guard is 친위대 in all its parts, 고참
친위대, 중견 친위대 and 청년 친위대, and 근위대 is the Guard of another state. Ruled on 7 December 2026, after a
review found both faults many times in one story.
