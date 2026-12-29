# GitHub Issues

Store issues and specs in GitHub Issues. Run the following commands with
`GH_REPO=apavliukov/subotica-3d-explorer` set in the shell.

- Publish with `gh issue create --title "..." --body-file -`. Pass the body on stdin.
- Fetch with `gh issue view <n> --json number,title,body,labels,comments`.
- Find issues with `gh issue list --state open` and optional `--label` filters.
- Comment with `gh issue comment <n> --body "..."`.
- Change labels with `gh issue edit <n> --add-label "..."` or `--remove-label`.
- Close with `gh issue close <n> --comment "..."`.

**PRs as a request surface: no.** Pull requests carry finished work, see
[the release rules](../RELEASING.md#a-task-pull-request).

## Wayfinding

Keep Notes, Decisions-so-far and Fog in one issue labelled `wayfinder:map`.
Create child issues with `gh issue create --parent <map>`, labelled
`wayfinder:<type>` for research, prototype, grilling or task. If unavailable,
list children in the map and start each child with `Part of #<map>`.

Use GitHub issue dependencies or record `Blocked by: #<n>` in the child.
Pick the first open, unassigned child in map order whose blockers are closed.
Claim it with `gh issue edit <n> --add-assignee @me` before starting.
Comment with the answer, close the child and link the decision from the map.
