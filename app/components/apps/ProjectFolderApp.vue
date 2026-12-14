<script setup lang="ts">
import ProjectDisplay from "~/components/projectDisplay.vue";

const props = defineProps<{ kind: "student" | "personal" }>();

const META = {
  student: { collection: "studentProject", title: "Student projects", tagline: "projects from my studies and coursework." },
  personal: { collection: "personalProject", title: "Personal projects", tagline: "things i build for fun and curiosity." },
} as const;
const meta = computed(() => META[props.kind]);
</script>

<template>
  <RetroWindow
    :title="`C:\\Projects\\${kind}`"
    icon="i-pixelarticons-folder"
    :menu="['File', 'Edit', 'View', 'Help']"
    :status="[meta.tagline]"
  >
    <div class="mb-1 flex items-center gap-2 text-xs">
      <NuxtLink to="/projects" class="btn95 min-h-0! min-w-0! px-2! py-0.5!">
        <UIcon name="i-pixelarticons-arrow-left" class="size-3.5" /> Up
      </NuxtLink>
      <span>Address</span>
      <span class="sunken flex-1 truncate px-1! text-[13px]">C:\Projects\{{ kind }}</span>
    </div>
    <div class="sunken p-3!">
      <h1 class="sr-only">{{ meta.title }}</h1>
      <ProjectDisplay :collection-name="meta.collection" :limit="0" />
    </div>
  </RetroWindow>
</template>
