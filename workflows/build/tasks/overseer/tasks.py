"""The tasks of the overseer of the build. Each is one for the story."""

import sys

from story.claims import Claims, read_from
from story.constraints import BriefAgreed, BriefSliced
from story.imagelist import SectionImages, standing
from story.maps import run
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
    """Each image id stands in the place of its placeholder, in the story's texts, markers, cards and page
    generators, once every section's texts, battles and images passed their reviews. Winslow places them, with the
    port of images-place; the check holds that no placeholder stands and that every generated file is what its
    generator writes, with the port of generated-check."""

    groups = "overseer"
    agent_name = "overseer"
    checkability_constraints = (BriefAgreed, BriefSliced)

    # by name: the tasks of the sections import this module for ExportPlan
    dependencies = ("AuditZones", "AuditMaps", "CheckTexts", "ReviewTexts", "AuditBattle", "CheckImages")

    def can_check(self):
        # A dependency holds back only a run, and generated-check puts back every file a run of a generator changed:
        # no section may still be at work. Every review passed, and every list is whole.
        waiting = [t for t in self.dependent_tasks if not reviewer_passed(t)]
        self.block_if(waiting, f"waits for {len(waiting)} reviews of the sections to pass",
                      context={"tasks": [t.identity_key for t in waiting]})
        unlisted = [pages.number for pages in self.page_lists.lists if SectionImages(self.story, pages).lacks()]
        self.block_if(unlisted, f"the images of {len(unlisted)} sections are not all listed")
        return True

    def run(self):
        run([sys.executable, "-m", "story.validators.images_place", self.story.name])

    def check(self):
        context = {"instructions": self.instructions}
        if standing(self.story, self.page_lists):
            said, ok = run([sys.executable, "-m", "story.validators.images_place", self.story.name, "--dry-run"])
            if ok:
                return False
            # A placeholder images-place cannot take: a line a page generator writes by hand, or a name no list has.
            self.require_action("images-place cannot place every placeholder", context={**context, "said": said})
        said, ok = run([sys.executable, "-m", "story.validators.generated_check", self.story.name])
        if not ok:
            self.require_action("a generated file is not what its generator writes", context={**context, "said": said})
        return True
