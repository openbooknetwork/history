"""The rules that two or more tasks of the build share."""

from winslow import Constraint


class ImagesFound(Constraint):
    """The build finds its images: the option `images` is `find`. With `later` the story is built with its
    placeholders, so a task of the images, of their index or of the main page does not belong to the run. A task
    names this rule among its `eligibility_constraints` and is then skipped."""

    def apply(self, task):
        self.reject_if(task.workflow_config.images == "later", "the images of this build are found later")
        return True
