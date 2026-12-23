"""The lead page of a battle with phase pages, the page that holds its card, tells nothing that happens after the
day its first phase page opens: `agents/text.md`, A battle with phase pages. This reads the dates the plan's prose
names for such a page, its `tells` in pages.yaml and its `account` in text.yaml, and gives a line for each date more
than a day after that opening. It also reads the other side: a battle its plan dates from more than a day before
that opening, with no `prelude`, has days of its own that no phase page holds. The check of `write-battle-plan` and
`story.validators.plan_check` both read it."""

import datetime
import re

MONTHS = ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
          "November", "December")
PARTS = {"early": 1, "mid": 15, "late": 21}
GRACE = 1  # days: sources differ by a day on an opening, an order names the morning after, a night has two dates

_MONTH = "|".join(MONTHS)
_DAY = r"[0-3]?[0-9](?:st|nd|rd|th)?"
_DAYS = re.compile(rf"(?<![0-9.,:])({_DAY}(?:(?:\s*[–—/-]\s*|\s+(?:and|to|or)\s+|,\s*){_DAY})*)\s+({_MONTH})\b"
                   rf"(?:,?\s+([0-9]{{4}})\b)?")
_PART = re.compile(rf"\b({'|'.join(PARTS)})[-\s]({_MONTH})\b(?:,?\s+([0-9]{{4}})\b)?", re.IGNORECASE)
_MONTH_YEAR = re.compile(rf"(?<![0-9]\s)(?<![0-9]\s\s)(?<![-\w])({_MONTH})\s+([0-9]{{4}})\b")
YEARS = 50  # four digits after a month are its year only this near to the limit: "On 5 May 1200 men fell"
_WHEN = re.compile(r"([0-9]{4})-([0-9]{2})-([0-9]{2})\Z")


def day_of(when):
    """The day a `when` names, or None where it holds no day or is a year BC."""
    when = when.isoformat() if isinstance(when, (datetime.date, datetime.datetime)) else when
    m = _WHEN.match(when[:10]) if isinstance(when, str) else None
    try:
        return datetime.date(int(m[1]), int(m[2]), int(m[3])) if m else None
    except ValueError:
        return None


def _date(year, month, day, near):
    """The date of a day and a month: of the year given, or else of the year that puts it nearest to `near`."""
    year = year if year and abs(int(year) - near.year) <= YEARS else None
    years = [int(year)] if year else [near.year - 1, near.year, near.year + 1]
    found = []
    for y in years:
        try:
            found.append(datetime.date(y, month, day))
        except ValueError:
            pass
    return min(found, key=lambda d: abs((d - near).days)) if found else None


def named_days(text, near):
    """Each date a text names, with the words that name it, in the text's order: a day and a month ("5 May"), days
    that share a month ("8–13 May", "24 and 25 May", "the night of 16/17 May"), each of them, and a part of a month
    ("mid-October") and a month with its year ("April 1917"), as its first day. A month alone and a bare year are not
    read."""
    found = []
    for m in _DAYS.finditer(text):
        month = MONTHS.index(m[2]) + 1
        for day in re.findall(r"[0-9]+", m[1]):
            found.append((m.start(), _date(m[3], month, int(day), near), m[0]))
    for m in _PART.finditer(text):
        if m[2][0].isupper():  # "mid-may" is no month
            month = MONTHS.index(m[2]) + 1
            found.append((m.start(), _date(m[3], month, PARTS[m[1].lower()], near), m[0]))
    for m in _MONTH_YEAR.finditer(text):
        if abs(int(m[2]) - near.year) <= YEARS and not any(at <= m.start() < at + len(words) for at, _, words in found):
            found.append((m.start(), _date(m[2], MONTHS.index(m[1]) + 1, 1, near), m[0]))
    return [(date, " ".join(words.split())) for _, date, words in sorted(found, key=lambda f: f[0]) if date]


def first_day(text, near):
    """The earliest day a text names by a day and a month, with the words that name it, or None. A month alone, a
    part of a month and a month with its year name no day here: "September 1916" is not 1 September. What stands in
    brackets is not read, such as the day by another calendar, and a day with no year takes the next year the text
    names: "3 January – 20 December 1916"."""
    text = re.sub(r"\([^)]*\)", " ", text) if isinstance(text, str) else ""
    found = []
    for m in _DAYS.finditer(text):
        month = MONTHS.index(m[2]) + 1
        after = re.search(r"\b[0-9]{4}\b", text[m.end():])
        year = m[3] or (after[0] if after else None)
        for day in re.findall(r"[0-9]+", m[1]):
            try:
                date = datetime.date(int(year), month, int(day)) if year else _date(None, month, int(day), near)
            except ValueError:
                date = None
            if date:
                found.append((date, " ".join(m[0].split())))
    return min(found, key=lambda f: f[0]) if found else None


def opens(page):
    """The day a phase page opens, or None: the earlier of its `when` and the first day its `date` names. The `when`
    of a phase that runs for weeks may be its last day."""
    when = day_of(page.get("when"))
    first = first_day(page.get("date"), when) if when else None
    return min(when, first[0]) if first else when


def _account(accounts, page):
    return accounts.get(page.get("id")) if isinstance(page.get("id"), str) else None


def _from(page):
    """The day a lead page opens, or the first day of its month where its `when` names a month alone."""
    when = page.get("when")
    when = when.isoformat() if isinstance(when, (datetime.date, datetime.datetime)) else when
    month = re.match(r"([0-9]{4})-([0-9]{2})\Z", when) if isinstance(when, str) else None
    try:
        return datetime.date(int(month[1]), int(month[2]), 1) if month else opens(page)
    except ValueError:
        return None


def _lead_of(pages, battle):
    return next((p for p in pages if any(isinstance(b, dict) and b.get("id") == battle
                                         for b in (p.get("battles") if isinstance(p.get("battles"), list) else []))),
                None)


def early(pages, accounts, battle, date, prelude=None):
    """A line where days before a battle's first phase opens may hold its fighting and the plan gives no `prelude`:
    the plan dates the battle from more than a day before that opening, or the lead page names such days, from the
    day the lead page or the battle's `date` opens. No phase page holds those days, so only the lead page can tell
    them. `date` and `prelude` are the plan's own."""
    if isinstance(prelude, str) and len(prelude.split()) > 2:
        return []
    pages = [p for p in pages if isinstance(p, dict)]
    first = next((p for p in pages if p.get("phase_of") == battle), None)
    start = opens(first) if first else None
    if not start:
        return []
    lead = _lead_of(pages, battle)
    dated = first_day(date, start)
    gap = dated and (start - dated[0]).days > GRACE
    since = min([d for d in (dated[0] if dated else None, _from(lead) if lead else None) if d], default=None)
    told = {}
    for text in (lead.get("tells"), _account(accounts, lead)) if lead and since else ():
        for day, words in named_days(text, start) if isinstance(text, str) else []:
            if since <= day and (start - day).days > GRACE:
                told.setdefault(words, None)
    if not gap and not told:
        return []
    tells = ", ".join(f'"{w}"' for w in told)
    mend = ("say what those days hold in the plan's `prelude`, or where they hold fighting of the battle open its "
            "first phase with it")
    if gap:
        tells = f", and its lead page `{lead.get('id')}` tells {tells} of those days" if told else ""
        return [f"the battle `{battle}` is dated from \"{dated[1]}\", {(start - dated[0]).days} days before its first "
                f"phase `{first.get('id')}` opens on {start.isoformat()}{tells}: {mend}"]
    return [f"the lead page `{lead.get('id')}` of the battle `{battle}` tells {tells}, before its first phase "
            f"`{first.get('id')}` opens on {start.isoformat()}: {mend}"]


def late(pages, accounts, battle=None):
    """A line for each date a lead page tells after its first phase opens, for every battle with phases or for one.
    `pages` are the mappings of a section's pages.yaml in order, and `accounts` each page's `account` by its id."""
    pages = [p for p in pages if isinstance(p, dict)]
    lines = []
    for page in pages:
        limits = []
        for b in page.get("battles") if isinstance(page.get("battles"), list) else []:
            if not isinstance(b, dict) or b.get("phases") not in (True, "true") or not isinstance(b.get("id"), str) \
                    or battle not in (None, b.get("id")):
                continue
            first = next((p for p in pages if p.get("phase_of") == b.get("id")), None)
            limit = opens(first) if first else None
            if limit:
                limits.append((limit, first.get("id")))
        if not limits:
            continue
        limit, phase = min(limits, key=lambda found: found[0])
        told = {}
        for text in (page.get("tells"), _account(accounts, page)):
            for date, words in named_days(text, limit) if isinstance(text, str) else []:
                if (date - limit).days > GRACE:
                    told.setdefault(words, None)
        lines += [f"the lead page `{page.get('id')}` tells \"{words}\", after its first phase `{phase}` opens on "
                  f"{limit.isoformat()}" for words in told]
    return lines


def accounts_of(text):
    """Each page's `account` by its id, from what text.yaml holds."""
    pages = text.get("pages") if isinstance(text, dict) else None
    return {ident: entry["account"] for ident, entry in pages.items()
            if isinstance(entry, dict) and isinstance(entry.get("account"), str)} if isinstance(pages, dict) else {}
