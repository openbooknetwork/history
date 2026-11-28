"""The tasks of a section's build: one task, one job. What each declares is the order of the work."""

import storylog
from winslow import Parameter, Task
from winslow.cache import get_workflow_cache

from roles import ROOT, log, start

from .constraints import Ended, NoOpenAsks, NotBlocked, NothingToLookAt, OnLog

ROLES = sorted((file.stem for file in (ROOT / ".claude" / "agents").glob("*.md")), key=len, reverse=True)


class Job(Task):
    """One job of one role in the section: the task `cartographer-draw` is the cartographer's job `draw`.

    The task's name says the role and the job, and its group is the step. Running it starts a session that is
    that role and tells it the job. It is done once the story's log holds the job's end.
    """

    checkability_constraints = OnLog
    success_constraints = [Ended, NotBlocked]

    class Meta:
        abstract = True

    battle = None
    page = None

    @property
    def role(self):
        return next((role for role in ROLES if self.instance_name.startswith(f"{role}-")), None)

    @property
    def job(self):
        return self.instance_name[len(self.role) + 1:]

    def run(self):
        # the roles of the maps and of the phases take captures of the built pages
        start(self.workflow_config, self.role, self.groups, self.job, self.logger, self.groups in ("maps", "phases"), self.battle, self.page)


class Fix(Job):
    """The job `fix`: done once its role has no open asks."""

    success_constraints = [NoOpenAsks, NotBlocked]

    class Meta:
        abstract = True


class Recheck(Job):
    """The job `recheck`, of a role that has the last word on some kinds of file: done once nothing in them has
    changed since the role last looked, and no ask of its own waits for it."""

    success_constraints = [NoOpenAsks, NothingToLookAt, NotBlocked]

    class Meta:
        abstract = True


class OfBattle:
    """One instance for each battle of the section that has phase pages, each with the tasks of its own battle."""

    @classmethod
    def get_parameters(cls, workflow_config):
        return [{"battle": battle} for battle in get_workflow_cache().plan.battles]

    def depends_on(self, task):
        return getattr(task, "battle", None) in (None, self.battle)


# -- the maps ---------------------------------------------------------------------


class CartographerDraw(Job):
    groups = "maps"


class MapAuditorAudit(Job):
    groups = "maps"
    dependencies = CartographerDraw


class CartographerFix(Fix):
    groups = "maps"
    dependencies = MapAuditorAudit


class MapAuditorRecheck(Recheck):
    groups = "maps"
    dependencies = (MapAuditorAudit, CartographerFix)


# -- the texts and the images -------------------------------------------------------


class SectionWriterWrite(Job):
    # the writer needs the marker ids and not the final borders, so it does not wait for the map audit
    groups = "texts"
    dependencies = CartographerDraw


class ImageFinderFind(Job):
    groups = "images"
    dependencies = SectionWriterWrite


# -- the phase pages of each battle ---------------------------------------------------


class BattleImplementorBuild(OfBattle, Job):
    # a battle's phase pages are built on maps that are audited, and looked at again where they were fixed
    groups = "phases"
    battle = Parameter()
    dependencies = (MapAuditorRecheck, SectionWriterWrite)


class BattleAuditorAudit(OfBattle, Job):
    groups = "phases"
    battle = Parameter()
    dependencies = BattleImplementorBuild


class BattleImplementorFix(OfBattle, Fix):
    groups = "phases"
    battle = Parameter()
    dependencies = BattleAuditorAudit


class BattleAuditorRecheck(OfBattle, Recheck):
    groups = "phases"
    battle = Parameter()
    dependencies = (BattleAuditorAudit, BattleImplementorFix)


# -- the facts ----------------------------------------------------------------------


class FactCheckerCheck(Job):
    """One fact check for each page, side by side, each with the passages and the built files of its page alone."""

    # a caption and a marker's image are text the fact check reads, so the images are its input as the texts are
    groups = "facts"
    page = Parameter()
    dependencies = (SectionWriterWrite, ImageFinderFind, BattleAuditorRecheck)

    @classmethod
    def get_parameters(cls, workflow_config):
        return [{"page": page} for page in get_workflow_cache().plan.pages]


class SectionReviewerReview(Job):
    groups = "facts"
    dependencies = FactCheckerCheck


class SectionWriterFix(Fix):
    groups = "texts"
    dependencies = SectionReviewerReview


class ImageFinderFix(Fix):
    groups = "images"
    dependencies = SectionReviewerReview


class SectionReviewerFix(Fix):
    groups = "facts"
    dependencies = SectionReviewerReview


class FactCheckerRecheck(Recheck):
    groups = "facts"
    dependencies = (FactCheckerCheck, SectionWriterFix, ImageFinderFix, SectionReviewerFix)


class Rulings(Task):
    """What no run can settle: an ask that waits for a ruling, an answered ask whose asker does not look again,
    an edit that owes its reason. It is done once each is answered in the log (agents/log.md)."""

    is_terminal = True

    def check(self):
        cfg = self.workflow_config
        waiting = [f"{verb} {text}" for verb, _, text in storylog.open_work(log(cfg), cfg.section) if verb in ("agree", "rule", "why")]
        if waiting:
            self.require_action("; ".join(waiting))
        return True
