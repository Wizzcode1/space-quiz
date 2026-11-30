# Deploy

The production app is hosted over HTTPS on GitHub Pages:

<https://wizzcode1.github.io/space-quiz/>

## Configure the repository

In **Settings > Pages**, set **Source** to **GitHub Actions**. The repository
workflow then builds and deploys every push to `master`; it can also be run
manually from the **Actions** tab.

The build command supplies `/space-quiz/` as Angular's `base-href`, because the
site is served from a repository subpath rather than a custom domain.

## Manual production build

```powershell
pnpm install --frozen-lockfile
pnpm build --base-href /space-quiz/
```

The deployable output is `dist/space-quiz/browser`.

## QR code

Generate the checked-in `qr.svg` for the production URL:

```powershell
pnpm qr
```

To generate it for a different HTTPS deployment, pass a URL or set `APP_URL`:

```powershell
pnpm qr https://example.com
$env:APP_URL = 'https://example.com'
pnpm qr
```

Only absolute HTTP(S) URLs are accepted.
