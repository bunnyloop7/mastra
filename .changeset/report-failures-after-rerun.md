---
'@mastra/factory': patch
---

Fixed three cases where a session's run ended without telling whoever follows it:

- A review or other card run that a person started again finished silently when an earlier run had already said "finished", so people kept asking for it again. Followers now hear when each run a person starts finishes, while runs woken by comments, reviews or CI on the PR still stay quiet after the first "finished".
- A card run that failed the same way as before was dropped as a repeat, even when a person had just started the stage again. Followers now hear each failure of a run a person started, while automatic retries and rule-started runs that fail the same way still report once.
- A side session whose earlier run reported "done" and was then stopped never reported its next run's failure to the session that started it. A failure is now judged on its own run, so the origin hears it.
