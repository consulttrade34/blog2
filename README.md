# Codefield

A static technical tutorial blog built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**. All tutorials are stored as local Markdown (`.md`) files with YAML frontmatter and compile directly into a static `dist/` folder with automated sitemap generation.

## Run Locally

Requires Node.js 18+ (20+ recommended).

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

To run type-checking or create a production build (which also regenerates `public/sitemap.xml` and `public/robots.txt`):

```bash
npm run lint
npm run build
npm run preview
```

## Customize Your Site

1. **Site details, author bio, contact form, and AdSense toggle:** edit `src/config/site.ts`.
2. **AdSense verification:** uncomment and replace the publisher ID in `public/ads.txt`.
3. **Add a tutorial:** drop a new `.md` file into `src/content/tutorials/` with YAML frontmatter (`title`, `slug`, `date`, `updatedDate`, `category`, `tags`, `summary`, `readingTime`, `author`, `featured`, `coverImage`). It is automatically bundled into the app and added to `sitemap.xml` on the next build.

## Push to GitHub (From Local)

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## Deploy to DigitalOcean App Platform

This repo includes `.do/app.yaml` preconfigured for a **Static Site** with SPA fallback routing (`catchall_document: index.html`).

- **Build command:** `npm ci && npm run build`
- **Output directory:** `dist`
- **Catchall document:** `index.html`
