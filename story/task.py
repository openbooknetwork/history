"""The task every workflow's tasks start from."""

import inspect
from functools import cached_property
from pathlib import Path

from winslow import Producer, Reviewer, Task
from winslow.conf import settings
from winslow.exceptions import MisconfigurationError, signal_context

from . import changes
from .brief import Brief
from .constraints import validation_lacks
from .disk import CONTENT, ROOT
from .pagelists import PageLists
from .reviews import TOO_LONG, producer_reviews, size, unchecked, wrong_changes
from .rulings import Rulings


def fits(context):
    """True for a context Winslow takes with a signal: JSON data within SIGNAL_CONTEXT_SIZE_BYTES. It raises an
    error of the task for any other, which no agent can answer."""
    try:
        signal_context(context)
    except MisconfigurationError:
        return False
    return True


def within_limit(own, context):
    """The task's own keys under the keys of a signal, cut where the two do not fit a signal together. First each
    `changed` list goes, then the task's longest keys, one by one. `context_error` says what was left out. The
    signal's own keys are never cut."""
    if fits({**own, **context}):
        return {**own, **context}
    own, left = dict(own), []
    files = own.get("files")
    def listed(entry):
        # a list alone is cut: "nothing changed" stays what it says
        return isinstance(entry, dict) and isinstance(entry.get("changed"), list)

    if isinstance(files, dict) and any(listed(entry) for entry in files.values()):
        own["files"] = {label: {**entry, "changed": TOO_LONG} if listed(entry) else entry
                        for label, entry in files.items()}
        left.append("the `changed` lists")

    def cut():
        said = {"context_error": f"too long for a signal, left out: {', '.join(left)}"} if left else {}
        return {**own, **said, **context}

    while own and not fits(cut()):
        longest = max(own, key=lambda key: size(own[key]))
        del own[longest]
        left.append(f"`{longest}`")
    return cut()


def pointed(context, reviews):
    """The context of a producer's signal with its failures as far as they fit. Where they do not, the longest list
    gives way to the path of its file, by `reviews`, then the next longest: Winslow refuses a context that is too
    long with an error of the task that has no message, and then nobody is asked."""
    failures = context.get("failures")
    if not isinstance(failures, dict):
        return context
    failures = dict(failures)

    def cut():
        return {**context, "failures": failures}

    # half of a signal is left to the task's own keys, its instructions among them
    while size(failures) > settings.SIGNAL_CONTEXT_SIZE_BYTES // 2 or not fits(cut()):
        lists = [key for key, found in failures.items() if isinstance(found, list) and found]
        if not lists:
            break
        longest = max(lists, key=lambda key: size(failures[key]))
        failures[longest] = (f"{len(failures[longest])} failures, too long for a signal: read `failures` in "
                             f"{reviews.get(longest, 'the last file of this reviewer')}")
    return cut()


class _ContentTypes:
    """`get_content_types` of a task class and of a task: the types its class sets, and for a task of a story built
    before the wall the plain types it had then (story.changes.PLAIN). Winslow asks the task, so the round files
    of such a story are read as they were written."""

    def __get__(self, task, kind):
        of_class = super(TypesByStory, kind).get_content_types
        plain = changes.plain(kind.get_name(), task.workflow_config.story) if task is not None else None
        named = of_class if plain is None else lambda: frozenset(plain)
        if task is None or not isinstance(task, Reviewer):
            return named
        return lambda: _reviewed_types(task, named())


def _reviewed_types(reviewer, named):
    """The types a reviewer names, less those of a producer class that has no task in this run. Such a producer
    takes its types with it: a story with no battle with phases has no `build-battle`, the one producer of the
    editor that declares `fact`, and Winslow starts no workflow whose reviewer names a type that none of its
    producers declares. A type that no producer class of the reviewer declares stays, so Winslow still refuses a
    misspelt one."""
    tasks = getattr(reviewer, "_dependent_tasks", None)
    classes = getattr(reviewer, "_declared_dependency_classes", None)
    if named is None or tasks is None or not classes:
        return named
    here = {name for dep in tasks if isinstance(dep, Producer) and reviewer.should_review(dep)
            for name in dep.get_content_types()}
    of_classes = {name for kind in classes if isinstance(kind, type) and issubclass(kind, Producer)
                  for name in kind.get_content_types() or ()}
    return frozenset(named) - (of_classes - here)


class TypesByStory:
    """The mixin of a producer or a reviewer whose types follow the wall: declare it before Producer or Reviewer."""

    get_content_types = _ContentTypes()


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
        context = context or {}
        try:
            own = self.agent_context()
            # a producer that leaves its work as it is sets `actioned` in a reviewer's last file
            reviews = producer_reviews(self) if isinstance(self, Producer) else {}
            context = pointed(context, reviews)
            # a reviewer's change named wrong wakes every reviewer, itself first, so each signal gives the right line
            retype = wrong_changes(self) if isinstance(self, Reviewer) else {}
            # a fix with no `after` leaves the reviewer in review, where no success constraint runs: each signal says it
            held = unchecked(self) if isinstance(self, Reviewer) else {}
            # a producer hears the failures of a review before its validations: that signal carries their lines too
            lacks = validation_lacks(self) if "failures" in context and "lacks" not in context else {}
            own = {**own, **({"reviews": reviews} if reviews else {}), **({"retype": retype} if retype else {}),
                   **({"unchecked": held} if held else {}), **lacks}
        except Exception as error:  # noqa: BLE001 - any fault of a file the context reads
            own = {"context_error": f"{type(error).__name__}: {error}"}
        return within_limit(own, pointed(context, {}))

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
