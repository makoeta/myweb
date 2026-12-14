<script setup lang="ts">
import { RESEARCH_STATUS_META, type ResearchStatus } from "~/utils/research";

const { data: research } = await useAsyncData(
  "research",
  () => queryCollection("research").first(),
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);
const papers = computed(() => research.value?.papers ?? []);

// status drawn as a classic segmented progress bar
const PROGRESS: Record<ResearchStatus, number> = { done: 100, ongoing: 55, planned: 8 };
</script>

<template>
  <RetroWindow
    title="Research.doc - WordPad"
    icon="research"
    :menu="['File', 'Edit', 'View', 'Insert', 'Format', 'Help']"
    :status="['my scientific work — theses and research papers', `${papers.length} items`]"
  >
    <div class="sunken flex flex-col gap-2 px-4! py-4! sm:px-6!">
      <h1 class="pixel text-3xl font-bold">Research</h1>
      <p class="text-[#404040]">my scientific work — theses and research papers.</p>
    </div>

    <div class="flex flex-col gap-3 px-2 pt-2 pb-1">
      <fieldset v-for="p in papers" :key="p.title" class="groupbox">
        <legend>{{ p.kind }}</legend>
        <div class="flex flex-col gap-2">
          <h2 class="pixel text-lg font-semibold">{{ p.title }}</h2>
          <p class="text-[13px]">{{ p.description }}</p>
          <div class="flex items-center gap-3">
            <span
              class="progress95 flex-1"
              role="progressbar"
              :aria-valuenow="PROGRESS[p.status]"
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span :style="{ width: `${PROGRESS[p.status]}%` }" />
            </span>
            <span class="w-16 text-xs">{{ RESEARCH_STATUS_META[p.status].label }}</span>
          </div>
          <NuxtLink v-if="p.to" :to="p.to" class="btn95 self-start">
            {{ p.cta }}…
          </NuxtLink>
        </div>
      </fieldset>
    </div>
  </RetroWindow>
</template>
