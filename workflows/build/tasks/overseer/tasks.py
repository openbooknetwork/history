"""The tasks of the overseer of the build. Each is one for the story."""


from story.claims import Claims, read_from
from story.constraints import BriefAgreed, BriefSliced
from story.imagelist import SectionImages, cover_choices, cover_lack, index_file, index_text, standing
from story.markdown import files
from story.names import Names
from story.reviews import reviewer_passed
from story.task import StoryTask


class ExportPlan(StoryTask):
    """`.plan/research.md` and `.plan/names.md` are made from the claims and names of the plan, as they stand: the
    book's validators read the Markdown. Winslow writes them; nobody edits them."""

    groups = "overseer"
    agent_name = "overseer"
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        # The plan's reviews are records of the plan workflow, so the build rests on the files: whole claims, and
        # names read from the claims as they stand.
        lists = self.page_lists.lists
        unwhole = [p.number for p in lists if Claims(self.story, p.number).lacks(
            [page.get("id") for page in p.pages if "phase_of" not in page])]
        self.block_if(unwhole, f"the claims of {len(unwhole)} sections are not whole")
        said, ids = read_from(self.story, [p.number for p in lists])
        self.block_if(Names(self.story).lacks(ids, said), "the names are not whole, or not read from these claims")
        return True

    def run(self):
        for file, text in files(self.story, self.page_lists).items():
            file.write_text(text)

    def check(self):
        return all(f.is_file() and f.read_text() == text for f, text in files(self.story, self.page_lists).items())


class PlaceImages(StoryTask):
    """The story's image index, `shared/images.yaml`, gives each placeholder its image, once every section's texts,
    battles and images passed their reviews. kitap resolves a name through it, so no producer's file changes and no
    review opens again. Winslow writes it from the sections' lists; the check holds that it is what the lists give
    and that every placeholder that stands has an entry. The story then has every image it will have, so the check
    also holds that `story.yaml` names a cover among them: the overseer chooses it."""

    groups = "overseer"
    agent_name = "overseer"
    checkability_constraints = (BriefAgreed, BriefSliced)

    # by name: the tasks of the sections import this module for ExportPlan
    dependencies = ("AuditZones", "AuditMaps", "CheckTexts", "ReviewTexts", "AuditBattle", "CheckImages")

    def can_check(self):
        # A dependency holds back only a run: every review passed, and every list is whole.
        waiting = [t for t in self.dependent_tasks if not reviewer_passed(t)]
        self.block_if(waiting, f"waits for {len(waiting)} reviews of the sections to pass",
                      context={"tasks": [t.identity_key for t in waiting]})
        unlisted = [pages.number for pages in self.page_lists.lists if SectionImages(self.story, pages).lacks()]
        self.block_if(unlisted, f"the images of {len(unlisted)} sections are not all listed")
        return True

    def agent_context(self):
        return {"instructions": self.instructions}

    def run(self):
        index_file(self.story).write_text(index_text(self.story, self.page_lists))

    def check(self):
        file = index_file(self.story)
        if not (file.is_file() and file.read_text() == index_text(self.story, self.page_lists)):
            return False
        # one signal for both: a name that stands is only reported, so alone it would hide the cover for good
        asks, context = [], {}
        left = standing(self.story, self.page_lists)
        if left:
            asks.append(f"{sum(map(len, left.values()))} placeholders stand that no list of images names")
            context["standing"] = left
        lack = cover_lack(self.story)
        if lack:
            asks.append(lack)
            context["images"] = cover_choices(self.story)
        if asks:
            self.require_action("; ".join(asks), context=context)
        return True
