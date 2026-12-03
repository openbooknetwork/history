"""The task every workflow's tasks start from."""

import inspect
from functools import cached_property
from pathlib import Path

from winslow import Producer, Reviewer, Task

from .brief import Brief
from .disk import CONTENT, ROOT
from .pagelists import PageLists
from .reviews import producer_reviews, wrong_changes
from .rulings import Rulings


class StoryTask(Task):
    class Meta:
        abstract = True

    # True on a task whose agent acts on what a shared rule finds missing: the rule then gives the list as context.
    populate_missing_context = False

    @property
    def story(self):
        """The story's folder."""
        return CONTENT / self.workflow_config.story

    @property
    def brief(self):
        """The story's brief and its slices. It keeps nothing: each answer is read from the disk."""
        return Brief(self.story)

    @property
    def page_lists(self):
        """The story's page lists, read from the disk in the same way."""
        return PageLists(self.story)

    @property
    def rulings(self):
        """The story's rulings, read from the disk in the same way."""
        return Rulings(self.story)

    def agent_context(self):
        """What every signal of the task names in its context, beside the signal's own keys: the instructions and the
        files its agent works on. A Producer or Reviewer signals before the task's own check, so its signals carry
        this too."""
        return {}

    def with_agent_context(self, context):
        """The context of a signal, with the task's own keys under it. A context that cannot be read is said in
        `context_error`, so a broken file never hides the status."""
        try:
            own = self.agent_context()
            # a producer that leaves its work as it is sets `actioned` in a reviewer's last file
            reviews = producer_reviews(self) if isinstance(self, Producer) else {}
            # a reviewer's change named wrong wakes every reviewer, itself first, so each signal gives the right line
            retype = wrong_changes(self) if isinstance(self, Reviewer) else {}
            own = {**own, **({"reviews": reviews} if reviews else {}), **({"retype": retype} if retype else {})}
        except Exception as error:  # noqa: BLE001 - any fault of a file the context reads
            own = {"context_error": f"{type(error).__name__}: {error}"}
        return {**own, **(context or {})}

    # Winslow keeps an override of the signals legal, and its _if forms and the review mixins call these.
    def block(self, msg, context=None):
        super().block(msg, context=self.with_agent_context(context))

    def fail(self, msg, context=None):
        super().fail(msg, context=self.with_agent_context(context))

    def require_action(self, msg, context=None):
        super().require_action(msg, context=self.with_agent_context(context))

    @cached_property
    def instructions(self):
        """The file that says how to do the work of the task, from the repository's root: the markdown file beside
        the task's source that has the task's name, `find_articles.md` for `find-articles`. Nothing where the task
        has none. A signal that asks for the work names it in its context."""
        file = Path(inspect.getsourcefile(type(self))).with_name(f"{self.get_name().replace('-', '_')}.md")
        return str(file.relative_to(ROOT)) if file.is_file() else None
