<script setup lang="ts">
defineProps<{
  label: string;
  to: string;
  icon: string;
  external?: boolean;
}>();
</script>

<template>
  <NuxtLink
    :to="to"
    :target="external ? '_blank' : undefined"
    class="desk-icon group flex w-20 flex-col items-center gap-1 p-1 text-center text-white outline-none"
  >
    <span class="relative">
      <AppIcon
        :name="icon"
        :size="48"
        class="drop-shadow-[2px_2px_0_rgba(0,0,0,0.55)] group-focus-visible:opacity-70"
      />
      <!-- shortcut arrow for external links -->
      <span
        v-if="external"
        class="absolute -bottom-0.5 -left-0.5 grid size-3.5 place-items-center bg-white text-black"
        style="box-shadow: inset -1px -1px #808080"
        aria-hidden="true"
      >
        <UIcon name="i-pixelarticons-arrow-up" class="size-3 rotate-45" />
      </span>
    </span>
    <span
      class="px-1 text-xs leading-tight [text-shadow:1px_1px_0_#000,-1px_0_0_#000,1px_0_0_#000,0_-1px_0_#000,0_1px_0_#000] group-focus-visible:bg-[#000080] group-focus-visible:outline group-focus-visible:outline-dotted group-focus-visible:outline-white group-hover:bg-[#000080]/80"
    >
      {{ label }}
    </span>
  </NuxtLink>
</template>
