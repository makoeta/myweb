<script setup lang="ts">
const props = defineProps<{ path: string }>();

// same key as the page, so the page's fetch (used for meta / 404) is reused
const { data: doc } = await useAsyncData(
  `project-${props.path}`,
  async () => {
    const personal = await queryCollection("personalProject").path(props.path).first();
    if (personal) return personal;
    return await queryCollection("studentProject").path(props.path).first();
  },
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);
</script>

<template>
  <RetroWindow
    v-if="doc"
    :title="`${doc.title} - Notepad`"
    icon="i-pixelarticons-script"
    :menu="['File', 'Edit', 'Search', 'Help']"
    :status="[doc.tags?.join(', ') || 'project', doc.date ?? '']"
  >
    <!-- toolbar -->
    <div class="mb-1 flex flex-wrap gap-1">
      <NuxtLink to="/projects" class="btn95 min-w-0!">
        <UIcon name="i-pixelarticons-arrow-left" class="size-4" /> Back
      </NuxtLink>
      <a v-if="doc.repo" :href="doc.repo" target="_blank" rel="noopener" class="btn95 min-w-0!">
        <UIcon name="i-pixelarticons-github" class="size-4" /> GitHub
      </a>
      <a v-if="doc.link" :href="doc.link" target="_blank" rel="noopener" class="btn95 min-w-0!">
        <UIcon name="i-pixelarticons-external-link" class="size-4" /> Live
      </a>
    </div>

    <article class="sunken flex flex-col gap-4 px-4! py-4! sm:px-6!">
      <header class="flex flex-col gap-2">
        <h1 class="pixel text-3xl font-bold">{{ doc.title }}</h1>
        <p v-if="doc.description" class="text-base text-[#404040]">{{ doc.description }}</p>
        <div v-if="doc.tags?.length" class="flex flex-wrap gap-1.5">
          <span v-for="t in doc.tags" :key="t" class="chip95">{{ t }}</span>
        </div>
      </header>

      <img
        v-if="doc.image"
        :src="withBase(doc.image)"
        :alt="doc.title"
        class="sunken w-full"
      />

      <div class="doc95">
        <ContentRenderer :value="doc" />
      </div>
    </article>
  </RetroWindow>
</template>
