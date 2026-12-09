# Healing Beats Volunteers website

A static site built with [Astro](https://astro.build), plain CSS and no client framework.

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:4321. To check the production build:

```bash
npm run build && npm run preview
```

## Where things are

| What | Where |
|---|---|
| All editable copy and photos (one YAML file per page) | `src/content/` |
| Schema that checks the content at build time | `src/content.config.ts` |
| Pages CMS configuration (the editing forms) | `.pages.yml` |
| Editable photos | `src/assets/uploads/` |
| Technical switches: search indexing, hero video | `src/config.ts` |
| Pages (layout only) | `src/pages/` |
| Shared components | `src/components/` |
| Colours, type, spacing | `src/styles/tokens.css` |
| Items for Jake to confirm | `CONTENT-TODO.md` |
| Product context and design brief | `PRODUCT.md`, `BRIEF.md`, `DESIGN.md` |

## Editing content with Pages CMS

Jake edits the site's words and photos at [app.pagescms.org](https://app.pagescms.org); his guide is [`EDITING.md`](EDITING.md). Every save is a commit to the deploy branch, so it goes live through the normal deploy.

- **Set up (once, by someone with write access to the repo):** sign in at app.pagescms.org with GitHub, install the Pages CMS GitHub App on this repository, open it, then invite editors by email under **Collaborators**.
- **What editors see** is defined in `.pages.yml`. Every value is checked again at build time by `src/content.config.ts`; a bad value fails the build with the file and field named, and the live site stays on its last good version. Keep `maxlength`, `required` and list limits the same in both files.
- **Photos** upload to `src/assets/uploads/` and are saved in content as `/src/assets/uploads/name.jpg`. `photo()` in `src/lib/content.ts` turns that path into an Astro image, so uploads are resized and compressed like any other image.
- **Pull before you push.** Editors commit to the same branch, so run `git pull` before starting work.
- **Roll back to before the CMS:** the tag `pre-cms` marks the last commit before this setup.

## Deploying

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main` or `claude/wizardly-thompson-bp2q41`.

1. In the repository, open Settings, then Pages, and set Source to "GitHub Actions".
2. Push to one of those branches. The branch must be the repository's default branch, or be allowed in the `github-pages` environment settings.

The workflow reads the site address from the Pages settings, so the same code works at the `github.io` address and at a custom domain.

## Design tooling

The design was made with [Impeccable](https://impeccable.style). After a fresh clone, restore its engine and editor hooks with:

```bash
npx impeccable install -y --providers=claude --scope=project --force
```

## Fonts

Archivo and Courier Prime, both under the SIL Open Font License, are self-hosted in `src/assets/fonts/`.
