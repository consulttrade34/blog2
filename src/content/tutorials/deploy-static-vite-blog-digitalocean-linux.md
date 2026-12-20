---
title: "Deploying a Static Vite React Blog on DigitalOcean and Linux"
slug: "deploy-static-vite-blog-digitalocean-linux"
date: "2026-09-24"
updatedDate: "2026-11-30"
category: "Linux & Cloud"
tags: ["digitalocean", "linux", "nginx", "deployment"]
summary: "Step-by-step deployment walkthrough covering DigitalOcean App Platform static sites, SPA routing rules, automated sitemap builds, and hardened Nginx caching headers."
readingTime: "10 min read"
author: "Hannah Lindstrom"
featured: false
coverImage: "/src/assets/images/tutorial_linux_cloud_1797785892548.jpg"
---

A static Markdown blog compiled with Vite produces plain HTML, CSS, JavaScript, XML, and image assets. With zero database connections or persistent application servers to babysit, hosting becomes remarkably inexpensive, resilient to traffic spikes, and straightforward to lock down.

This tutorial covers both paths engineers use most often in production: deploying straight from Git to **DigitalOcean App Platform** as a zero-maintenance static site, and serving the exact same `dist/` directory from an **Ubuntu Linux Droplet with Nginx** when you want full control over headers, redirects, and TLS.

## Preparing Your Production Build Pipeline

Before pushing to any host, confirm that a clean production build outputs everything crawlers and ad networks expect inside `dist/`:

- `index.html` with default OpenGraph and meta descriptions
- `sitemap.xml` generated automatically from `src/content/tutorials/*.md`
- `robots.txt` pointing crawlers to the sitemap URL
- `ads.txt` at the domain root so AdSense can verify ownership
- Hashed JS and CSS bundles under `assets/` for aggressive browser caching

Test the build locally and inspect the output folder:

```bash
npm ci
npm run build
ls -la dist/
```

If you want to verify client-side routing (`/tutorials/resilient-custom-hooks-react`, `/about`, `/privacy-policy`) against the compiled output before deploying, preview it locally:

```bash
npm run preview
```

## Option 1: DigitalOcean App Platform (Static Site)

DigitalOcean App Platform handles Git-triggered builds, CDN distribution, HTTP/2, and automatic Let's Encrypt TLS certificates with no server patching required.

The most common pitfall when deploying a `BrowserRouter` React app to any static host is receiving a `404 Not Found` error when a visitor refreshes `/tutorials/my-post` directly. Setting the catch-all document to `index.html` solves this completely.

Create an optional App Spec file at `.do/app.yaml` in your repository root:

```yaml
name: codefield-blog
static_sites:
  - name: web
    github:
      repo: your-username/your-repo
      branch: main
      deploy_on_push: true
    build_command: npm ci && npm run build
    output_dir: dist
    catchall_document: index.html
    environment_slug: node-js
    routes:
      - path: /
```

Wait—double check that `sitemap.xml`, `robots.txt`, and `ads.txt` are actually present inside `dist/`! On DigitalOcean App Platform, real static files in `output_dir` are always served before `catchall_document` kicks in, so `/ads.txt` returns `text/plain` directly while `/tutorials/some-slug` falls back cleanly to `index.html`.

When configuring through the web dashboard instead of YAML:

1. Connect your GitHub repository and select your `main` branch.
2. Confirm DigitalOcean detects the component as a **Static Site** (not a Node Web Service).
3. Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Under **Settings > Custom Pages**, set **Catchall** to `index.html`.
5. Attach your custom domain and verify DNS `CNAME` or `A` records.

## Option 2: Self-Hosting with Ubuntu Linux and Nginx

If you already operate an Ubuntu 24.04 Droplet for side projects, serving a static Vite bundle from Nginx costs practically nothing and consumes less than 15 MB of RAM.

Install Nginx and Certbot on a fresh server with UFW firewall rules enabled:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx certbot python3-certbot-nginx
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

Create a clean web root owned by your deploy user and upload the contents of `dist/`:

```bash
sudo mkdir -p /var/www/codefield/current
sudo chown -R $USER:www-data /var/www/codefield
rsync -avz --delete dist/ user@your-server-ip:/var/www/codefield/current/
```

Now configure a dedicated virtual host at `/etc/nginx/sites-available/codefield.dev`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name codefield.dev www.codefield.dev;

    root /var/www/codefield/current;
    index index.html;

    # Enable gzip compression for text and scripts
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/javascript application/xml application/json image/svg+xml;

    # Basic security headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Cache content-hashed Vite bundles aggressively for 1 year
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # Keep crawlers and ads.txt fresh
    location ~* ^/(ads\.txt|robots\.txt|sitemap\.xml)$ {
        expires 1h;
        add_header Cache-Control "public, max-age=3600";
        try_files $uri =404;
    }

    # Never cache index.html aggressively so new releases appear immediately
    location = /index.html {
        add_header Cache-Control "no-cache, must-revalidate";
    }

    # SPA fallback for React Router BrowserRouter paths
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable the site, verify syntax before reloading, and provision free HTTPS certificates:

```bash
sudo ln -s /etc/nginx/sites-available/codefield.dev /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d codefield.dev -d www.codefield.dev
```

Notice the deliberate split in `Cache-Control` policies. Vite appends a unique content hash to every file inside `/assets/`, so browsers can cache them for a full year safely. Meanwhile, `index.html` uses `no-cache, must-revalidate` so readers immediately pick up new tutorial releases after a deploy.

## Post-Deployment Verification Checklist

Once your site resolves over HTTPS, run three quick checks from your terminal:

```bash
# 1. Verify ads.txt returns HTTP 200 plain text (not index.html)
curl -I https://codefield.dev/ads.txt

# 2. Verify sitemap.xml returns valid XML
curl -s https://codefield.dev/sitemap.xml | head -n 15

# 3. Verify deep React Router paths return HTTP 200
curl -I https://codefield.dev/tutorials/resilient-custom-hooks-react
```

If `/ads.txt` returns `Content-Type: text/html`, your host is rewriting missing files to `index.html` before checking static assets—double-check that `public/ads.txt` exists before running `npm run build`.

## Submitting to Google Search Console and AdSense

After confirming those three URLs:

1. Add your domain property in **Google Search Console** and submit `https://yourdomain.com/sitemap.xml`.
2. Inspect your homepage and one tutorial URL using the URL Inspection tool to confirm rendered content and unique page titles appear cleanly.
3. Replace the placeholder publisher ID in `public/ads.txt`, update `src/config/site.ts` with your real `ca-pub-...` ID, and redeploy before applying for Google AdSense review.

With clean static output, predictable caching headers, and automated sitemap generation wired directly into `npm run build`, adding a new tutorial takes nothing more than committing a Markdown file and pushing to `main`.
