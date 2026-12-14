import tailwindcss from "@tailwindcss/vite";

// Under WSL, a project on a Windows drive (/mnt/c, /mnt/d, ...) gets no
// inotify events, so neither Vite's HMR nor Nuxt's watcher notices edits and
// `npm run dev` has to be restarted. Poll for changes in that case only.
const pollFiles = Boolean(process.env.WSL_DISTRO_NAME) && process.cwd().startsWith("/mnt/");

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["~/assets/css/main.css"],
  modules: [
    "@nuxt/content",
    "@nuxt/eslint",
    "@nuxt/devtools",
    "@nuxt/icon",
    "@nuxt/ui",
  ],
  pages: true,
  // The retro desktop theme is light-only. A fresh storage key drops any
  // "dark" choice saved by the old theme switcher.
  colorMode: {
    preference: "light",
    fallback: "light",
    storageKey: "retro-color-mode",
  },
  content: {
    build: {
      markdown: {
        // Code blocks are always light-on-black (see .doc95 pre).
        highlight: {
          theme: "material-theme-palenight",
          langs: ["bash", "python"],
        },
      },
    },
  },
  runtimeConfig: {
    public: {
      // Impressum (legal notice) details — filled from .env at build time so the
      // private postal address is not committed. Override via NUXT_PUBLIC_IMPRINT_*.
      imprint: {
        name: "",
        street: "",
        city: "",
        country: "",
        email: "",
        phone: "",
      },
    },
  },
  // Static site: fully prerendered for GitHub Pages.
  // Base URL is injected at build time via NUXT_APP_BASE_URL (see deploy workflow).
  ssr: false,
  nitro: {
    prerender: {
      crawlLinks: true,
      // "/card" is intentionally not linked from the main nav (it's a
      // direct/QR link handed to people, not a page to browse to), so
      // crawlLinks won't discover it on its own — list it explicitly.
      routes: ["/", "/card"],
    },
  },
  watchers: {
    chokidar: { usePolling: pollFiles, interval: 300 },
  },
  experimental: {
    // the default watcher can't poll; chokidar can
    watcher: pollFiles ? "chokidar" : undefined,
  },
  vite: {
    server: {
      watch: pollFiles ? { usePolling: true, interval: 300 } : undefined,
    },
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ["@vue/devtools-core", "@vue/devtools-kit"],
    },
  },
});
