"""The texts of one section as its writer writes them: `text/en.md` in the folder of each page of the plan that is no
phase page. The phase pages' texts are the battle implementor's."""

from .disk import read_json_yaml
from .maps import SectionMaps, run
from .reviews import digest
from .validators.names_check import NamesFileError, names_check
from .validators.rules_lint import lint


class SectionTexts:
    """The texts of one section. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, page_list):
        self.story, self.list = story, page_list
        self.maps = SectionMaps(story, page_list)

    def fingerprint(self):
        """The fingerprint of the writer's work: `text/en.md` of each page that is no phase page, the `sources` of
        its page.yaml, and the card of each battle with a card alone."""
        parts, paths = {}, []
        for page in (p for p in self.maps.pages() if isinstance(p.get("id"), str)):
            folder = self.maps.page_folder(page["id"])
            if folder is None:
                continue
            data, _ = read_json_yaml(folder / "page.yaml") if (folder / "page.yaml").is_file() else (None, None)
            parts[page["id"]] = data.get("sources") if isinstance(data, dict) else None
            paths.append(folder / "text" / "en.md")
        battles = self.maps.plan("battles.yaml")
        paths += [self.story / "shared" / "battles" / str(b.get("id")) / "battle.yaml"
                  for b in battles if isinstance(b, dict) and not b.get("phases")] if isinstance(battles, list) else []
        return digest(parts, paths)

    def own(self, line):
        """True for a line about a text of the section that is the writer's: no phase page's."""
        return self.maps.own(line.replace("/text/", "/")) and "/text/" in line

    def lacks(self):
        """What the section's texts lack, a line each: a page whose folder has no text, or an empty one."""
        lacks = []
        for page in self.maps.pages():
            folder = self.maps.page_folder(page["id"])
            text = folder / "text" / "en.md" if folder else None
            if not (text and text.is_file() and text.read_text().strip()):
                lacks.append(f"the page `{page['id']}`: its text, text/en.md")
        return lacks

    def check_lacks(self):
        """What the book's checks find in the section's texts, a line each: the engine's check of its pages and of
        the places a text leaves unlinked, the names check, and the linter."""
        name, number = self.story.name, self.list.number
        ids = [page["id"] for page in self.maps.pages()]
        said, _ = run(["./node_modules/.bin/harita", "check", name, *ids, "--places"])
        lacks = [f"harita check: {line}" for line in said if self.own(line) and not line.startswith("waiting:")]
        # Where a name is first named turns on which sections are written so far: a story-wide question, which
        # no section's writer can settle. The rest of the names check is the section's.
        try:
            lacks += [f"names-check: {line}" for line in names_check(name, [number])
                      if self.own(line) and " is first named in " not in line]
        except (NamesFileError, FileNotFoundError) as error:
            lacks.append(f"names-check: {error}")
        faults, _ = lint(name, [number])
        lacks += [f"rules-lint: {f.get('file')}: {f.get('field')}: {f.get('new') or f.get('old')}"
                  for f in faults if self.own(str(f.get("file")))]
        return lacks
