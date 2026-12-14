<script setup lang="ts">
// A Windows 95/98-style window: navy title bar with icon + controls, optional
// menu bar and status bar. On wide screens the title bar drags the window
// around (a CSS translate, so the page layout underneath never shifts) and
// clicking a window raises it above the others. Double-click the title bar to
// snap it back. On narrow screens windows are plain stacked panels.
const props = withDefaults(
  defineProps<{
    title: string;
    icon?: string;
    /** menu bar labels; the first letter is underlined like an accelerator */
    menu?: string[];
    /** status bar cells */
    status?: string[];
    draggable?: boolean;
    /** where the close button navigates; omit to emit `close` instead */
    closeTo?: string;
    bodyClass?: string;
    /** managed app window: fixed-position on wide screens, scrolls inside,
     * and minimize sends it to the taskbar (emits `minimize`) */
    floating?: boolean;
    /** stacking order / focus state when a window manager controls them */
    z?: number;
    active?: boolean;
  }>(),
  {
    icon: "",
    menu: () => [],
    status: () => [],
    draggable: true,
    closeTo: "",
    bodyClass: "",
    floating: false,
    z: undefined,
    active: undefined,
  }
);

const emit = defineEmits<{ close: []; focus: []; minimize: [] }>();

const minimized = ref(false);
const maximized = ref(false);
const offset = reactive({ x: 0, y: 0 });

// shared stacking order across every window on the page
const topZ = useState("retro-window-z", () => 10);
const ownZ = ref(topZ.value);
const activeId = useState<string | null>("retro-window-active", () => null);
const id = useId();
// unmanaged windows are the desktop widgets: they can only look focused while
// no app window is (i.e. on the bare desktop route)
const route = useRoute();
const isActive = computed(() =>
  props.active !== undefined
    ? props.active
    : route.path === "/" && (activeId.value === id || activeId.value === null || activeId.value === "managed")
);

function focus() {
  if (props.z !== undefined) {
    // managed window: the window manager owns stacking and focus
    activeId.value = "managed";
    emit("focus");
    return;
  }
  topZ.value += 1;
  ownZ.value = topZ.value;
  activeId.value = id;
}

function onMinimize() {
  if (props.floating) emit("minimize");
  else minimized.value = !minimized.value;
}

let canDrag = false;
let drag: { x: number; y: number; ox: number; oy: number } | null = null;

onMounted(() => {
  canDrag = window.matchMedia("(min-width: 1024px)").matches;
});

function onPointerDown(e: PointerEvent) {
  focus();
  if (!props.draggable || !canDrag || maximized.value || e.button !== 0) return;
  if ((e.target as HTMLElement).closest("button")) return;
  drag = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
}
function onPointerMove(e: PointerEvent) {
  if (!drag) return;
  offset.x = drag.ox + e.clientX - drag.x;
  // never let the title bar leave the top of the viewport
  offset.y = Math.max(drag.oy + e.clientY - drag.y, drag.oy - drag.y + 4);
}
function onPointerUp() {
  drag = null;
}
function reset() {
  offset.x = 0;
  offset.y = 0;
}

function close() {
  if (props.closeTo) navigateTo(props.closeTo);
  else emit("close");
}
</script>

<template>
  <section
    class="win flex flex-col"
    :class="
      maximized
        ? 'fixed inset-x-0 top-0 bottom-10 z-[60]! m-0'
        : floating
          ? 'relative lg:fixed'
          : 'relative'
    "
    :style="
      maximized
        ? undefined
        : { transform: `translate(${offset.x}px, ${offset.y}px)`, zIndex: props.z ?? ownZ }
    "
    :aria-label="title"
    @pointerdown="focus"
  >
    <header
      class="win-title"
      :class="[{ 'is-inactive': !isActive }, draggable ? 'lg:cursor-move' : '']"
      @pointerdown.stop="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @dblclick="reset"
    >
      <UIcon v-if="icon" :name="icon" class="size-4 shrink-0" />
      <h2 class="win-title-text">{{ title }}</h2>
      <button
        type="button"
        class="win-ctrl"
        :aria-label="minimized ? 'restore' : 'minimize'"
        @click="onMinimize"
      >
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
          <rect x="1" y="6" width="6" height="2" fill="currentColor" />
        </svg>
      </button>
      <button
        type="button"
        class="win-ctrl max-lg:hidden"
        :aria-label="maximized ? 'restore' : 'maximize'"
        @click="maximized = !maximized"
      >
        <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
          <path
            v-if="!maximized"
            d="M0 0h9v9H0zM1 2v6h7V2z"
            fill="currentColor"
            fill-rule="evenodd"
          />
          <path
            v-else
            d="M2 0h7v7H7v2H0V2h2zm1 1v1h5v4h0V1zM1 4v4h5V4z"
            fill="currentColor"
            fill-rule="evenodd"
          />
        </svg>
      </button>
      <button type="button" class="win-ctrl is-close" aria-label="close" @click="close">
        <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
          <path
            d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0z"
            fill="currentColor"
          />
        </svg>
      </button>
    </header>

    <template v-if="!minimized">
      <nav v-if="menu.length" class="win-menubar" aria-hidden="true">
        <span v-for="m in menu" :key="m"><u>{{ m[0] }}</u>{{ m.slice(1) }}</span>
      </nav>

      <div
        class="min-h-0 flex-1"
        :class="[bodyClass, maximized ? 'overflow-auto' : floating ? 'lg:overflow-auto' : '']"
      >
        <slot />
      </div>

      <footer v-if="status.length || $slots.status" class="win-statusbar">
        <slot name="status">
          <span v-for="(s, i) in status" :key="i" :class="i === 0 ? 'flex-1' : ''">{{ s }}</span>
        </slot>
      </footer>
    </template>
  </section>
</template>
