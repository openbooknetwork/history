"""The reviews of the collection-historian: the proofs of each part, by an agent of its own, then the events of all
parts together, then the stories."""

from story.constraints import Quiet
from story.reviews import review_context
from story.tasks.collection import (CollectionTask, Passed, PartTask, Written, close_owners, part_lists, stands,
                                    whole_lists)
from story.tools.collection_reviews import LIMIT
from winslow import Reviewer

from ..surveyor.tasks import WriteEvents


class ReviewPart(Reviewer, PartTask):
    """Each proof of a part is read against its file. One agent for all parts would read a sample."""

    groups = "collection-historian"
    agent_name = "collection-historian-{part}"
    max_reviews = LIMIT
    dependencies = WriteEvents
    checkability_constraints = (Written, Quiet, stands("scope"), stands("events"))

    @property
    def needs(self):
        return [self.plan.events_file(self.part)]

    def agent_context(self):
        return {"instructions": self.instructions, **part_lists(self.plan, self.part),
                **review_context(self, lambda producer: producer.part)}


class ReviewEvents(Reviewer, CollectionTask):
    """The lists of all parts are read together: what is missing, or there twice."""

    groups = "collection-historian"
    agent_name = "collection-historian"
    max_reviews = LIMIT
    dependencies = (WriteEvents, ReviewPart)
    after = ("review-part",)
    checkability_constraints = (Written, Quiet, stands("scope"), stands("events"), Passed)

    @property
    def needs(self):
        return [self.plan.events_file(part) for part in self.plan.parts]

    def agent_context(self):
        return {"instructions": self.instructions, **whole_lists(self.plan),
                **review_context(self, lambda producer: producer.part)}


class ReviewStories(Reviewer, CollectionTask):
    """The stories are read as a whole: their borders, their owners, what falls between two."""

    groups = "collection-historian"
    agent_name = "collection-historian"
    max_reviews = LIMIT
    # by its name: the planner's module loads this one
    dependencies = "WriteStories"
    checkability_constraints = (Written, Quiet, stands("scope"), stands("events"), stands("stories"))

    @property
    def needs(self):
        return [self.plan.stories_file]

    def agent_context(self):
        return {"instructions": self.instructions, "close": close_owners(self.plan),
                **review_context(self, lambda producer: "stories")}
