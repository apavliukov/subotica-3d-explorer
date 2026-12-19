# Build and deploy the walk

The first public deployment closes P0 with the untextured walk. P1 adds
materials after that release. GitHub Actions runs the build and checks on pull
requests targeting `main` and on pushes to `main`.

## Prepare Cloudflare

Sign in with the Cloudflare account that hosts the personal site.
The Wrangler config assigns `subotica.pavliukov.com` as this Worker's custom
domain. Check the binding in **Workers & Pages → Settings → Domains & Routes**
after the first deploy.
[Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

## Verify without publishing

From a clean checkout with Docker and Node.js 24:

```sh
make check-snapshot
make import
make build
cmp build/import/scene.json build/walk/scene.json
cmp site/public/_headers build/walk/_headers
cmp docs/survey/subotica-2026-12-18.osm.gz build/walk/data/subotica-2026-12-18.osm.gz
CLOUDFLARE_SEND_METRICS=false npx --yes wrangler@4.176.0 deploy --dry-run
```

The Wrangler config points at `build/walk/` and disables both the
`workers.dev` route and preview URLs. The dry run requires no login.
The upload directory contains the built application, the generated scene and
the sanitized OSM extract. The footer links to both data downloads and their
license. Survey review files stay outside the upload directory.
[Wrangler deploy](https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy)

The build includes `site/public/_headers` for Workers Static Assets. Browser
caches can keep fingerprinted JS and CSS for one year. The home page and
`scene.json` use Cloudflare's default revalidation so they can pick up new
releases. [Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)

Serve the build with `make serve` and run the same HTTP check used in CI:

```sh
python3 scripts/check_walk_http.py http://127.0.0.1:8080/
```

## Publish the untextured baseline

1. Build the approved source in a clean directory and run the checks above.
   Record the source revision and the SHA-256 of `build/walk/scene.json`.
2. Run `npx --yes wrangler@4.176.0 login`, then run
   `npx --yes wrangler@4.176.0 deploy` from the repository root. Record the
   deployed version shown by Wrangler. On first deploy Wrangler creates the
   Worker and attaches its configured custom domain.
3. Run `python3 scripts/check_walk_http.py https://subotica.pavliukov.com/` with the public home
   page URL and the expected release build still on disk. In a browser,
   confirm the scene loads, walk the route, switch to overhead view and
   confirm that the OSM attribution and data downloads are visible.

Use the same HTTP check for monitoring once the walk has a public URL. Pass
`--scene` with the approved release's scene file when monitoring from a
different checkout. Build and local probe failures appear in Actions. The walk
shows load and WebGL failures in its status area, and browser developer tools
provide details.

To restore an earlier release, rebuild the last known good commit from a clean
checkout and redeploy to the same Worker. Use the configured custom domain
and rerun the HTTP and browser checks against the known good
build. [Wrangler route settings](https://developers.cloudflare.com/workers/wrangler/configuration/#source-of-truth)
