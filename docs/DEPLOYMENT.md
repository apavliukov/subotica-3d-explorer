# Build and deploy the walk

GitHub Actions checks pull requests targeting `main` and pushes to `main`.
Production deployment is opt-in.

## Prepare Cloudflare

Install the Cloudflare CLI (`cf`). This deployment was verified with `cf` 1.2.0.
If needed, run `cf auth login` and sign in with the account that manages
`pavliukov.com`. [Install and sign in](https://developers.cloudflare.com/cf/get-started/)

[`cloudflare.config.ts`](../cloudflare.config.ts) configures the
`subotica-3d-explorer` Worker with the custom domain `subotica.pavliukov.com`.
It disables the `workers.dev` route and version preview URLs.
[Custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

## Verify without publishing

Run from the repository root. Each command includes the previous checks.

| Command | Requirements and checks |
| --- | --- |
| `make build` | Docker runs the Node.js 24 tests against the generated scene and builds the Vite client in a fresh directory. A successful build replaces `build/walk/`. |
| `make verify` | Docker and Python 3 check the snapshot, independent scene import, headers, OSM extract, asset limits and local HTTP responses. |
| `make deploy-dry-run` | Adds Cloudflare CLI validation. CI runs this command. |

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
`DEPLOY_PRODUCTION` to `true` to publish on pushes to `main`. Remove it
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

## Restore an earlier release

Rebuild the last known good commit in a separate clean checkout. From the
checkout containing `cloudflare.config.ts`, run `cf deploy` with the absolute
path to the restored `build/walk/` directory. Rerun the public HTTP check with
`--scene` pointing to the restored `scene.json`, then repeat the browser checks.
