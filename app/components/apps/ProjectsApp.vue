<script setup lang="ts">
import ProjectDisplay from "~/components/projectDisplay.vue";

const folders = [
  { title: "Student projects", path: "student", collection: "studentProject" },
  { title: "Personal projects", path: "personal", collection: "personalProject" },
];
</script>

<template>
  <RetroWindow
    title="C:\Projects"
    icon="i-pixelarticons-folder"
    :menu="['File', 'Edit', 'View', 'Favorites', 'Help']"
    :status="['a selection of things i have built', 'My Computer']"
  >
    <div class="mb-1 flex items-center gap-2 text-xs">
      <span>Address</span>
      <span class="sunken flex-1 truncate px-1! text-[13px]">C:\Projects</span>
    </div>
    <div class="sunken flex flex-col gap-6 p-3!">
      <section v-for="f in folders" :key="f.path" class="flex flex-col gap-2">
        <h1 class="flex items-center gap-2 border-b border-[#808080] pb-1">
          <UIcon name="i-pixelarticons-folder" class="size-5 text-[#c9a800]" />
          <span class="pixel flex-1 text-lg font-semibold">{{ f.title }}</span>
          <NuxtLink :to="`/projects/${f.path}`" class="link95 text-xs">open folder</NuxtLink>
        </h1>
        <ProjectDisplay :collection-name="f.collection" :limit="0" />
      </section>
    </div>
  </RetroWindow>
</template>
