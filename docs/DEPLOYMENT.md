# Build and deploy the walk

GitHub Actions checks pull requests and pushes to `main` and `release/**`. Only a
version tag publishes. [RELEASING.md](RELEASING.md) covers how a release is made.
Production deployment is opt-in.

## Prepare Cloudflare

Use Node.js 24 and npm. The Makefile runs Wrangler 4.176.0 via npx.
For a manual deployment, run `npx wrangler@4.176.0 login` with the account
that manages `pavliukov.com`.

[`wrangler.json`](../wrangler.json) configures the
`subotica-3d-explorer` Worker with the custom domain `subotica.pavliukov.com`.
It disables the `workers.dev` route and version preview URLs.
[Custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

## Verify without publishing

Run from the repository root. Each command from `make build` down includes
the previous checks; `make lint` is separate, and CI runs it first.

| Command | Requirements and checks |
| --- | --- |
| `make lint` | Docker runs ESLint, the type check and the Prettier check on the client. |
| `make build` | Docker runs the Node.js 24 tests against the generated scene and builds the Vite client in a fresh directory. A successful build replaces `build/walk/`. |
| `make verify` | Docker and Python 3 check the snapshot, independent scene import, headers, OSM extract, asset limits and local HTTP responses. |
| `make deploy-dry-run` | Adds Wrangler validation. CI runs this command. |

The dry run bundles `site/worker.js` alongside the static assets without
publishing. Matching assets are served directly. The Worker handles error
reports and returns 404 for unknown paths. The upload directory
contains the built application, generated scene, and sanitized OSM extract.
The footer credits OpenStreetMap, links the ODbL and the source repository. Survey review files
stay outside the upload directory.
[Deploy a static assets directory](https://developers.cloudflare.com/cf/projects/#deploy-a-static-assets-directory)

The build includes `site/public/_headers` for Workers Static Assets. Browser
caches can keep fingerprinted JS and CSS for one year. The home page and
`scene.json` use Cloudflare's default revalidation so they can pick up new
releases. [Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)

The content security policy in `_headers` allows only the site's own files, the inline
script of `index.html` by its hash, and Cloudflare Web Analytics, which Cloudflare adds
to the pages. After an edit of that inline script, `make test` fails and shows the new
hash. Put no `style` attribute into HTML strings: set `element.style` from code. Local
servers do not send these headers, so check a change that loads something new, such as
another host, a worker or a blob, with the policy applied.

Serve the build with `make serve` and run the same HTTP check used in CI:

```sh
python3 scripts/check_walk_http.py http://127.0.0.1:8080/
```

## Publish the walk

From the repository root, run the following command to rebuild, verify and
publish. Record the source revision and the scene SHA-256 from the output.

```sh
make deploy
```

Confirm that the output shows `Deploy complete`, the `subotica-3d-explorer`
Worker, and the `subotica.pavliukov.com` custom domain. Record the `Current
Version ID`. You can also confirm the domain in **Workers & Pages → Settings →
Domains & Routes**.

## Enable automatic deployment

Set GitHub Actions repository secrets `CLOUDFLARE_ACCOUNT_ID` and
`CLOUDFLARE_API_TOKEN` for the target account. Use a token scoped to the
Worker and its custom domain. Set the Actions repository variable
`DEPLOY_PRODUCTION` to `true` to publish on tags such as `v1.1.0`. Remove it
to disable automatic publishing. Only the publish step receives credentials.
It uploads the same directory that passed validation and runs `make check-live`.
A failed public check fails the job without rolling back the deployment.

## Verify the published release

Keep the release build on disk and run:

```sh
make check-live
```

Expect HTTP `200` for the page, its local JavaScript and CSS, and `scene.json`.
The final `Scene SHA-256 verified` line confirms that the public scene matches
`build/walk/scene.json`. The probe also checks JS and CSS references against
the release index and compares each asset byte for byte. To use another build,
run `python3 scripts/check_walk_http.py https://subotica.pavliukov.com/ --scene /path/to/release/scene.json`
with the complete release directory alongside the scene.

Open the public site in a browser and confirm that the scene loads. Walk the
route, switch to overhead view, and confirm that the OSM attribution and both
data downloads are visible and work. The status area reports scene loading and
WebGL failures. Browser developer tools provide more detail.

## Dependency updates

[`dependabot.yml`](../.github/dependabot.yml) asks for new versions on the 1st and 15th
of each month. A version must be a week old. Security alerts and their pull requests
do not wait for that schedule.

- Dependabot reads the file from `main` and opens its pull requests there. They are a
  signal: never merge one into `main` directly.
- Take an ordinary update into the current release branch as a task of its own, and
  close the pull request if Dependabot does not. An urgent vulnerability is a patch.
- Three.js and its types come in a pull request of their own. Read its
  [migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide), compare
  the picture, and name the device risk: it needs a run.
- New numpy, pyproj or shapely can change `scene.json`. Compare the scene before and after.
- Dependabot does not see Wrangler. Its version is in `ci.yml`, the Makefile, `wrangler.json`
  and this page.

## Monitoring

On the default branch, **Actions → Public walk availability** checks the
public page, attribution, local JS and CSS, and scene geometry every 15 minutes.
It retries twice after ten-second pauses. Use **Run workflow** for a manual
check and enable GitHub Actions failure notifications for alerts. Check the
last run time if alerts go quiet. Scheduled jobs can be delayed or disabled.
The check does not execute WebGL or require a local release.

```sh
python3 scripts/check_walk_http.py --uptime https://subotica.pavliukov.com/
```

In Cloudflare, open **Workers & Pages → subotica-3d-explorer → Observability →
Logs** and search for `walk-client-error`. The production client reports each
kind once per page load. Look for `scene`, `initialize`, `webgl-unavailable`,
`webgl-lost`, `runtime` and `rejection`. Match the bundle filename to a build.
Only runtime errors from that bundle include a line and column. Other events
use `0:0`. Reports omit cookies, exception text, stacks and page paths.
The endpoint validates headers and origin, but reports can be forged.
Cloudflare controls log retention and request metadata.

After publishing, block `scene.json` in browser developer tools and reload.
Expect a visible error, a POST to `/client-error` returning 204 and a `scene`
entry in Logs. Unblock the scene and reload. An unavailable page or missing
entry script cannot report its own failure.

## Restore an earlier release

From a clean checkout of the last good release tag, run
`make deploy` and `make check-live`. For older static releases, restore the
corresponding Cloudflare version and check whether logging is still active.

## Test on a phone

Run the Vite dev server on the local network and open the Network address
it prints on a phone in the same Wi-Fi network (not a guest network):

```sh
make dev DEV_HOST=0.0.0.0 PORT=5199
```

A machine with ufw drops the connection. Open the port to the home network
for the test, and close it again afterwards:

```sh
sudo ufw allow from 192.168.1.0/24 to any port 5199 proto tcp
sudo ufw delete allow from 192.168.1.0/24 to any port 5199 proto tcp
```
