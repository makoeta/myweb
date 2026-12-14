<script setup lang="ts">
// Pixel-art app icon from public/icons (sources: assets-src/icons/*.aseprite).
// Each icon is drawn twice, at 16px and 24px. Only whole-number scales, so the
// pixels stay even: 16 = title bars and taskbar, 24 = menus, 48 = desktop.
const props = withDefaults(defineProps<{ name: string; size?: 16 | 24 | 48 }>(), { size: 16 });
const src = computed(() => withBase(`/icons/${props.name}-${props.size === 16 ? 16 : 24}.png`));
</script>

<template>
  <img
    :src="src"
    :width="size"
    :height="size"
    alt=""
    draggable="false"
    class="max-w-none shrink-0 [image-rendering:pixelated]"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
</template>
