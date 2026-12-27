"""The task of the people picker, one for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story import changes
from story.glossary import PeopleNames
from story.reviews import reviewer_passed
from story.task import StoryTask


class OfPeople:
    """What every task of the people has in this book: its own kind of the names file, with this book's list of
    people, its check of a quote and its digest (story.glossary), and a review that has not passed while its
    last round names a change wrong or holds one it did not check. Declared before sozluk's task."""

    names_kind = PeopleNames

    def review_passed(self, reviewer):
        return reviewer_passed(reviewer)

    def accepts_change(self, types, before, after):
        return changes.accepts(types, before, after, self.content_types)


class PickPeople(OfPeople, tasks.PickPeopleTask, StoryTask):
    # The reviewer of the list fixes what it finds, and names the types of its change as story.fingerprint
    # computes them.
    content_types = changes.DECLARED["pick-people"]
