"""The task of the overseer, and the owner's stop, which asks no agent."""

from story.tasks.collection import (CollectionTask, Passed, RuleDeclinedCollection, Written, WritePlanTask, stands,
                                    waits_for_owner)


class RuleDeclined(RuleDeclinedCollection):
    """No failure that a surveyor or the planner declined waits for a ruling."""

    dependencies = ("ReviewPart", "ReviewEvents", "ReviewStories")


class WritePlan(WritePlanTask):
    dependencies = ("ReviewPart", "ReviewEvents", "ReviewStories")
    after = ("review-part", "review-events", "review-stories")
    checkability_constraints = (*WritePlanTask.checkability_constraints, Passed)


class AgreeStories(CollectionTask):
    """The owner agreed the stories as they stand. It names no agent: the launcher starts nobody for it."""

    dependencies = (WritePlan, "ReviewPart", "ReviewEvents", "ReviewStories")
    after = ("review-part", "review-events", "review-stories")
    checkability_constraints = (Written, stands("events"), stands("stories"), Passed)

    @property
    def needs(self):
        return [*self.plan.lists(), self.plan.plan_file]

    def check(self):
        left = [*self.plan.not_agreed("stories"), *self.plan.not_agreed("left_out")]
        waits_for_owner(self, left, "plan.md",
                        f"uv run python -m story.tools.agree_collection {self.story.name} --stories --by owner")
        return True
