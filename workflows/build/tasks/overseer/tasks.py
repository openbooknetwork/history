"""The tasks of the overseer of the build. Each is one for the story."""

from winslow import transient_property

from story.claims import Claims, read_from
from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT, load, read_text_yaml
from story.imagelist import SectionImages, cover_choices, cover_lack, index_file, index_text, standing
from story.markdown import files
from story.names import Names
from story.reviews import reviewer_passed
from story.strictbuild import strict_build
from story.task import StoryTask
from story.tasks.asks import AnswerAsksTask
from story.tasks.declined import RuleDeclinedTask

from ...constraints import ImagesFound, PagesInOrder


class ExportPlan(StoryTask):
    """`.plan/research.md` and `.plan/names.md` are made from the claims and names of the plan, as they stand: the
    book's validators read the Markdown. Winslow writes them; nobody edits them."""

    groups = "overseer"
    agent_name = "overseer"
    checkability_constraints = (BriefAgreed, BriefSliced, PagesInOrder)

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
    also holds that `story.yaml` names a cover among them: the overseer chooses it. A build that finds its images
    later has no list to place and no image to choose a cover among."""

    groups = "overseer"
    agent_name = "overseer"
    eligibility_constraints = ImagesFound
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


# by name: the modules of these roles import this one for ExportPlan
LAST = ("PlaceImages", "AuditStory", "ReviseFacts", "ReviseWording")


def wait_for_the_story(task):
    """Blocks a task of the finished story while a review of the story has not passed. A dependency holds back
    only a run, and these tasks have none: the story is finished once nothing of it is still to change."""
    waiting = [t for t in task.dependent_tasks if t.get_name() != "place-images" and not reviewer_passed(t)]
    task.block_if(waiting, f"waits for {len(waiting)} reviews of the story to pass",
                  context={"tasks": [t.identity_key for t in waiting]})


class StrictBuild(StoryTask):
    """The finished story passes the strict build, which no other task runs: a page over its size, or a string
    with no translation, is found here or by nobody. The build's last check asks the asset store for every object
    the story links to, and the upload is the user's, after the story is read. So a story that fails on the store
    alone is blocked, at no fault of anyone, and one that fails without the store asks the overseer. A story
    with placeholders cannot pass a strict build."""

    groups = "overseer"
    agent_name = "overseer"
    eligibility_constraints = ImagesFound
    checkability_constraints = (BriefAgreed, BriefSliced)
    dependencies = LAST

    @transient_property
    def built(self):
        # the gate and the check of one execution read one pair of builds
        return strict_build(self.story)

    def agent_context(self):
        return {"instructions": self.instructions}

    def can_check(self):
        # before any build: a build reads pages that an agent may still be writing
        wait_for_the_story(self)
        built = self.built
        self.block_if(built.ok and not built.uploaded,
                      "the strict build passes but for the asset store's check: the upload is the user's, and no "
                      "agent's", context={"lines": built.lines})
        return True

    def check(self):
        if not self.built.ok:
            self.require_action("the strict build fails", context={"lines": self.built.lines})
        return True


class AnswerHolderAsks(AnswerAsksTask):
    """No ask of the map keeper on a held place waits for the overseer's answer: the zones are right, and the marker's
    point or the `holder` of the plan is at fault."""

    groups = "overseer"
    agent_name = "overseer"
    role = "overseer"
    validations = ("held-places",)


class RuleDeclined(RuleDeclinedTask):
    """No failure that a producer of the build declined waits for a ruling. A build that finds its images later
    has reviews too, so it holds this task as any other build does."""

    groups = "overseer"
    agent_name = "overseer"
    # by name: the modules of these roles import this one for ExportPlan. Every reviewer of the build stands here,
    # and tests/test_workflows.py holds the list to the workflow.
    dependencies = ("AuditZones", "AuditMaps", "CheckTexts", "CheckImages", "ReviewTexts", "AuditBattle",
                    "EditStory", "ReadStory", "AuditStory", "ReviseFacts", "ReviseWording")


SITE = ROOT / "site.yaml"


def unlisted(story):
    """True where `site.yaml` gives the main page a list of stories and the list does not name this one. A site
    file with no list shows every story, so no story is unlisted there, and a file that does not parse is not this
    task's to say."""
    site, problem = read_text_yaml(SITE) if SITE.is_file() else (None, "not written")
    stories = site.get("stories") if not problem and isinstance(site, dict) else None
    return isinstance(stories, list) and story.name not in stories


def draft(story):
    """True where `story.yaml` holds `draft: true`: a build of the book leaves the story out, so the main page
    cannot name it. A build that finds its images later leaves that line."""
    return str(load(story / "story.yaml").get("draft")).lower() == "true"


class ListStory(StoryTask):
    """The terminal task of the build: the main page lists the story. `site.yaml` orders the stories of the main
    page, and a story it does not name is built and never shown. Once the story's audit and both revise seats
    passed, the overseer writes the story's folder name into `stories` at its place. A story whose images are
    found later is not listed: it has no cover, and its pages show placeholders."""

    groups = "overseer"
    agent_name = "overseer"
    eligibility_constraints = ImagesFound
    # Winslow runs it last, whatever its priority, and lets no other task depend on it.
    is_terminal = True
    checkability_constraints = (BriefAgreed, BriefSliced)

    dependencies = LAST

    def can_check(self):
        wait_for_the_story(self)
        return True

    def check(self):
        # one signal for both, as the instructions put both right at once
        asks, context = [], {"instructions": self.instructions, "story": self.story.name}
        if draft(self.story):
            asks.append("story.yaml holds `draft: true`")
        if unlisted(self.story):
            site, _ = read_text_yaml(SITE)
            asks.append("the main page does not list the story")
            context.update(file="site.yaml", stories=site["stories"])
        if asks:
            self.require_action("; ".join(asks), context=context)
        return True
