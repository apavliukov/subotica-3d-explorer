# Device run queue

Several agent threads work in parallel, each in its own worktree. The
Iris Xe laptop and the Samsung phone can record one build at a time, and the
owner also uses them. One T3 thread, the dispatcher ("Прогоны"), runs both
devices for everyone. The owner agreed to this scheme on 28 December 2026, and
the same day limited runs to the last check before a release.

[BENCHMARK.md](BENCHMARK.md) explains the commands and
[README.md](README.md#acceptance-budget-v2) the budget. This file covers who
runs what, and when.

## When a run happens

A run is the final green tick before a release, after the automated tests.
It does not follow each change or each task pull request.

1. Task pull requests are reviewed, accepted by the owner and merged into the release branch.
2. The release manager finishes the branch and opens its pull request into `main`.
3. The release manager requests the run of that commit.
4. The dispatcher measures it against `main`, which is the previous release.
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

The release manager requests the run of a release. A work thread requests only an early
run that the owner asked for.

1. Check that the work is committed and pushed, CI is green and the owner has explicitly
   accepted it. Otherwise do not send a request.
2. Find the dispatcher with `t3_thread_list` and `titleContains` "Прогоны".
3. Send it one message with `t3_thread_send`:

   ```text
   Run request
   Pull request, branch and commit:
   Phone risk: none, or which one from the list above
   Risky places: where a visitor sees the change, with coordinates if possible
   Settings: lights and URL parameters that matter
   Accepted by the owner: when, and in which thread
   Tests: result
   ```

4. Set the thread's own title and end the turn. Do not wait, poll or start
   a device run.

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
| Queued or being measured | `pending` | `Waiting for the device` | Dispatcher |
| Measured, no regression | `success` | `No regression, measured on <commit>` | Dispatcher |
| Regression | `failure` | What got slower, and where | Dispatcher |
| No risk for this device | `success` | `Not needed: <reason>` | Release manager |
| The owner waived the run | `success` | `Waived by the owner on <date>` | Whoever got the owner's word |

Never write "no regression" for a run that did not happen.

A status belongs to one commit, so any new commit opens both checks again. The dispatcher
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
needs input, so there is no mark for that. The marks go on the thread that requested
the run: the release manager's for a release, a work thread's for an early run.

| Title | Meaning |
| --- | --- |
| `⏳ <name>: ждёт прогона (<device>)` | Queued or being measured |
| `✅ <name>: можно вливать` | Measured without a regression, or the owner waived the run |
| `❗ <name>: просадка` | The run found a regression |
| `<name>` | At work, or waiting for the owner's review |

A work thread removes its own mark when it starts changing the code again:
the request or result no longer fits. If the change needs a run, the owner accepts
it first, then the thread sends a new request.

The dispatcher uses its own title and updates it at every change:

| Title | Meaning |
| --- | --- |
| `▶️ Прогоны: идёт <device> · ждут N` | Recording. Leave the device alone |
| `📱 Прогоны: подключи телефон · ждут N` | Needs the phone |
| `💻 Прогоны: подключи Iris · ждут N` | Needs the laptop |
| `Прогоны: очередь пуста` | Nothing to do |

N counts accepted requests that are waiting, not those being measured.

## What the owner says

The owner answers in the dispatcher thread.

| Answer | Effect |
| --- | --- |
| "телефон готов" or "ноутбук готов" | Starts the queue on that device |
| "выпускаем без прогона" | Sets the checks to "Waived by the owner" and records the run as debt. It is measured on `main` after the release |
| "позже" | Leaves the queue as it is |

A waived run never waives tests or the visual review. The owner alone
decides on merge and release.

## Dispatcher rules

- Only the dispatcher runs Iris and Samsung.
- Refuse a request without the owner's explicit acceptance. Do not queue it or build
  it. Answer once with what is missing.
- Measure a release once, from its pull request into `main`.
- Check the device first. If it is not ready, name it in the title and stop.
  Do not poll: the owner writes when it is ready.
- By default compare the pull request's commit with `main`, three rounds, reversing the
  order every other round. Build in a temporary clone, never in a work tree.
- After a regression, find the cause from the section and light that
  regressed. If that is not enough, measure the merge commits of the tasks one by one on
  Iris, on that section only. Do not measure branches alone in advance, unless the owner asks.
- Check that the route reaches the risky places. The classic route misses
  much of the square. State what the run did not cover.
- A result is valid for the commit it measured. See
  [the checks](#checks-in-the-pull-request) for later commits.
- Push only the report to the release branch, nothing else.
- Send the requesting thread its result once and update its title. Use ✅ when
  there is no regression. After an early run of unaccepted work use the
  plain name and say that the review is open.
- Keep the live queue in `build/bench/queue.md` of the main checkout:
  requests, state, results and debts. Git ignores it. It is the record to
  read after a context compaction.

One recording takes about six minutes on the classic route, so three rounds of
two builds take about 35 minutes on Iris. Extra routes add to that. The phone can
record at the same time.
