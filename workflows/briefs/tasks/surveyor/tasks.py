"""The fetch of the overviews again: its agent is asked only for an address that cannot be fetched."""

from story.tasks.collection import FetchOverviewsTask


class FetchOverviews(FetchOverviewsTask):
    pass
