# Build and deploy the walk

The first public deployment closes P0 with the untextured walk. P1 adds
materials after that release. GitHub Actions runs the build and checks on pull
requests targeting `main` and on pushes to `main`.

## Prepare Cloudflare

Install the Cloudflare CLI (`cf`). This deployment was verified with `cf` 1.2.0.
If needed, run `cf auth login` and sign in with the account that manages
`pavliukov.com`. [Install and sign in](https://developers.cloudflare.com/cf/get-started/)

[`cloudflare.config.ts`](../cloudflare.config.ts) configures the
`subotica-3d-explorer` Worker with the custom domain `subotica.pavliukov.com`.
It disables the `workers.dev` route and version preview URLs.
[Custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

## Verify without publishing

Run these commands from a clean checkout with Docker, Python 3, and `cf`.
The Docker build includes Node.js 24.

```sh
make check-snapshot
make import
make build
cmp build/import/scene.json build/walk/scene.json
cmp site/public/_headers build/walk/_headers
cmp docs/survey/subotica-2026-12-18.osm.gz build/walk/data/subotica-2026-12-18.osm.gz
cf deploy ./build/walk --dry-run
```

The dry run prepares `build/walk/` for an assets-only Worker and writes local
build output under `.cloudflare/`. It requires no login. The upload directory
contains the built application, generated scene, and sanitized OSM extract.
The footer links to both data downloads and their license. Survey review files
stay outside the upload directory.
[Deploy a static assets directory](https://developers.cloudflare.com/cf/projects/#deploy-a-static-assets-directory)

The build includes `site/public/_headers` for Workers Static Assets. Browser
caches can keep fingerprinted JS and CSS for one year. The home page and
`scene.json` use Cloudflare's default revalidation so they can pick up new
releases. [Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)

Serve the build with `make serve` and run the same HTTP check used in CI:

```sh
python3 scripts/check_walk_http.py http://127.0.0.1:8080/
```

## Publish the walk

Build the approved source and run the checks above. Record the source revision
and the SHA-256 of `build/walk/scene.json`. From the repository root, run:

```sh
cf deploy ./build/walk
```

Confirm that the output shows `Deploy complete`, the `subotica-3d-explorer`
Worker, and the `subotica.pavliukov.com` custom domain. Record the `Current
Version ID`. You can also confirm the domain in **Workers & Pages → Settings →
Domains & Routes**.

## Verify the published release

Keep the release build on disk and run:

```sh
python3 scripts/check_walk_http.py https://subotica.pavliukov.com/
```

Expect HTTP `200` for the page, its local JavaScript and CSS, and `scene.json`.
The final `Scene SHA-256 verified` line confirms that the public scene matches
`build/walk/scene.json`. Pass `--scene /path/to/release/scene.json` when checking
from a different checkout. The same command can monitor the published release.

Open the public site in a browser and confirm that the scene loads. Walk the
route, switch to overhead view, and confirm that the OSM attribution and both
data downloads are visible and work. The status area reports scene loading and
WebGL failures. Browser developer tools provide more detail.

## Restore an earlier release

Rebuild the last known good commit in a separate clean checkout. From the
checkout containing `cloudflare.config.ts`, run `cf deploy` with the absolute
path to the restored `build/walk/` directory. Rerun the public HTTP check with
`--scene` pointing to the restored `scene.json`, then repeat the browser checks.
