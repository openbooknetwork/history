"""The task of the glossary writer, one for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story import changes
from story.constraints import MarksHold
from story.glossary import WAITS, Agreement, Entries
from story.task import StoryTask

from ..glossary_picker.tasks import PickTerms


class WriteEntries(tasks.WriteEntriesTask, StoryTask):
    dependencies = PickTerms
    entries_kind = Entries
    # The reviewer fixes what it finds, and names the types of its change as story.fingerprint computes them.
    content_types = changes.DECLARED["write-entries"]
    success_constraints = MarksHold

    def can_check(self):
        # A block, and no task that asks: for an ask the launcher starts an agent, which cannot reach the owner and
        # could give the agreement itself. The tasks after this one wait for it already.
        waiting = Agreement(self.story).waiting()
        self.block_if(waiting, WAITS.format(len(waiting)))
        return super().can_check()

    def accepts_change(self, types, before, after):
        return changes.accepts(types, before, after, self.content_types)
