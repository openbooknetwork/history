# Notes of the run

- outline: `story/articles.py` reports an opening of 60 characters or fewer as "(no opening)"; a short Chinese article failed two rounds and was replaced.
- outline: `story.tools.articles` gives map code as the opening of an article that starts with a map block (Korean article on Heartbreak Ridge); passed on its title and its point.
- outline: `find_articles.md` says to run `fetch-articles` at once after the list changes; it fetches only after a `check_tasks`.
- outline: `find-references` waits for the review of the articles, and its task file does not say so.
- outline: a change of the article list while the source reviewer answers undoes the review, and nothing warns of it.
- outline: `write_source_map.md` does not say that the "Battles:" list must start right under its heading.
- outline: `settle_brief.md` does not say which ruling fits a day that stays while another day goes under "could not be confirmed".
- cloud: the first build of the story, before `map-design`, ends with "Cannot convert undefined or null to object": `story.yaml` has no map yet, and `/build-story` asks for that build all the same.
- cloud: git in the container is set to an author "Claude", so the save eeb78390a names an AI as its author, against `AGENTS.md`. `story.tools.save` does not check the author, and `agents/cloud.md` does not say whose name a cloud save carries.
- cloud: git in the container is set to an author "Claude", so the first save, eeb78390a, names an AI as its author against `AGENTS.md`. Later saves set `GIT_AUTHOR_*` and `GIT_COMMITTER_*` to the author of the commits before. `story.tools.save` does not check it.
- cloud: the two notes above on the author are settled: the saves fa861a1a3 and 3a3835f35 carry the author of the earlier commits, and every later one "Claude", as the user allowed.
- plan: the launcher in the background was stopped at the two-hour limit of the cloud session, between two agents. `/build-story` starts it that way; the same session is taken up with `--session`.
- 2027-01-01 the launcher of `build` was stopped at the two-hour limit of background commands (23:50 UTC), after the first round of the reader; resumed with `--session`.
- 2027-01-02 `save --shared` leaves out the files of another story whose zone moved to `content/shared/` under a new id (`korea-pusan-perimeter/north-korea-1950` is now `shared/communist-side-1951`): it knows a moved zone by its old id alone. Saved with `--also` for the two paths.
- 2027-01-02 `names_check` does not read page titles: it let "East Sea" through in the title of wolbisan, which the reader and the story auditor then found.
