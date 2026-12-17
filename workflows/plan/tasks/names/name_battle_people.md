# Name the people of the battle plans

A battle plan is written after the names are decided, and it may name a commander whom no claim of its section names.
The context gives under `unnamed`, for each such battle, the commanders the names file does not name, and under
`commanders` every commander text of that battle's plan. The plan is `content/<story>/.plan/<section>/battles/<battle
id>.yaml`. The names file is the one the context gives under `file`. Read `content/<story>/.plan/rules.md` too, the
standing rules of this story, and the claims of the battle's section alone.

A commander is named where the forms of the file's entries hold every word of his name that has a capital letter:
his entry's `name`, an `also` or a name of `forms`, and the name of a place or a state for a "of Diyarbekir".
What follows a comma or a bracket in the plan's text says who he is and is not read.

You write the names file and no other. A commander the plan writes wrongly is the battle coordinator's: say so in
your report, with the battle, the text and the form the names file gives.

For each battle of `unnamed`:

1. Look for each unnamed commander in the file first. Where he has an entry and the plan writes him another way,
   a title before his name or a first name the entry lacks, give the entry that form under `also` if a text may
   write it by the story's rules. If it may not, change nothing and report it, as above.
2. Where he has no entry, give him one under `people`, as `decide_names.md` says: the form English scholarship
   uses today, the few words that say who he is, and `claim`, the earliest claim that names him, or the number of
   the battle's `section` where no claim does. Read the source lines the plan names for him, so `who` says only
   what they say.
3. Then read every text of `commanders` for that battle against the entry it falls under. A commander who shares
   a name with an entry is that entry's man only by the rule "Two people of one name" of `decide_names.md`: a
   source says so in its own words. Where none does, he gets an entry of his own, each `who` says what it rests
   on, and an entry of `checks` with `needs` tells the two apart.

Check the task when you are done. It passes when the file names every commander of every battle plan.
