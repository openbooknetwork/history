"""The map of a story as it is designed, `.plan/map-design.yaml`: the box it shows, the families of colour, and
the zones each section's maps draw. The cartographer, the coordinators and the battle agents take a family and a
zone from it.

    extent: [-5.5, 42, 8.5, 51.5]        # west, south, east, north
    land: ["France", "Belgium"]          # the countries the zones are clipped to
    countries: ["France", "Belgium", "Spain"]   # the countries drawn with their borders
    max_zoom: 16                         # left out where the story needs no more than the book's own
    smoothing: 4                         # passes of smoothing, left out likewise
    families:
      - id: english
        state: "The kingdom of England and the lands held in France for Henry V and Henry VI."
        priority: 0                      # a zone loses the land of the zones of a lower number on its page
        color: "#3d7a2a"
        color_dark: "#7cc160"
        pattern: hatch                   # hatch, cross or dots, left out for a plain fill
        opacity: 0.6                     # left out for the book's own
        aliases: ["england"]             # other names a battle card may give the family
        holds_land: false                # for a name drawn over land another family holds, left out for every other
        sections: ["010", "020", "030"]  # the sections whose maps use the family
    zones:
      - id: english-normandy-1420
        family: english
        land: "Normandy, with the towns the English held by 1420."
        years: "1420 to 1449"
        basis: "By provinces and towns, with no line: the conquest of 1417 to 1419."
        claims: ["010.31", "010.33"]     # the claims it rests on
        reconstruction: true             # where no source gives the line and the zone is inferred
        shared: normandy-1420            # a zone of content/shared/zones/ that covers the same land, where one does
        sections: ["010", "020"]
        pages: { "020": ["the-voices"] } # where a section uses the zone on some of its pages only
      - id: english-normandy-1429
        same_as: english-normandy-1420   # the same land under another id, in place of land and basis
        years: "1429"                    # its own years and claims, where they differ
        family: english
        sections: ["030"]
    tally: { label: "Dead", note: "The dead of each battle, by author." }   # where the story counts page by page
    notes: "How the zones fit, and the reasons for the box."
    read:                                # for each section, what stands for what its claims said when read
      "010": 3f9a...

The file is read with every value as text.
"""

import re

from story.disk import read_text_yaml, tally, text
from story.reviews import digest


NAME = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
COLOUR = re.compile(r"#[0-9a-fA-F]{6}")
PATTERNS = ("hatch", "cross", "dots")
WHOLE_NUMBER = re.compile(r"[0-9]+")
# What the review of the design reads (check-design): who holds which land, and when. A colour, a priority, the
# `sections` and `pages` a zone is given to, the box and `read` stay out, so a change of them asks for no review.
# `read` is left out since the reviewed claims files already say which claims the design was held against.
FAMILY_FACTS = ("id", "state", "holds_land")
ZONE_FACTS = ("id", "family", "land", "years", "stands", "basis", "claims", "same_as", "reconstruction")


def number(value):
    """A value as a number, or nothing where it is none."""
    try:
        return float(value) if isinstance(value, str) else None
    except ValueError:
        return None


def texts(value, least=1):
    return isinstance(value, list) and len(value) >= least and all(text(item) for item in value)


def engine_tally(tally):
    """The tally with its `digits` as numbers: `read` gives every value as text, which the engine refuses there."""
    if "figures" not in tally:
        return dict(tally)
    return {"figures": [one | {"digits": int(one["digits"])} if "digits" in one else dict(one)
                        for one in tally["figures"]]}


class MapDesign:
    """The map design of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.file = story / ".plan" / "map-design.yaml"
        self.shared = story.parent / "shared" / "zones"

    def story_fields(self):
        """The fields of `story.yaml` the map engine reads, as the design gives them, with numbers as numbers."""
        data, _ = self.read()
        data = data if isinstance(data, dict) else {}
        fields = {"extent": [float(value) for value in data.get("extent") or []]}
        fields |= {part: list(data[part]) for part in ("land", "countries") if part in data}
        fields |= {part: int(data[part]) for part in ("smoothing", "max_zoom") if part in data}
        families = {}
        for family in data.get("families") or []:
            entry = {"priority": int(family["priority"]), "color": family["color"], "color_dark": family["color_dark"]}
            entry |= {"pattern": family["pattern"]} if "pattern" in family else {}
            entry |= {"opacity": float(family["opacity"])} if "opacity" in family else {}
            entry |= {"aliases": list(family["aliases"])} if "aliases" in family else {}
            families[family["id"]] = entry
        tally = data.get("tally")
        return fields | {"families": families} | ({"tally": engine_tally(tally)} if isinstance(tally, dict) else {})

    def read(self):
        """The file as it parses, with every value as text, and what stops it from parsing."""
        return read_text_yaml(self.file)

    def fingerprint(self):
        """The fingerprint of the map architect's work as its review reads it: FAMILY_FACTS of each family and
        ZONE_FACTS of each zone. A file that does not parse into the two lists gives the fingerprint of its text, so
        that it still changes with the file. Winslow asks for it at every check, so it never raises."""
        if not self.file.is_file():
            return digest(parts=None)
        data, problem = self.read()
        families, zones = (data.get("families"), data.get("zones")) if isinstance(data, dict) else (None, None)
        if problem or not (isinstance(families, list) and isinstance(zones, list)):
            return digest(parts=self.file.read_text(errors="replace"))

        def facts(entries, parts):
            return [{part: entry[part] for part in parts if part in entry} if isinstance(entry, dict) else entry
                    for entry in entries]

        return digest(parts={"families": facts(families, FAMILY_FACTS), "zones": facts(zones, ZONE_FACTS)})

    def top_lacks(self, data):
        lacks = []
        extent = data.get("extent")
        box = [number(value) for value in extent] if isinstance(extent, list) and len(extent) == 4 else []
        whole = len(box) == 4 and None not in box and -180 <= box[0] < box[2] <= 180 and -90 <= box[1] < box[3] <= 90
        if not whole:
            lacks.append("`extent` as west, south, east, north, in degrees")
        lacks += [f"`{part}`, a list of countries" for part in ("land", "countries") if not texts(data.get(part))]
        for part in ("max_zoom", "smoothing"):
            if part in data and not (isinstance(data[part], str) and WHOLE_NUMBER.fullmatch(data[part])):
                lacks.append(f"`{part}` as a whole number")
        zoom = data.get("max_zoom")
        if isinstance(zoom, str) and WHOLE_NUMBER.fullmatch(zoom) and not 11 <= int(zoom) <= 16:
            lacks.append("a `max_zoom` from 11 to 16")
        tally = data.get("tally")
        figures = tally.get("figures", [tally]) if isinstance(tally, dict) else None
        said = isinstance(figures, list) and figures and all(
            isinstance(one, dict) and text(one.get("label")) and text(one.get("note")) for one in figures)
        if "tally" in data and not said:
            lacks.append("`tally` with its `label` and its `note`, or with `figures` that each have them")
        return lacks

    def family_lacks(self, family, sections):
        lacks = [f"its `{part}`" for part in ("state",) if not text(family.get(part))]
        if not (isinstance(family.get("priority"), str) and WHOLE_NUMBER.fullmatch(family["priority"])):
            lacks.append("a `priority` that is a whole number")
        for part in ("color", "color_dark"):
            if not (isinstance(family.get(part), str) and COLOUR.fullmatch(family[part])):
                lacks.append(f"`{part}` as \"#rrggbb\", in quotes")
        if "pattern" in family and family["pattern"] not in PATTERNS:
            lacks.append(f"a `pattern` of {', '.join(PATTERNS)}")
        opacity = number(family.get("opacity"))
        if "opacity" in family and not (opacity is not None and 0.1 <= opacity <= 1):
            lacks.append("an `opacity` from 0.1 to 1")
        if "aliases" in family and not texts(family["aliases"]):
            lacks.append("`aliases` as a list of names")
        named = family.get("sections")
        if not (texts(named) and all(section in sections for section in named)):
            lacks.append("`sections`, the numbers of the sections of the brief that use it")
        return lacks

    def zone_lacks(self, zone, families, zones, sections, ids, pages):
        lacks, family = [], families.get(zone.get("family")) if isinstance(zone.get("family"), str) else None
        if family is None:
            lacks.append("a `family` that is a family of the file")
        named = zone.get("sections")
        of_family = family.get("sections") if family is not None and texts(family.get("sections")) else None
        if not (texts(named) and all(section in sections for section in named)):
            lacks.append("`sections`, the numbers of the sections of the brief that draw it")
        elif of_family is not None and not set(named) <= set(of_family):
            lacks.append("`sections` that are sections of its family")
        claims = zone.get("claims")
        known = isinstance(claims, list) and all(isinstance(claim, str) and claim in ids for claim in claims)
        if "same_as" in zone:
            same = zones.get(zone["same_as"]) if isinstance(zone["same_as"], str) else None
            if not (same is not None and "same_as" not in same and same.get("family") == zone.get("family")):
                lacks.append("a `same_as` that is a zone of its family with its own `land`")
            if "land" in zone or "basis" in zone:
                lacks.append("no `land` and no `basis` beside `same_as`, which gives them")
            if "claims" in zone and not known:
                lacks.append("`claims`, a list of ids of claims of the story")
            if "years" in zone and not text(zone["years"]):
                lacks.append("its `years`")
        else:
            lacks += [f"its `{part}`" for part in ("land", "years", "basis") if not text(zone.get(part))]
            if not known:
                lacks.append("`claims`, a list of ids of claims of the story, or [] for a reconstruction")
            elif not claims and zone.get("reconstruction") != "true":
                lacks.append("a claim it rests on, or `reconstruction: true` where no source gives its line")
        if "reconstruction" in zone and zone["reconstruction"] not in ("true", "false"):
            lacks.append("`reconstruction` as true or false")
        shared = zone.get("shared")
        folder = isinstance(shared, str) and NAME.fullmatch(shared) and (self.shared / shared).is_dir()
        if "shared" in zone and not folder:
            lacks.append("a `shared` that is a folder of content/shared/zones/")
        some = zone.get("pages")
        whole = isinstance(some, dict) and all(
            section in (named if texts(named) else []) and texts(ids_) and set(ids_) <= set(pages.get(section, []))
            for section, ids_ in some.items()
        )
        if "pages" in zone and not whole:
            lacks.append("`pages` as its sections, each with pages of that section's list")
        return lacks

    def lacks(self, ids, said, pages):
        """What the design lacks, a line each: nothing where it is whole. `ids` are the ids of every claim of the
        story, `said` gives for each section what stands for what its claims say now, and `pages` the page ids of
        each section."""
        if not self.file.is_file():
            return ["map-design.yaml is not written"]
        data, problem = self.read()
        if problem:
            return [f"map-design.yaml is no YAML, {problem}"]
        if not isinstance(data, dict):
            return ["map-design.yaml: `extent`, `land`, `countries`, `families`, `zones` and `read`"]
        read = data.get("read") if isinstance(data.get("read"), dict) else {}
        changed = ", ".join(section for section, value in said.items() if read.get(section) != value)
        stale = f"`read` for the sections {changed}: their claims are not the ones the design was read from"
        lacks = ([stale] if changed else []) + self.top_lacks(data)

        def named(entries):
            """The entries that are mappings with an id in its form, by id, and whether every entry is one."""
            good = [entry for entry in entries if isinstance(entry, dict) and isinstance(entry.get("id"), str)]
            good = [entry for entry in good if NAME.fullmatch(entry["id"])]
            return {entry["id"]: entry for entry in good}, len(good) == len(entries), [entry["id"] for entry in good]

        families, zones = data.get("families"), data.get("zones")
        if not (isinstance(families, list) and families):
            return [*lacks, "the list `families`"]
        if not isinstance(zones, list) or not zones:
            return [*lacks, "the list `zones`"]
        by_family, whole, family_ids = named(families)
        by_zone, whole_zones, zone_ids = named(zones)
        if not (whole and whole_zones):
            lacks.append("a mapping with an `id` in lower case with hyphens for each family and each zone")
        for kind, each in (("family", family_ids), ("zone", zone_ids)):
            twice = [name for name in dict.fromkeys(each) if each.count(name) > 1]
            lacks += [f"{kind} `{name}`: one only with this id" for name in twice]
        for name, family in by_family.items():
            lacks += [f"family `{name}`: {lack}" for lack in self.family_lacks(family, said)]
        for name, zone in by_zone.items():
            each = self.zone_lacks(zone, by_family, by_zone, said, ids, pages)
            lacks += [f"zone `{name}`: {lack}" for lack in each]
        aliases = [alias for family in by_family.values() for alias in family.get("aliases") or [] if text(alias)]
        taken = [alias for alias in dict.fromkeys(aliases) if aliases.count(alias) > 1 or alias in by_family]
        lacks += [f"the alias `{alias}` for one family only, and no family's id" for alias in taken]
        lists = [family["sections"] for family in by_family.values() if texts(family.get("sections"))]
        used = {section for sections in lists for section in sections}
        lacks += [f"a family for the section {section}" for section in said if section not in used]
        return lacks


def in_short(lacks):
    """What is lacking in a line: each kind of gap once, with how many families, zones or sections have it."""
    return tally(
        lacks, (r"^(family|zone) `[^`]*`", r"\1"), (r"(?<=the alias) `[^`]*`|(?<=for the section) [0-9]{3}", "")
    )
