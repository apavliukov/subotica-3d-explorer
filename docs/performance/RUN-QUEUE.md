# Device runs

Several agent threads work in parallel, each in its own worktree. The
Iris Xe laptop and the Samsung phone can record one build at a time, and the
owner also uses them. Each run has its own thread, the runner, which takes the device,
measures one plan, writes the report and is archived. The owner limited runs to the last
check before a release on 28 December 2026, and replaced the permanent dispatcher
with runners on 1 January 2027.

[BENCHMARK.md](BENCHMARK.md) explains the commands and
[README.md](README.md#acceptance-budget-v2) the budget. This file covers who
runs what, and when. [TEAM.md](../agents/TEAM.md) describes the roles.

## When a run happens

A run is the final green tick before a release, after the automated tests.
It does not follow each change or each task pull request.

1. Task pull requests are reviewed, accepted by the owner and merged into the release branch.
2. The release manager finishes the branch and opens its pull request into `main`.
3. The release manager requests the run of that commit.
4. A runner measures it against `main`, which is the previous release.
5. No regression: the owner releases. A regression: investigate the cause, fix it in a
   task pull request, and run again.

Reported lag or stutter is a reason to investigate, but a device run still needs
the owner's word. The owner can ask for an early run at any time, for example when
a risky idea is worth measuring before it is finished. A thread may
suggest this, but does not request it on its own.

## Does a change need a run?

| Change | Run |
| --- | --- |
| Rendering, geometry, textures, lighting, animation or other per-frame work | Yes |
| Text, documentation, translations or tests | No |
| In doubt | Yes |

The work thread names the device risk of its change in its pull request. The release
manager collects them for the request.

## Which device

**Iris Xe: every run.** It is the weaker target and usually free. It gets the full
comparison with `main`.

**Samsung: a short check, about five minutes, only for a risk that Iris cannot
show:**

- new shaders or effects, because a phone compiles them differently;
- drawing that never rests, because of heat and battery;
- large textures or much more memory;
- touch controls.

The phone records only the new build, because the budget limits are absolute.
Compare it with `main` there only after a miss. In every device batch of
28 December 2026 the phone held 60 FPS, while Iris fell to about 45 to 55 at golden
hour. The phone stopped at its 60 Hz limit, so its headroom is unknown.

The owner uses the phone. Do not hold the Iris run for it. The release still
needs the phone check when one of these risks applies, unless the owner waives it.

## Requesting a run

The release manager requests every run: that of the release, and an early one that the
owner asked for. A work thread passes the owner's wish on to the release manager.

1. Check that the work is committed and pushed, CI is green and the owner has explicitly
   accepted it. Otherwise do not start a run.
2. Launch a thread with `t3_thread_launch` in the main checkout, on Sonnet, titled
   `[1.4.0] Прогон: Iris`, `Прогон: Samsung` or `Прогон: Iris и Samsung`.
   The owner's word for the run covers the new thread. The first message is the plan:

   ```text
   Run plan. Follow "Runner rules" in docs/performance/RUN-QUEUE.md of the release branch:
   git show origin/release/X.Y:docs/performance/RUN-QUEUE.md
   Pull request, branch and commit:
   Compare with: main, or which build
   Devices:
   Phone risk: none, or which one from the list above
   Risky places: where a visitor sees the change, with coordinates if possible
   Settings: lights and URL parameters that matter
   Accepted by the owner: when, and in which thread
   Tests: result
   Report to: link of the release manager's thread
   ```

3. Note the run in the state file, set the title mark and end the turn. Do not wait, poll
   or start a device run.
4. When the result arrives, check that the report is pushed, record the result and archive
   the runner's thread.

## Checks in the pull request

The pull request of a release into `main` has two required checks, "Iris Xe" and
"Samsung". They are commit statuses, set by hand:

```sh
gh api "repos/apavliukov/subotica-3d-explorer/statuses/<full commit SHA>" \
  -f context='Iris Xe' -f state=success \
  -f description='No regression, measured on 1a2b3c4' -f target_url='<link to the report>'
```

| Result | State | Description | Set by |
| --- | --- | --- | --- |
| Queued or being measured | `pending` | `Waiting for the device` | Runner |
| Measured, no regression | `success` | `No regression, measured on <commit>` | Runner |
| Regression | `failure` | What got slower, and where | Runner |
| No risk for this device | `success` | `Not needed: <reason>` | Release manager |
| The owner waived the run | `success` | `Waived by the owner on <date>` | Whoever got the owner's word |

Never write "no regression" for a run that did not happen.

A status belongs to one commit, so any new commit opens both checks again. The runner
commits the report and its files under `docs/performance/` to the release branch,
pushes, and sets the statuses on that new commit. Carry a result over to a later commit
only when nothing that a visitor downloads has changed:

```sh
git diff --stat <measured commit> <new commit> -- site scripts docs/survey Dockerfile
```

An empty output allows it. So does a change of tests only. Anything else needs a new run
of the places it touches, or the owner's waiver.

## Thread titles

T3 has no custom statuses, so the title shows the state. Keep the plain
name of the thread after the mark, and the release number such as `[1.2.0]`
before it. T3 itself shows when a thread is done or
needs input, so there is no mark for that. The marks go on the thread of the release
manager.

| Title | Meaning |
| --- | --- |
| `⏳ <name>: ждёт прогона (<device>)` | Queued or being measured |
| `✅ <name>: можно вливать` | Measured without a regression, or the owner waived the run |
| `❗ <name>: просадка` | The run found a regression |
| `<name>` | At work, or waiting for the owner's review |

The release manager removes the mark when the code changes again: the result no longer
fits. If the change needs a run, the owner accepts it first, then a new run starts.

The runner keeps its title. It adds `📱` or `💻` after the release number while it waits
for the owner to connect the phone or the laptop.

## What the owner says

| Answer | Where | Effect |
| --- | --- | --- |
| "телефон готов" or "ноутбук готов" | Runner | Starts the run on that device |
| "позже" | Runner | The plan waits. The runner releases the device |
| "выпускаем без прогона" | Release manager | Sets the checks to "Waived by the owner" and records the run as debt in `build/state/project.md`, through the orchestrator. It is measured on `main` after the release |

A waived run never waives tests or the visual review. The owner alone
decides on merge and release.

## Runner rules

- Only a runner touches Iris and Samsung, and only for its own plan.
- Without the owner's explicit acceptance in the plan, do not start. Answer once with
  what is missing.
- Take the device before anything else, see [Device lock](#device-lock).
- Check the device. If it is not ready, mark the title, release the lock and end the turn.
  Do not poll: the owner writes when it is ready.
- By default compare the pull request's commit with `main`, three rounds, reversing the
  order every other round. Build in a temporary clone, never in a work tree.
- After a regression, name the section and light that regressed and finish. The release
  manager gives the cause to a work thread. If that thread needs the merge commits of the
  tasks measured one by one, on that section only, this is a new plan for a new runner.
  Do not measure branches alone in advance, unless the owner asks.
- Check that the route reaches the risky places. The classic route misses
  much of the square. State what the run did not cover.
- A result is valid for the commit it measured. See
  [the checks](#checks-in-the-pull-request) for later commits.
- Push only the report to the release branch, nothing else.
- Write everything that matters into the report: the context of this thread is not kept.
  If nothing is pushed, as after an early run, send the numbers in the result.
- Release the lock, clear the temporary clone and the profiles, and name the folder with the
  raw data.
- Send the release manager the result once, with the report and the commit that carries
  the statuses. The release manager updates its own title.

## Device lock

The locks are `build/state/iris.lock` and `build/state/samsung.lock` in the main checkout.
Take one in a single step, which fails if it exists:

```sh
mkdir -p build/state
(set -o noclobber; echo "<thread link>, <commit>, $(date -Is)" > build/state/iris.lock)
```

If it is taken, say by whom, and end the turn. Remove only your own lock, also after a
failed run. A lock whose thread is finished or archived is stale: ask the owner before you
remove it.

One recording takes about six minutes on the classic route, so three rounds of
two builds take about 35 minutes on Iris. Extra routes add to that. The phone can
record at the same time.
