# myweb

> Personal portfolio of Maximilian König — software developer & student building web apps, IoT and AI projects.

![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)
![Nuxt UI](https://img.shields.io/badge/Nuxt%20UI-4-00DC82?logo=nuxt&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r185-000000?logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build

```bash
npm run build    # Node server build (.output/)
npm run generate # fully static site
npm run preview
```

## Edit content

Projects, career, research and skills live in `content/` and can be edited with
[Sveltia CMS](https://sveltiacms.app) (`public/admin/`).

- **Online:** open `/admin/` on the deployed site and sign in with a GitHub
  [fine-grained token](https://github.com/settings/personal-access-tokens/new)
  limited to this repo, with *Contents: read and write*. Saving commits to
  `main`, which redeploys the site.
- **Locally:** run `npm run dev`, open <http://localhost:3000/admin/index.html>
  in Chrome or Edge, choose *Work with Local Repository* and pick the project
  folder. Changes are written to your files; commit them yourself.

When you change a schema in `content.config.ts`, update `public/admin/config.yml` too.
