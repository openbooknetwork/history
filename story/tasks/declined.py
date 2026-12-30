"""The task of the overseer that rules on the failures a producer declined, in each workflow that has reviews."""

from winslow import transient_property

from story import constraints
from story.constraints import counted
from story.declined import MOST, WAITS, declined, listed
from story.disk import first
from story.task import StoryTask, fits


class RuleDeclinedTask(StoryTask):
    """No failure that a producer declined waits for a ruling. A producer that holds a failure to be wrong sets
    `actioned` in the reviewer's file, and Winslow then blocks it for a person. With no person at the run nothing
    would move again, so this task asks the overseer, who rules with the tool story.tools.rule_declined. Winslow's
    own states move the work on from there. The task that inherits this names its agent and its group, and depends
    on every reviewer of its workflow by name: that is how it reaches them. It has no `run`, and a dependency holds
    back only a run, so it is checked with every other task, and a decline that comes late turns it then."""

    class Meta:
        abstract = True

    @property
    def ruled(self):
        """How the ruling tool names the story."""
        return self.story.name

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

    def fitted(self, build):
        """The context `build(room)` gives, with the most failures a signal takes: Winslow counts the bytes of a
        context, and refuses one that is too long with an error of the task that has no message. A count of
        failures does not bound the bytes, since a failure holds any keys, in any script."""
        room = MOST
        while room and not fits({**self.agent_context(), **build(room)}):
            room //= 2
        return build(room)

    def check(self):
        found = self.found
        open_ = sum(len(one.open) for one in found)
        unread = [one for one in found if one.unread]
        waits = [failure["waits"] for one in found for failure in one.waiting]
        twice = sum(len(one.again) for one in found)
        clashing = sum(len(one.clashing) for one in found)
        faulty = [one for one in found if one.faulty]
        asks, holds = [], []
        if open_:
            asks.append(f"{counted(open_, 'declined failure')} {'has' if open_ == 1 else 'have'} no ruling")
        if unread:
            asks.append(f"{counted(len(unread), 'review file')} cannot be read")
        if waits:
            whom = " and ".join(f"for {WAITS.get(wait, wait)}" for wait in dict.fromkeys(waits))
            holds.append(f"{counted(len(waits), 'declined failure')} {'waits' if len(waits) == 1 else 'wait'} {whom}")
        if twice:
            # no second ruling of the overseer: an upheld failure that is declined again would go round for ever
            holds.append(f"{counted(twice, 'failure')} {'is' if twice == 1 else 'are'} declined again after "
                         f"{'its' if twice == 1 else 'their'} ruling: a person rules with --again")
        if clashing:
            holds.append(f"{counted(clashing, 'declined failure')} {'holds' if clashing == 1 else 'hold'} a key "
                         "`reason` of the reviewer's own, which a ruling would write over: a person rules")
        if faulty:
            holds.append(f"{counted(len(faulty), 'review')} cannot be asked for, at no fault of a review file: a "
                         "person looks at each error")
        if asks:
            # One signal ends the check, so the ask says what is held too: whoever reads the task's line reads
            # both. The context is the overseer's work alone.
            self.require_action("; ".join(asks + holds), context=self.fitted(lambda room: {
                "declined": listed([one for one in found if one.open], room),
                "unread": first([one.error() for one in unread], room)}))
        if holds:
            # BLOCKED, and no ask: the launcher then ends with a line for the task, and calls nobody stuck
            held = [one for one in found if one.waiting or one.again or one.clashing]
            self.block("; ".join(holds), context=self.fitted(lambda room: {
                "declined": listed(held, room), "errors": first([one.error() for one in faulty], room),
                "rule": f"uv run python -m story.tools.rule_declined {self.ruled} <file> --again"}))
        return True
