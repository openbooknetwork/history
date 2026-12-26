"""The task of the overseer that rules on the failures a producer declined, in each workflow that has reviews."""

from winslow import transient_property

from story import constraints
from story.constraints import counted
from story.declined import WAITS, declined, listed
from story.disk import first
from story.task import StoryTask


class RuleDeclinedTask(StoryTask):
    """No failure that a producer declined waits for a ruling. A producer that holds a failure to be wrong sets
    `actioned` in the reviewer's file, and Winslow then blocks it for a person. With no person at the run nothing
    would move again, so this task asks the overseer, who rules with the tool story.tools.rule_declined. Winslow's
    own states move the work on from there. The task that inherits this names its agent and its group, and depends
    on every reviewer of its workflow by name: that is how it reaches them. It has no `run`, and a dependency holds
    back only a run, so it is checked with every other task, and a decline that comes late turns it then."""

    class Meta:
        abstract = True

    @transient_property
    def found(self):
        # the gate and the check of one execution read the review files once
        return declined(self)

    def can_check(self):
        # A producer that declines one failure and fixes another in one session sets `actioned` first and changes
        # its work minutes later. A ruling in between would be on work that changes under it.
        quiet = constraints.QUIET
        ages = [age for one in self.found if one.open and (age := one.age) is not None and 0 <= age < quiet]
        if ages:
            self.block(f"a declined review file changed {int(min(ages))} s ago: its ruling waits until the file has "
                       f"stood for {quiet // 60} minutes", context={"quiet_in": int(quiet - min(ages)) + 1})
        return True

    def agent_context(self):
        return {"instructions": self.instructions}

    def check(self):
        found = [one for one in self.found if not one.unread]
        unread = [{"reviewer": one.pair.reviewer, "producer": one.pair.producer, "error": one.unread}
                  for one in self.found if one.unread]
        open_ = sum(len(one.open) for one in found)
        if open_ or unread:
            # one signal for both, as the overseer does both in one sitting
            asks = []
            if open_:
                asks.append(f"{counted(open_, 'declined failure')} {'has' if open_ == 1 else 'have'} no ruling")
            if unread:
                asks.append(f"{counted(len(unread), 'review')} cannot be read")
            self.require_action("; ".join(asks), context={"declined": listed([one for one in found if one.open]),
                                                          "unread": first(unread)})
        again = f"uv run python -m story.tools.rule_declined {self.story.name} <file> --again"
        waiting = [one for one in found if one.waiting]
        if waiting:
            # BLOCKED, and no ask: the launcher then ends with a line for the task, and calls nobody stuck
            waits = [failure["waits"] for one in waiting for failure in one.waiting]
            whom = " and ".join(f"for {WAITS.get(wait, wait)}" for wait in dict.fromkeys(waits))
            self.block(f"{counted(len(waits), 'declined failure')} {'waits' if len(waits) == 1 else 'wait'} {whom}",
                       context={"declined": listed(waiting), "rule": again})
        twice = [one for one in found if one.again]
        if twice:
            # no second ruling of the overseer: an upheld failure that is declined again would go round for ever
            count = sum(len(one.again) for one in twice)
            self.block(f"{counted(count, 'failure')} {'is' if count == 1 else 'are'} declined again after "
                       f"{'its' if count == 1 else 'their'} ruling: a person rules with --again",
                       context={"declined": listed(twice), "rule": again})
        return True
