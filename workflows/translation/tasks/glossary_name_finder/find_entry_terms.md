# Finding the terms of a glossary, in this book

`terms_instructions` in your signal holds what every book shares. This book adds:

- **The sources are files of the book.** Write the address of each source into
  `content/<story>/terms-<lang>.urls`, one a line, with what it is after a `#`. Then
  `./node_modules/.bin/harita sources <story>` fetches each into `content/<story>/.terms-<lang>/`, and prints
  `FAILED` for each it could not get. A term's `sources` name those files, each with the sentence copied from
  it.
- **The check holds each quote.** `uv run python -m story.tools.quotes_check --terms <lang>` prints each quote
  that does not stand in its file, and each term that no quote of its own writes. Your task's check asks the
  same of the terms of this story, and names each under `lacks`.
- **`forms`,** a list beside `name`: each form a quote has, where the quote does not write the `name` itself,
  letter for letter. Each quote of a term holds the name or one of these.
- **A person's name** is found as a term is. `content/<story>/.plan/glossary/people-names.yaml` says who each
  person is, and `i18n/names/<lang>.yaml` may hold a form the story's pages use for them, with its quotes: read
  those first, and where your form differs say why in your report.
- **Two sources are two files.** Two quotes of one file count as one source.
- **A failure of the reviewer** names an id and what its quotes are of. Look that term up again in other
  sources, and change its key. You write no title and no text.
- **`status: decided` is the owner's.** You never write it, and you never change a term that has it. A term you
  cannot find is `unsourced`.
- **Prefer a specialist work** to a general one: a military or naval history in the language before its
  Wikipedia.

You write `i18n/terms/<lang>.yaml`, `content/<story>/terms-<lang>.urls` and what `harita sources` fetches, and
nothing else.
