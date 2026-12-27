"""The glossary of a story, as a Winslow workflow. It comes after `build`, on a story that is finished, and changes
nothing the build made: it adds entries to the book's glossary and binds a word of a text to each. It has two
chains, the story's terms and its people, and each run names the chains it makes.

From the root of the repository:

    uv run winslow run --mode headless --workflow glossary --story punic-wars --kinds terms people
    uv run winslow run --mode headless --workflow glossary --story genpei-war --kinds people
"""

from winslow import ConfigOption, Workflow


class Glossary(Workflow):
    story = ConfigOption(identifier=True, help_text="The story's folder name.")
    # No default: a chain that nobody asked for would start agents that write into the story's pages. And no
    # identifier: a run of one chain reads the same folder of reviews as a run of both.
    kinds = ConfigOption(required=True, multiselect=True, choices=["terms", "people"],
                         help_text="The chains of this run: the story's terms, its people, or both.")
