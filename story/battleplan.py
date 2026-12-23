"""The plan of one battle with phases, `battles/<battle id>.yaml` in its section's folder of the plan, in the form
of `scripts/plan-schemas/battle.schema.json`, with its phase pages in the section's `pages.yaml` and its card in
`content/<story>/shared/battles/<battle id>/battle.yaml`."""

from story.cards import parties
from story.disk import read_json_yaml
from story.reviews import digest
from story.rulings import Rulings

from story.fullplan import about, card_lacks, schema_lacks
from story.leadpage import accounts_of, early, late


class BattlePlan:
    """The plan of one battle. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, page_list, battle):
        self.story, self.list, self.battle = story, page_list, battle
        self.file = page_list.folder / "battles" / f"{battle}.yaml"

    def card(self):
        return self.story / "shared" / "battles" / self.battle / "battle.yaml"

    def fingerprint(self):
        """The fingerprint of the battle's plan: its file, its ground, its card, and its phase pages in the section's
        pages.yaml."""
        data, _ = read_json_yaml(self.list.file) if self.list.file.is_file() else (None, None)
        own = [p for p in data if isinstance(p, dict) and p.get("phase_of") == self.battle] \
            if isinstance(data, list) else []
        ground = self.file.with_name(f"{self.battle}-ground.geojson")
        return digest(own, [self.file, ground, self.card()])

    @property
    def phased(self):
        """True while the section's page list gives the battle phases, and no ruling `no-phases` takes them off."""
        listed = any(b.get("id") == self.battle and b.get("phases") in (True, "true") for b in self.list.battles)
        return listed and not Rulings(self.story).no_phases(self.battle)

    def phase_page_lacks(self):
        """What the battle's phase pages lack against the schema of a page list."""
        data, problem = read_json_yaml(self.list.file)
        if problem or not isinstance(data, list):
            return []
        own = [page for page in data if isinstance(page, dict) and page.get("phase_of") == self.battle]
        return [lack.replace("pages.yaml", "pages.yaml, a phase page", 1) for lack in schema_lacks("pages", own)]

    def lead_lacks(self):
        """Each date the battle's lead page tells after its first phase opens, a line each, and a line where days
        before that opening may hold the battle's fighting and the plan gives no `prelude`. The check of the plan's
        own task reads it, and the build does not: a story planned before the rule keeps its plan whole."""
        if not self.phased:
            return []
        text, problem = read_json_yaml(self.list.folder / "text.yaml") \
            if (self.list.folder / "text.yaml").is_file() else (None, None)
        accounts = {} if problem else accounts_of(text)
        plan, problem = read_json_yaml(self.file) if self.file.is_file() else (None, None)
        plan = plan if isinstance(plan, dict) and not problem else {}
        return late(self.list.pages, accounts, self.battle) \
            + early(self.list.pages, accounts, self.battle, plan.get("date"), plan.get("prelude"))

    def lacks(self, list_lacks, ids, design):
        """What the plan lacks, a line each: nothing where it is whole, or where the battle has no phases any more.
        `list_lacks` is what the page list lacks, of which the lines about the battle's phase pages are its own."""
        if not self.phased:
            return []
        pages = self.list.pages
        own_pages = [page.get("id") for page in pages if page.get("phase_of") == self.battle]
        lacks = about(list_lacks, set(own_pages))
        lacks += self.phase_page_lacks()
        if not self.file.is_file():
            return [*lacks, f"battles/{self.battle}.yaml is not written"]
        plan, problem = read_json_yaml(self.file)
        if problem:
            return [*lacks, f"battles/{self.battle}.yaml is no YAML, {problem}"]
        found = schema_lacks("battle", plan)
        if found:
            return lacks + [lack.replace("battle.yaml", f"battles/{self.battle}.yaml", 1) for lack in found]
        if plan["id"] != self.battle:
            lacks.append(f"battles/{self.battle}.yaml: the id `{self.battle}`")
        if [phase["page"] for phase in plan["phases"]] != own_pages:
            lacks.append("its `phases`, a phase for each phase page of pages.yaml in their order, and no others")
        cited = [claim for source in plan["sources"] for claim in source.get("claims") or []]
        cited += [unit["claim"] for side in plan["sides"] for unit in side["units"] if "claim" in unit]
        cited += [move["claim"] for phase in plan["phases"] for move in phase.get("moves") or [] if "claim" in move]
        lacks += [f"a claim of the story for the id {claim}" for claim in dict.fromkeys(cited) if claim not in ids]
        families = {f.get("id") for f in design.get("families") or [] if isinstance(f, dict)}
        aliases = {a for f in design.get("families") or [] if isinstance(f, dict) for a in f.get("aliases") or []}
        used = [side["family"] for side in plan["sides"]]
        used += [party["family"] for _, party in parties(plan["card"]["sides"])]
        known = families | aliases
        lacks += [f"a family or an alias of the map design, not `{f}`" for f in dict.fromkeys(used) if f not in known]
        return lacks + card_lacks(self.story, self.battle, design, plan["card"]["sides"], plan["name"],
                                  plan["date"])
