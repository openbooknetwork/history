"""The work of Winslow itself: the plan, the cut of each story's events, the briefs and the reading."""

from story.tasks.collection import (CollectionTask, CutCurrent, ListsQuiet, MemberTask, OverviewsFetched, Passed,
                                    WritePlanTask, Written, stands)


class WritePlan(WritePlanTask):
    pass


class CutEvents(MemberTask):
    """The story's `events.yaml` is what the lists give, once the owner agreed the story as it is."""

    dependencies = WritePlan
    checkability_constraints = (Written, stands("scope"), stands("events"), stands("stories"), OverviewsFetched,
                                ListsQuiet)

    @property
    def needs(self):
        return self.plan.lists()

    def can_check(self):
        self.block_if(self.member in self.plan.not_agreed("stories"),
                      f"the owner has not agreed the story {self.member} as it stands")
        return True

    def run(self):
        text = self.plan.cut(self.member)
        if text:
            file = self.plan.cut_file(self.member)
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text(text)

    def check(self):
        return self.plan.cut_current(self.member)


class MakeBrief(MemberTask):
    """`brief.md` and `brief.yaml` are what the draft gives."""

    dependencies = "WriteDraft"
    checkability_constraints = (Written, CutCurrent, stands("draft"))

    @property
    def needs(self):
        return [self.plan.draft_file(self.member)]

    def run(self):
        made = self.plan.brief(self.member)
        for file, text in zip(self.plan.brief_files(self.member), made or ()):
            file.write_text(text)

    def check(self):
        return self.plan.brief_current(self.member)


class MakeReading(CollectionTask):
    """`reading.md` is every brief in order, once each passed its own review."""

    dependencies = ("ReviewDraft", MakeBrief)
    after = ("review-draft",)
    checkability_constraints = (Written, stands("draft"), Passed)

    @property
    def needs(self):
        return [self.plan.draft_file(name) for name in self.plan.members]

    def run(self):
        text = self.plan.reading()
        if text:
            self.plan.reading_file.write_text(text)

    def check(self):
        text = self.plan.reading()
        return text is not None and self.plan.files.text(self.plan.reading_file) == text
