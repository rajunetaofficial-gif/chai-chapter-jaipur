# chai-chapter-jaipur

The Chai Chapter Jaipur café website, built with React, TypeScript, Vite and Tailwind CSS.

## Local development

```bash
npm ci
npm run dev
```

Open the local URL or the **Chai Chapter Mobile** network URL printed in the terminal on a device connected to the same network.

## Production build

```bash
npm run build
npm run preview
```

The production website is generated in `dist/`. The website runs without environment variables. Optional settings for local rendering and QA tools are documented in `.env.example`.

## Production SEO

The canonical production origin is `https://chaichapterjaipur.com`. Every build generates page-specific canonical URLs, social sharing image URLs, business schema links, `robots.txt` and `sitemap.xml` for this domain, without requiring an environment file. Set `SITE_URL` only if the public domain changes. Optional Google and Bing site verification values can also be supplied using `.env.example`.

After the domain is live, verify ownership of `chaichapterjaipur.com` in Google Search Console using its DNS TXT record, submit `https://chaichapterjaipur.com/sitemap.xml`, and verify that the host serves `404.html` with HTTP 404 for missing pages. The build adds `X-Robots-Tag: noindex` to Cloudflare's `pages.dev` hostnames to avoid indexing duplicate preview URLs.

## Cloudflare Pages deployment

Connect the `chai-chapter-jaipur` GitHub repository to a Pages project with these build settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework | Vite (React) |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |

Once the domain is registered, add `chaichapterjaipur.com` as a Cloudflare zone and use the assigned Cloudflare nameservers. In the Pages project's Custom domains settings, attach `chaichapterjaipur.com`, keeping its DNS record proxied. Wait for Cloudflare to activate HTTPS. Set a permanent redirect from `www.chaichapterjaipur.com` and the project's production `pages.dev` hostname to `https://chaichapterjaipur.com`, preserving request paths and query strings. Cloudflare's account-level Bulk Redirects can handle these redirects once the custom domain is active.

See [Cloudflare custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) and [Cloudflare Pages redirects](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/).

## Production security

Deploy the static `dist/` directory on Cloudflare Pages using `npm run build`. The build generates Cloudflare's `_headers` configuration, including the content security policy, HTTPS transport protection, clickjacking prevention and restricted browser permissions. Hashed JavaScript and CSS files use immutable caching. The local development server is restricted to local-network clients and should be used only for development.

The reservation form prepares an encoded WhatsApp message for the café's fixed booking number. It has no file-upload endpoint, database, server-side reservation account or payment processing. Keep credentials in the hosting provider's private settings and outside `public/`.

Use `npm run security:check` to audit dependencies and verify the production build. Dependabot can propose dependency updates for review.

For the final Cloudflare Pages project, use HTTPS and Cloudflare's default DDoS protection. On the production domain, enable appropriate WAF protections while allowing legitimate visitors and verified search crawlers. Enable two-factor authentication on the GitHub and Cloudflare accounts, restrict deployment access to authorized people, enable Dependabot alerts and security updates in GitHub, and review production deployments. In the event of an unauthorized deployment, revoke affected access and redeploy the last trusted commit.
