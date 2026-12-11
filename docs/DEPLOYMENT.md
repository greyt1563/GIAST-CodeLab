# Deployment

Giast CodeLab is a set of static files. The recommended deployment is the Docker image (Nginx), but any static web server that can answer unknown paths with `index.html` works.

## 1. Requirements

- A Linux server (or any machine) with Docker Engine 24+ and the Docker Compose plugin.
- About 1.5 GB of free disk space for the build (the final image is about 280 MB).
- Network access to `registry.npmjs.org` and Docker Hub during the build. The running site needs no outbound network.

## 2. Get the source

Unzip `GIAST_CODELAB_MVP.zip` (or clone your repository) and open a terminal in the `giast-codelab` folder.

## 3. Configure (optional)

```bash
cp .env.example .env
```

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8080` | Host port the site is published on |
| `BASE_PATH` | `/` | Serve under a sub-path such as `/codelab/` (see section 7) |
| `VITE_SOURCE_URL` | empty | Public URL of your source repository, shown on `/source` |
| `VITE_COLAB_GITHUB_PATH` | empty | `owner/repo/blob/branch/public/notebooks` of a **public** GitHub repository holding the notebooks; turns on one-click "Open in Colab" links |

`.env` must never contain secrets; the app has none.

## 4. Build and start

```bash
docker compose up -d --build
```

This builds the image in two stages (Node 22: `npm ci` + `npm run build`; Nginx 1.29: serves `dist/`) and starts the container `giast-codelab` with a health check, a read-only file system and restart `unless-stopped`.

Behind a TLS-inspecting corporate proxy, `npm ci` may fail with certificate errors. Pass the proxy's CA as a build secret (it is not stored in the image):

```bash
docker build --secret id=npm_ca,src=/path/to/proxy-ca.pem -t giast-codelab:latest .
docker compose up -d --no-build
```

## 5. Check it

```bash
docker compose ps                                  # STATUS shows (healthy) after ~10 s
curl -fsS http://localhost:8080/healthz            # ok
curl -I  http://localhost:8080/courses/logic-bloom/modules/code-explorers/week-01   # 200, text/html
```

Then open http://localhost:8080 in a browser, open a Logic Bloom Week 7 lesson, press "Open the Scratch workspace" and check that the editor loads.

To run the browser tests against the container:

```bash
E2E_BASE_URL=http://localhost:8080 npx playwright test
```

## 6. HTTPS and a domain (giast.xyz)

The container speaks plain HTTP on port 8080. Put it behind your usual TLS terminator (Caddy, Traefik, an Nginx reverse proxy, or a cloud load balancer) and forward `giast.xyz` to `http://<host>:8080`. Example with Caddy:

```
giast.xyz {
    reverse_proxy 127.0.0.1:8080
}
```

HTTPS matters: browsers only offer persistent storage and some audio features on secure origins.

## 7. Serving under a sub-path

To serve at `https://example.org/codelab/`:

1. Set `BASE_PATH=/codelab/` in `.env` and rebuild (`docker compose up -d --build`). All asset URLs, the router and the Scratch editor then use `/codelab/`.
2. In your front proxy, forward `/codelab/` to the container **with the prefix removed** (the container still serves at `/`). Caddy: `handle_path /codelab/* { reverse_proxy 127.0.0.1:8080 }`.

A sub-path build was checked with `vite preview` (lesson page, Scratch editor and `/source` all worked); the reverse-proxy step has not been tested.

## 8. Other static hosts

Run `npm ci && npm run build` and upload `dist/`. Configure the host so that:
- paths that are not files return `/index.html` with status 200 (single-page app);
- `.ipynb` files are served as downloads;
- the security headers in `docker/security-headers.conf` are added (recommended).

## 9. Scratch media library

When a student opens "Choose a Sprite/Sound/Backdrop" in the editor, the library pictures and sounds are loaded from the Scratch Foundation's server `cdn.assets.scratch.mit.edu`. Everything else is served locally. To change this, edit `public/scratch/config.js` before building:
- `libraryAssetHost: ''` disables the library downloads (the library will show empty thumbnails); also remove the host from the CSP in `docker/security-headers.conf`;
- or point it at your own mirror that serves `/internalapi/asset/<md5>.<ext>/get/`.

## 10. AGPL source offer

`npm run build` creates `dist/source/giast-codelab-source.zip` from the exact source that was built, and `/source` links to it and to the exact upstream AGPL packages. If you change the code, rebuild so the offered source matches what runs. To also serve the upstream AGPL package tarballs from your own server (about 200 MB, needs network during the build), run the build with `INCLUDE_UPSTREAM_SOURCE=1`.

## 11. Update, stop, remove

```bash
docker compose up -d --build     # rebuild and restart after changes
docker compose logs -f           # Nginx logs
docker compose down              # stop and remove the container
```

Students' work lives in their own browsers, so redeploying never deletes it. It is tied to the site's origin: moving to a different domain means students start with empty storage (they can re-import downloaded `.sb3` files).
