"""The book's validators in Python, each ported from a script of `scripts/` and giving the same answer. A task's
check calls them; each also runs from the command line as its script did, from the root of the repository:

    uv run python -m story.validators.<name> <story> [...]

`tests/validators/` runs each beside its script on the stories of `content/` and compares what they print."""
