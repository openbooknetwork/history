"""The task of the collection-planner, who divides the events among the stories."""

from story.collection import sha, taken
from story.disk import first
from story.reviews import digest
from story.tasks.collection import CollectionTask, Passed, Written, stands, validated
from winslow import Producer

from ..collection_historian.tasks import ReviewEvents, ReviewPart


class WriteStories(Producer, CollectionTask):
    """`stories.yaml` is written: the stories in order, each with the events it owns."""

    groups = "collection-planner"
    agent_name = "collection-planner"
    dependencies = (ReviewPart, ReviewEvents)
    after = ("review-part", "review-events")
    checkability_constraints = (Written, stands("scope"), stands("events"), Passed)
    success_constraints = validated("stories")

    @property
    def needs(self):
        return [self.plan.events_file(part) for part in self.plan.parts]

    def review_fingerprint(self):
        return digest(paths=[self.plan.stories_file])

    def agent_context(self):
        events, here = self.plan.events() or {}, taken()
        # `lists` changes with each address and each event the planner adds before it writes the stories: the launcher
        # starts nobody a third time for an ask that stays the same
        lists = [file for part in self.plan.parts for file in (self.plan.events_file(part),
                                                               self.plan.part_sources(part)[0])]
        return {"instructions": self.instructions, "file": self.shown(self.plan.stories_file),
                "lists": sha([self.plan.files.text(file) for file in lists]),
                "told-already": first([f"{name}: in the story {here[name]}" for name in events if name in here])}

    def check(self):
        if not self.plan.stories_file.is_file():
            self.require_action("stories.yaml is not written")
        return True
