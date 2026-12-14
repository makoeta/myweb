<script setup lang="ts">
import HomeDesktop from "~/components/apps/HomeDesktop.vue";
import { PROGRAMS } from "~/utils/nav";
import { SOCIALS } from "~/utils/site";

const route = useRoute();
const router = useRouter();
const isHome = computed(() => route.path === "/");

// every route change opens (or raises) that route's window
const { windows, show, focus, close, minimize } = useDesktop();
watch(() => route.path, show, { immediate: true });

const apps = computed(() =>
  windows.value.flatMap((w) => {
    const app = resolveApp(w.path);
    return app ? [{ w, app }] : [];
  })
);

// where a window first appears on wide screens: cascaded so a new window
// never sits exactly on top of the previous one
function placement(slot: number, width: number) {
  const step = slot % 6;
  return {
    "--win-x": `calc(8.5rem + ${step * 32}px)`,
    "--win-y": `calc(1rem + ${step * 28}px)`,
    "--win-w": `min(${width}px, calc(100vw - 10rem))`,
  };
}

// clicking the bare desktop widgets unfocuses the app windows
function desktopFocus() {
  if (!isHome.value) router.push("/");
}
</script>

<template>
  <div
    class="desktop relative min-h-dvh pb-14"
    :style="{ '--wallpaper': `url(${withBase('/wallpaper-stars.png')})` }"
  >
    <div class="flex gap-4 p-3 max-lg:flex-col lg:p-4">
      <!-- desktop icons: a column on wide screens; on phones a row, home only -->
      <nav
        aria-label="desktop"
        class="shrink-0 flex-wrap justify-around gap-2 lg:sticky lg:top-4 lg:flex lg:flex-col lg:justify-start lg:self-start"
        :class="isHome ? 'flex' : 'hidden'"
      >
        <DesktopIcon
          v-for="p in PROGRAMS"
          :key="p.to"
          :label="p.file"
          :to="p.to"
          :icon="p.icon"
          :tint="p.tint"
        />
        <DesktopIcon
          label="GitHub"
          :to="SOCIALS.github"
          icon="i-pixelarticons-github"
          external
          class="max-lg:hidden"
        />
        <DesktopIcon
          label="LinkedIn"
          :to="SOCIALS.linkedin"
          icon="i-pixelarticons-linkedin"
          tint="#7fd7ff"
          external
          class="max-lg:hidden"
        />
      </nav>

      <!-- desktop widgets; on phones only while no app window is focused -->
      <main
        class="min-w-0 flex-1"
        :class="{ 'max-lg:hidden': !isHome }"
        @pointerdown.capture="desktopFocus"
      >
        <HomeDesktop />
      </main>

      <!-- app windows: floating on wide screens, only the focused one on phones -->
      <Suspense v-for="{ w, app } in apps" :key="w.path">
        <component
          :is="app.component"
          v-show="!w.minimized"
          v-bind="app.props"
          floating
          :z="w.z"
          :active="route.path === w.path"
          :class="{ 'max-lg:hidden': route.path !== w.path }"
          class="lg:top-(--win-y) lg:left-(--win-x) lg:max-h-[calc(100dvh-var(--win-y)-3.25rem)] lg:w-(--win-w)"
          :style="placement(w.slot, app.width)"
          @focus="focus(w.path)"
          @close="close(w.path)"
          @minimize="minimize(w.path)"
        />
      </Suspense>
    </div>

    <!-- pages only set meta; the windows above are the visible UI -->
    <div class="hidden">
      <slot />
    </div>

    <RetroTaskbar />
  </div>
</template>
