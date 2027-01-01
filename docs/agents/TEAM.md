# Agent team

Agents do the work in T3 threads. This file says which roles exist, how long a session
lives and where a role keeps its memory. The owner agreed to it on 1 January 2027.

The rule behind it: **the memory of a role is a file, not a session.** A long context
is read again on every step, and written again in full after an hour of silence. With
the state in a file, a session can start clean at any time.

## Roles

| Role | Thread | Memory |
| --- | --- | --- |
| **Orchestrator**, "Оркестратор": the project as a whole, contents of releases, merge into `main` and tag | Permanent, with a clean context after each settled matter | `build/state/project.md` |
| **Release manager**, `[1.4.0] Релиз`: one release, its branch, and the link between work threads | One per release, with a clean context at each stage | `build/state/release-1.4.0.md` |
| **Work thread**, `[1.4.0] <name>`: one task | One per pull request | The branch and the pull request |
| **Runner**, `[1.4.0] Прогон: <device>`: one run plan | One per run, then archived | The request, then the report in `docs/performance/` |

State files are named after the full version, as tags are. They live in the **main
checkout**, never in a worktree. Git ignores `build/`, so they stay private. Use the
absolute path from a worktree: `git worktree list` names the main checkout first.

Do not add a role or split a task only to have more agents. Each one reads the project
from the start, and coordination costs tokens too.

## Clean context

Whoever gives a role its next matter starts it clean: `t3_thread_send` with
`freshContext: true`. The thread, its title and its history stay, only the agent
forgets. The owner types `/clear` in the thread for the same effect.

Start clean when:

- the orchestrator takes up a new matter, or a release is live;
- the release manager moves between planning, development, finishing and the run.

Do not start clean when:

- a merge, a tag or a run is in progress;
- the role waits for an answer from the owner;
- the message continues the matter at hand, such as a reply to a question.

Before the end of a turn that changed something, the role updates its state file. When
a matter is closed and the file is complete, it tells the owner in one line that the
context can be cleared.

After a clean start the role reads, in this order:

1. its state file;
2. its row above and the rules it links to;
3. Git and the open pull requests, to check the file. If they disagree, Git and GitHub
   are right: correct the file.

## State file

At most two pages. Replace what is out of date, do not append a log. Anything that must
outlive the release belongs in `docs/`, a GitHub Issue or an ADR.

```markdown
# <Role or release>, updated <date, time>

## Now
Stage, commit of the branch, what is in progress and in which thread.

## Decisions of the owner
- <date>: <decision>, in <thread>. Quote an acceptance or a waiver.

## Open
Questions, risks and debts, each with whom it waits for.

## Next step
One action that a clean session can start with.
```

Only the role that owns a file writes to it. Others send a message.

## Messages

- A work thread writes to the release manager in three cases: done, blocked, or a
  decision is needed. One message, with the pull request and the result.
- Only the release manager writes to the orchestrator.
- A message stands alone: the receiver may have a clean context. Give links, commits and
  dates, never "as discussed".
- Do not send progress, thanks or confirmations. Each message can wake a large context.

## Models

A runner follows a script: launch it on Sonnet. Work that needs judgement, such as the
cause of a regression, goes to a work thread on a stronger model.
