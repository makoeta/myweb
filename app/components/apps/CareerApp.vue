<script setup lang="ts">

// getCachedData reuses the SSR payload on in-app navigation: without it,
// useAsyncData re-runs queryCollection in the browser, where the collection
// dump isn't loaded, so it returns empty until a hard reload.
const { data: jobs } = await useAsyncData(
  "career",
  () => queryCollection("career").order("start", "DESC").all(),
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);
</script>

<template>
  <RetroWindow
    title="Career.log - Notepad"
    icon="career"
    :menu="['File', 'Edit', 'Search', 'Help']"
    :status="['my professional path so far', `${jobs?.length ?? 0} entries`]"
  >
    <div class="sunken flex flex-col gap-1 px-4! py-4! sm:px-6!">
      <h1 class="pixel text-3xl font-bold">Where i've worked</h1>
      <p class="text-[#404040]">my professional path so far.</p>
      <p class="mt-1 flex gap-4 text-xs">
        <span class="inline-flex items-center gap-1">
          <UIcon name="i-pixelarticons-briefcase" class="size-4" /> work
        </span>
        <span class="inline-flex items-center gap-1">
          <UIcon name="i-pixelarticons-book-open" class="size-4 text-[#000080]" /> education
        </span>
      </p>
    </div>

    <ol v-if="jobs?.length" class="flex flex-col gap-3 px-2 pt-2 pb-1">
      <li v-for="job in jobs" :key="job.path">
        <fieldset class="groupbox">
          <legend class="inline-flex items-center gap-1.5">
            <UIcon
              :name="job.type === 'education' ? 'i-pixelarticons-book-open' : 'i-pixelarticons-briefcase'"
              class="size-4"
              :class="job.type === 'education' ? 'text-[#000080]' : ''"
            />
            {{ job.start }} – {{ job.current ? "present" : job.end }}
            <span v-if="job.current" class="bg-[#000080] px-1 text-xs text-white">now</span>
          </legend>

          <h2 class="pixel text-lg font-semibold">{{ job.role }}</h2>
          <p class="text-[13px]">
            <a
              v-if="job.companyUrl"
              :href="job.companyUrl"
              target="_blank"
              rel="noopener"
              class="link95"
            >{{ job.company }}</a>
            <span v-else>{{ job.company }}</span>
            <span v-if="job.location" class="text-muted95"> · {{ job.location }}</span>
          </p>

          <div v-if="job.tags?.length" class="mt-2 flex flex-wrap gap-1">
            <span v-for="t in job.tags" :key="t" class="chip95">{{ t }}</span>
          </div>

          <div class="doc95 mt-3 text-[13px]">
            <ContentRenderer :value="job" />
          </div>
        </fieldset>
      </li>
    </ol>

    <p v-else class="p-3">no entries yet.</p>
  </RetroWindow>
</template>
