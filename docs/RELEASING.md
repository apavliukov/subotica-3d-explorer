# Releases

The owner agreed to this scheme on 29 December 2026. It keeps
all work and checks of a release in one branch and one pull request.

## Branches and tags

| Ref | Holds | Publishes |
| --- | --- | --- |
| `X.Y.Z/<task>`, such as `1.2.0/parked-cars` | One task in its own worktree | No |
| `release/X.Y` | A minor or major release, cut from `main`: its merged tasks, posters, changelog and run report | No |
| `release/X.Y.Z` | A patch, cut from `main` | No |
| `main` | The released code | No |
| `vX.Y.Z` tag on `main` | The exact code of a release | **Yes, to production** |

```text
1.2.0/<task> ── PR ──▶ release/1.2 ── PR ──▶ main ── tag v1.2.0 ──▶ production
```

Everything reaches `release/**` and `main` through a pull request, with an ordinary
merge commit. Do not squash or rebase: task branches can build on each other.
Only three things go straight to a release branch: the run report, the posters and
changelog that finish the release, and a merge of `main` after another release.

[CI](../.github/workflows/ci.yml) checks every pull request into `main` and
`release/**`, and every push to them. On a version tag it runs the same checks, then
publishes and compares the public site with the build.

The owner picks the version. A new thing for visitors is usually a minor release,
a fix or a small change is a patch.

## Names

Everything made for a release carries its number:

| What | Name |
| --- | --- |
| T3 thread | `[1.2.0] Парковка: машины` |
| Branch | `1.2.0/parked-cars`: Git allows no square brackets in branch names |
| Worktree folder | `1.2.0-parked-cars`, or the name T3 makes from the branch |

The run marks go after the number: `[1.2.0] ⏳ <name>: ждёт прогона (<device>)`.
Work without a release and the shared thread "Оркестратор" have no
number. When a task moves to another release, rename its thread. Branches made
before this rule keep their names, and so does a branch that is already in use.

## Roles

- **The owner** picks the contents, accepts the look and says when to publish. The owner
  talks in the threads, not on GitHub: their word in the thread is the approval.
  Do not wait for a GitHub review or ask for a comment there.
- **The orchestrator**, the T3 thread titled "Оркестратор", agrees the contents of releases
  with the owner, cuts the release branch, merges it into `main` and tags.
- **The release manager**, one thread per release such as `[1.4.0] Релиз`, coordinates the
  work threads, finishes the branch, opens its pull request into `main` and requests the run.
- **A runner**, one thread per run, measures the release. See
  [RUN-QUEUE.md](performance/RUN-QUEUE.md).
- **Work threads** finish their branches and take them into the release branch.

[TEAM.md](agents/TEAM.md) says how long their sessions live and where they keep their state.

| Step | Who | Needs the owner's word |
| --- | --- | --- |
| Push a task branch, open its pull request into `release/**` | Work thread | No |
| Review and CI | Agents and GitHub | No |
| Merge into `release/**` | Work thread | Yes, in that thread |
| Push the run report to the release branch, set the device checks | Runner | No |
| Merge the release into `main`, tag | Orchestrator | Yes, in "Оркестратор" |

The repository is public. Pushed branches, pull requests and their pictures are visible
to everyone, so keep private data out of them.

## How much process a task needs

| Task | Steps |
| --- | --- |
| Small edit | Code, tests, the owner's look |
| Ordinary | The same, with a code review of the branch before the owner's look |
| Large or unclear | Grilling, a spec in a GitHub Issue, code, code review, the owner's look |

Settle a visual question with a prototype and not a written spec. Decisions that
outlive the task go to `docs/adr/`.

## A task pull request

1. Finish the code and the tests, then push the branch and open a pull request into the
   release branch. Say what changed for visitors, show before and after pictures of a
   visual change, and name the [device risk](performance/RUN-QUEUE.md#which-device) or
   "none".
2. Review the code, unless it is a small edit. Put the result in one comment: what was
   found and what was fixed.
3. Bring the branch up to date with the release branch and wait for green CI.
4. Show the owner the result in the thread and ask for the merge.
5. After the owner's word, merge with a merge commit.

CI allows stale loading posters here. Do not run `make posters` in a task branch: they
would conflict in every pull request. Locally, `make test ALLOW_STALE_POSTERS=1` does the
same.

A branch that builds on another task waits until that task is merged. Its pull request
then shows only its own changes.

## Making a release

1. The owner agrees the contents. When the previous release is live, cut `release/X.Y`
   from `main`.
2. Task pull requests collect there. A task that is not ready moves to the next release.
3. When the owner says the release is complete, run `make posters`, date the version in
   [CHANGELOG.md](../CHANGELOG.md), and check with `make lint` and `make deploy-dry-run`.
4. Open the pull request from the release branch into `main`. Review how the tasks
   work together. Each one has had its own review already.
5. Request [the device run](performance/RUN-QUEUE.md) of that commit. The checks "Iris Xe"
   and "Samsung" in the pull request stay open until they are measured, not needed
   or waived.
6. When all checks are green, the owner looks at the build once more and says to publish.
7. Merge the pull request, then tag the merge commit:

   ```sh
   git fetch origin
   git tag -a vX.Y.Z -m "vX.Y.Z" origin/main
   git push origin vX.Y.Z
   ```

8. When CI is green, publish the notes of this version with
   `gh release create vX.Y.Z --verify-tag --notes-file <file>`.
9. When the release is live and checked, the release manager passes open debts to the
   orchestrator and removes the worktrees: the task ones and `release/X.Y`. See
   [Cleaning up worktrees](#cleaning-up-worktrees).

GitHub protects `main`: a pull request, the full CI check, both device checks, and a
branch that is up to date with `main`. The merged code is then exactly the measured code.

**One release at a time.** Every release branch, minor, major or patch, starts from the last
published release, never from another release branch. Until the current release is live,
threads for the next one only discuss and plan: no code changes and no task
branches. A regression or a patch can still change what the next release starts from.

**A patch goes first.** Cut `release/X.Y.Z` from `main`, take only its own change through
the same steps. If a minor or major release is already in work, merge `main` into its
branch after the patch is live. The device
checks are usually "not needed" for a patch without rendering changes.

**Dependabot opens its pull requests into `main`.** Do not merge them there. Take an
ordinary update into the open release branch as a task, and an urgent vulnerability
as a patch, on the owner's word. See
[Dependency updates](DEPLOYMENT.md#dependency-updates).

The changelog is written by hand, for visitors. Commit subjects here have no
`feat:` or `fix:` prefixes, so `commit-and-tag-version` would generate empty lists.

## Cleaning up worktrees

Each worktree takes about 270 MB. Keep those of a release until it is live: a regression
from the device run is fixed there. Then remove each one that passes these checks:

- its last commit is in `main`: `git merge-base --is-ancestor <branch> origin/main`;
- `git status` is clean and no process runs in it;
- its ignored files, mostly in `build/`, hold nothing worth keeping. Name drafts such
  as sounds or recordings to the owner first.

Use `git worktree remove <path>` without `--force`, so Git refuses if something is left.
Keep the branches. Leave unmerged work, such as research, and tell the owner about it.
Clear old recordings in `build/bench` after the owner agrees.

## Going back

Check out the last good tag in a clean worktree and follow
[Restore an earlier release](DEPLOYMENT.md#restore-an-earlier-release). Never move or
reuse a published tag. Ship the fix as the next patch.

The availability check runs its script from `main` against production every 15 minutes,
also between the merge of a release and its tag. Keep `--uptime` valid for the version
that is still live.
