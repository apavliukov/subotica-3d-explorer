# Device run queue

Several agent threads work in parallel, each in its own worktree. The
Iris Xe laptop and the Samsung phone can record one build at a time, and the
owner also uses them. One T3 thread, the dispatcher ("Прогоны"), runs both
devices for everyone. The owner agreed to this scheme on 28 December 2026.

[BENCHMARK.md](BENCHMARK.md) explains the commands and
[README.md](README.md#acceptance-budget-v2) the budget. This file covers who
runs what, and when.

## Does a change need a run?

| Change | Run |
| --- | --- |
| Rendering, geometry, textures, lighting, animation or other per-frame work | Yes |
| Text, documentation, translations or tests | No |
| In doubt | Yes |

The work thread decides this itself. The owner should not have to think of it.

## Requesting a run

1. Commit the work in its branch.
2. Find the dispatcher with `t3_thread_list` and `titleContains` "Прогоны".
3. Send it one message with `t3_thread_send`:

   ```text
   Run request
   Branch and commit:
   Devices: Iris, Samsung or both
   Risky places: where a visitor sees the change, with coordinates if possible
   Settings: lights and URL parameters that matter
   Visual review: accepted by the owner, or still open
   ```

4. Set the thread's own title and end the turn. Do not wait, poll or start
   a device run.

Send the request even when the owner still has to look at the result.

## Thread titles

T3 has no custom statuses, so the title shows the state. Keep the plain
name of the thread after the mark. T3 itself shows when a thread is done or
needs input, so there is no mark for that.

| Title | Meaning |
| --- | --- |
| `⏳ <name>: ждёт прогона (<device>)` | Done, queued or being measured |
| `✅ <name>: можно вливать` | Reviewed and measured, or the owner waived the run |
| `❗ <name>: просадка` | The run found a regression |
| `<name>` | At work, or measured and waiting for the visual review |

A work thread removes its own mark when it starts changing the code again:
the request or result no longer fits. It sends a new request after the next
commit if the change needs one.

The dispatcher uses its own title and updates it at every change:

| Title | Meaning |
| --- | --- |
| `▶️ Прогоны: идёт <device> · ждут N` | Recording. Leave the device alone |
| `📱 Прогоны: подключи телефон · ждут N` | Needs the phone |
| `💻 Прогоны: подключи Iris · ждут N` | Needs the laptop |
| `Прогоны: очередь пуста` | Nothing to do |

N counts requests that are waiting, not those being measured.

## What the owner says

The owner answers in the dispatcher thread.

| Answer | Effect |
| --- | --- |
| "телефон готов" or "ноутбук готов" | Starts the queue on that device |
| "выпускаем без прогона" | Records the skipped run as debt. It is measured on `main` after the release |
| "позже" | Leaves the queue as it is |

A waived run never waives tests or the visual review. The owner alone
decides on merge and release.

## Dispatcher rules

- Only the dispatcher runs Iris and Samsung.
- Check the device first. If it is not ready, name it in the title and stop.
  Do not poll: the owner writes when it is ready.
- By default compare `main` with one combined build of all ready branches,
  three rounds, reversing the order every other round. Merge the branches
  in a temporary clone, never in a work tree.
- Measure a single branch only when the combined build regresses or the
  owner asks.
- Check that the route reaches the risky places. The classic route misses
  much of the square. State what the run did not cover.
- A result is valid for the commit it measured. A later commit that affects
  rendering needs a new request.
- Send each thread its result once and update its title. Use ✅ only when the
  owner has already accepted the visuals. Otherwise use the plain name and
  say in the message that the visual review is open.
- Keep the live queue in `build/bench/queue.md` of the main checkout:
  requests, state, results and debts. Git ignores it. It is the record to
  read after a context compaction.

One recording takes about six minutes on the classic route, so three rounds of
two builds take about 35 minutes per device, plus cooling on the phone.
Both devices can record at the same time.
