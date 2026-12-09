# Run notes: ww1-verdun-and-the-somme, cloud run of 8 Dec 2026

- The session started on `ww1-verdun-and-the-somme-brief`, the branch that holds the brief. The run saves on a new branch, `claude/ww1-verdun-and-the-somme`, since no commit goes onto the branch a session started from.
- As the session started the Winslow tools were not connected (connection refused). One search of the tools for `winslow` brought them, as "The server" in agents/cloud.md says.
- `harita sources`: 31 fetched, 32 failed. Every failure is an article of encyclopedia.1914-1918-online.net, which answers this container with a bot check. The 29 Wikipedia articles, Falkenhayn's memorandum (germanhistorydocs.org) and Jankowski's paper (history.org.uk) were fetched.
- The first build "so no agent starts cold" ends with `no pages`: a story with a brief alone has nothing to build. Nothing was warmed.
- The container was restarted in the middle of `plan`, while the map-architect worked: the launcher, its agents and the server stopped. The files stayed. The session plan-20261208T231641-22033275 died with the server and left no manifest to restore, so `plan` was started again in a new session, whose checks read the disk.
- The restart left an empty record of the agent it cut (.winslow/local/agents/): the cost sum passes over it, so that session's cost is not counted.
- The `build` launcher was stopped after two hours, the limit on a background command, with agents at work (battle implementors and auditors of 030 and 050). The session build-20261209T000652-3ccec246 stayed, and the launcher was run again with `--session`.
- The editor filed a failure about a phase page of 030 against write-texts, whose fingerprint does not hold that page: the task blocked as "actioned, but the work is the version that failed", and seven tasks behind it. The overseer moved the failure to the editor's round file of the battle. write_texts.md and the editor's task say nothing of a failure on a phase page.
- The container was restarted a second time, in `build`, while the reader read: the session build-20261209T000652-3ccec246 died with the server. `build` was started again in a new session; the review rounds on the disk stand.
- After the second restart the server brought the two lost sessions back as live ones (list_sessions), though `manifests` had shown none after the first: both were ended at the close.
