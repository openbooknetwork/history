"""The translation of a story, as a Winslow workflow. It is run on a story that is finished, on a branch of its
own, and makes a first translation: an update of a language that is stamped stays a person's dispatch. Its tasks
are the package `lisan`'s, which every book shares.

From the root of the repository, with the Winslow server running:

    uv run python launcher.py translation <story> --source cloudflare --languages tr de

The source and the languages are typed for each run. Neither has a default: which source writes a language is
its owner's decision each time.
"""

from winslow import ConfigOption, Workflow


class Translation(Workflow):
    story = ConfigOption(identifier=True, help_text="The story's folder name.")
    # No identifier, here and below: a later session of the story reads the same folder of reviews, whatever
    # source and languages it names.
    source = ConfigOption(required=True, choices=["claude", "cloudflare"],
                          help_text="Who writes the texts: an agent, or a model of Cloudflare under the day's budget.")
    languages = ConfigOption(required=True, multiselect=True,
                             help_text="The languages of this run, in the order they are worked on.")
    into_stamped = ConfigOption(action="store_true", default=False,
                                help_text="A model may draft a missing text of a language that has stamps.")
