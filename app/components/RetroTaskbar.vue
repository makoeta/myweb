<script setup lang="ts">
import { PROGRAMS } from "~/utils/nav";
import { SOCIAL_LINKS } from "~/utils/site";

const route = useRoute();
const open = ref(false);
const root = ref<HTMLElement | null>(null);

const { windows, toggle } = useDesktop();
// taskbar order = opening order, like the real thing
const tasks = computed(() =>
  [...windows.value]
    .sort((a, b) => a.slot - b.slot)
    .flatMap((w) => {
      const app = resolveApp(w.path);
      return app
        ? [{ path: w.path, label: app.label, icon: app.icon, focused: route.path === w.path && !w.minimized }]
        : [];
    })
);

// close the start menu on navigation, outside click and Escape
watch(() => route.fullPath, () => (open.value = false));
function onDocPointer(e: PointerEvent) {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false;
}
function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") open.value = false;
}

// tray clock
const time = ref("");
let timer: ReturnType<typeof setInterval> | undefined;
function tick() {
  time.value = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

onMounted(() => {
  tick();
  timer = setInterval(tick, 10_000);
  document.addEventListener("pointerdown", onDocPointer);
  document.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  clearInterval(timer);
  document.removeEventListener("pointerdown", onDocPointer);
  document.removeEventListener("keydown", onKey);
});

const year = new Date().getFullYear();
</script>

<template>
  <div
    ref="root"
    class="fixed inset-x-0 bottom-0 z-50 flex h-10 items-center gap-1 px-1 pt-[3px]"
    style="background: var(--w-face); box-shadow: inset 0 1px var(--w-light), inset 0 2px var(--w-hi)"
  >
    <!-- start menu -->
    <div
      v-if="open"
      class="win absolute bottom-10 left-1 flex w-64"
      role="menu"
      aria-label="start menu"
    >
      <div
        class="flex w-7 shrink-0 items-end justify-center pb-2"
        style="background: linear-gradient(0deg, #000080, #1084d0)"
      >
        <span
          class="pixel text-lg font-bold whitespace-nowrap text-[#c0c0c0] [writing-mode:vertical-rl] rotate-180"
        >
          <span class="text-white">MaxOS</span> 98
        </span>
      </div>
      <ul class="flex flex-1 flex-col py-1 text-sm">
        <li v-for="p in [{ label: 'Home', to: '/', icon: 'i-pixelarticons-home', tint: '#000' }, ...PROGRAMS]" :key="p.to">
          <NuxtLink
            :to="p.to"
            role="menuitem"
            class="flex items-center gap-3 px-2 py-1.5 hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white focus-visible:outline-none"
          >
            <UIcon :name="p.icon" class="size-6" />
            {{ p.label }}
          </NuxtLink>
        </li>
        <li><hr class="hr95 mx-1 my-1" /></li>
        <li v-for="s in SOCIAL_LINKS" :key="s.label">
          <a
            :href="s.to"
            target="_blank"
            rel="noopener"
            role="menuitem"
            class="flex items-center gap-3 px-2 py-1.5 hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white focus-visible:outline-none"
          >
            <UIcon :name="s.icon" class="size-5 mx-0.5" />
            {{ s.label }}
          </a>
        </li>
        <li><hr class="hr95 mx-1 my-1" /></li>
        <li>
          <NuxtLink
            to="/impressum"
            role="menuitem"
            class="flex items-center gap-3 px-2 py-1.5 hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white focus-visible:outline-none"
          >
            <UIcon name="i-pixelarticons-info-box" class="size-6" />
            Impressum
          </NuxtLink>
        </li>
        <li class="px-2 pt-1 text-[11px] text-[#404040]">© {{ year }} Maximilian König</li>
      </ul>
    </div>

    <button
      type="button"
      class="btn95 h-[30px] min-w-0! px-1.5! font-bold"
      :class="{ 'is-pressed': open }"
      :aria-expanded="open"
      aria-label="start menu"
      @click="open = !open"
    >
      <span class="grid size-4 grid-cols-2 gap-px -skew-y-6" aria-hidden="true">
        <i class="bg-[#f25022]" /><i class="bg-[#7fba00]" /><i class="bg-[#00a4ef]" /><i class="bg-[#ffb900]" />
      </span>
      <span>Start</span>
    </button>

    <span class="mx-0.5 h-7 w-0 border-l border-[#808080] border-r-white border-r" aria-hidden="true" />

    <!-- one task button per open window: click to focus, click the focused
    one to minimize it (like the real thing) -->
    <nav class="flex min-w-0 flex-1 gap-1 overflow-hidden" aria-label="open windows">
      <button
        v-for="t in tasks"
        :key="t.path"
        type="button"
        class="btn95 h-[30px] min-w-0! max-w-40 flex-1 justify-start! px-2! text-xs"
        :class="{ 'is-pressed font-bold': t.focused }"
        :style="t.focused ? 'background-image: repeating-conic-gradient(#c0c0c0 0 25%, #fff 0 50%); background-size: 2px 2px' : ''"
        :aria-pressed="t.focused"
        :title="t.label"
        @click="toggle(t.path)"
      >
        <UIcon :name="t.icon" class="size-4 shrink-0" />
        <span class="truncate" :class="{ 'max-sm:hidden': !t.focused }">{{ t.label }}</span>
      </button>
    </nav>

    <div
      class="flex h-[30px] items-center gap-2 px-2 text-xs"
      style="box-shadow: var(--w-thin-sunken)"
    >
      <a
        v-for="s in SOCIAL_LINKS"
        :key="s.label"
        :href="s.to"
        target="_blank"
        rel="noopener"
        :aria-label="s.label"
        class="max-sm:hidden"
      >
        <UIcon :name="s.icon" class="size-3.5" />
      </a>
      <span class="tabular-nums">{{ time }}</span>
    </div>
  </div>
</template>
