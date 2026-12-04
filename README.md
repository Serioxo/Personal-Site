# jakubmigac.net

Personal site for Jakub Migac. The homepage is a teal desktop: CV sections open as windows. `/cv` is the same content as a plain, printable page.

## Local development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Edit the CV

All CV copy lives in `src/data/cv.ts`. Windows, the plain-text notepad, `/cv`, and the JSON-LD are rendered from that file. Change the text there and rebuild.

The phone number is intentionally absent. Keep it that way.

GitHub is still a placeholder. When the profile URL exists, set `github` in `src/data/cv.ts`.

## Swap the PDF

Replace `public/Jakub_Migac_CV.pdf`. Links point at `/Jakub_Migac_CV.pdf`. The file in the repo is a placeholder page, not the finished CV.

## Docker

```bash
docker compose up --build
```

The site is served on port 8080. The image builds the static site, then nginx serves `dist/` with caching for hashed assets and fonts.

Pushes to `main` build the image and publish it to GHCR as `ghcr.io/<owner>/<repo>:latest` and a commit SHA tag.

## Fonts

UI text uses WIN95FA by Alina Sava. The notepad and boot screen use IBM Plex Mono. Both are under the SIL Open Font License; the licence texts are in `public/fonts/`.
