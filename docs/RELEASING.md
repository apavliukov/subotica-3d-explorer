# Releases

The owner agreed to this scheme on 29 December 2026. It keeps new work going while
a release is being checked.

## Branches and tags

| Ref | Holds | Publishes |
| --- | --- | --- |
| `X.Y.Z/<task>`, such as `1.2.0/parked-cars` | One task in its own worktree | No |
| `main` | Accepted work for the next release | No |
| `release/X.Y` | One frozen release and its fixes | No |
| `vX.Y.Z` tag | The exact code of a release | **Yes, to production** |

[CI](../.github/workflows/ci.yml) checks every push to `main` and `release/**`.
On a version tag it runs the same checks, then publishes and compares the public
site with the build.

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
Work without a release and the shared threads "Оркестратор" and "Прогоны" have no
number. When a task moves to another release, rename its thread. Branches made
before this rule keep their names, and so does a branch that is already in use.

## Roles

- **The owner** picks the contents, accepts the look and says when to publish.
- **The release manager**, the T3 thread titled "Оркестратор", keeps the list, cuts the
  branch, reviews the whole release, merges, writes the changelog and tags.
- **The dispatcher**, the thread titled "Прогоны", measures it. See
  [RUN-QUEUE.md](performance/RUN-QUEUE.md).
- **Work threads** finish and review their own branches. They do not merge into a
  release branch or tag.

## How much process a task needs

| Task | Steps |
| --- | --- |
| Small edit | Code, tests, the owner's look |
| Ordinary | The same, with a code review of the branch before the owner's look |
| Large or unclear | Grilling, a spec in a GitHub Issue, code, code review, the owner's look |

Settle a visual question with a prototype and not a written spec. Decisions that
outlive the task go to `docs/adr/`.

## Making a release

1. The owner agrees the contents.
2. Cut `release/X.Y` from `main`. Work outside the release waits in its own branch
   or goes to `main` after the cut.
3. Merge accepted work that is still missing. Run `make posters` if the poster test
   fails, and commit the result.
4. Review the code from the last tag to the release branch. Fix what matters.
5. The dispatcher measures the release branch against the last tag. A later commit that
   affects rendering needs a new run of the places it touches, or the owner's waiver.
6. Date the version in [CHANGELOG.md](../CHANGELOG.md), then run `make lint` and `make deploy-dry-run`.
7. Push the release branch and wait for CI. The owner looks at the build once more.
8. After the owner's word, tag and push:

   ```sh
   git tag -a vX.Y.Z -m "vX.Y.Z" release/X.Y
   git push origin vX.Y.Z
   ```

9. When CI is green, publish the notes of this version with
   `gh release create vX.Y.Z --verify-tag --notes-file <file>`.
10. Merge the release branch into `main`.

A patch goes the same way on the existing `release/X.Y` branch. Take only its own
change: merging `main` would bring in the next release.

The changelog is written by hand, for visitors. Commit subjects here have no
`feat:` or `fix:` prefixes, so `commit-and-tag-version` would generate empty lists.

## Going back

Check out the last good tag in a clean worktree and follow
[Restore an earlier release](DEPLOYMENT.md#restore-an-earlier-release). Never move or
reuse a published tag. Ship the fix as the next patch.

`main` can be ahead of the public site. The availability check runs its script from
`main` against production, so keep `--uptime` valid for the released version.
