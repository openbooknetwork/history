# Translator, this book's rules

The name keys of step 2 are the markers, zones, routes and labels of the story, and the names and sides of its
battles. A battle's strings sit in its folder's catalogue, which the command of step 1 lists. Step 4 also fills each
battle's strengths and casualties.

A person, place or state of `content/<story>/.plan/names.md` takes its form from `i18n/names/<lang>.yaml`. Report a
name with no entry there, and the `name-finder` looks it up.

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
