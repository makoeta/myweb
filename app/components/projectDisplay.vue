<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    collectionName: string;
    limit?: number;
    /** Skip the own grid wrapper so a parent can lay multiple
     * ProjectDisplay instances out in one shared grid (e.g. the landing
     * page combining student + personal into a single 2x2). */
    bare?: boolean;
  }>(),
  { limit: 2, bare: false }
);

// getCachedData reuses the SSR payload on in-app navigation: without it,
// useAsyncData re-runs queryCollection in the browser, where the collection
// dump isn't loaded, so it returns empty and the spotlight cards disappear
// until a hard reload.
const { data: page } = await useAsyncData(
  `projects-${props.collectionName}-${props.limit}`,
  () => {
    const q = queryCollection(props.collectionName as "personalProject").order("date", "DESC");
    // Limited (spotlight) usage — e.g. the landing page — shows only
    // hand-picked `featured` entries. The full listing pages pass
    // limit=0 and intentionally see everything, featured or not.
    const filtered = props.limit ? q.where("featured", "=", true) : q;
    return (props.limit ? filtered.limit(props.limit) : filtered).all();
  },
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);
</script>

<template>
  <!-- `bare` makes the wrapper `display: contents`, so the tiles join a
  parent's grid (e.g. the landing page combining student + personal). -->
  <div :class="bare ? 'contents' : 'grid w-full grid-cols-1 gap-3 sm:grid-cols-2'">
    <NuxtLink
      v-for="post in page"
      :key="post.path"
      :to="post.path"
      class="project-tile group flex flex-col gap-2 p-2 outline-none"
    >
      <span class="sunken block aspect-video overflow-hidden">
        <img
          :src="withBase(post.image || '/placeholder.svg')"
          :alt="post.title"
          loading="lazy"
          class="size-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </span>
      <span class="flex items-start justify-between gap-2">
        <span class="pixel px-1 font-semibold group-hover:bg-[#000080] group-hover:text-white group-focus-visible:bg-[#000080] group-focus-visible:text-white">
          {{ post.title }}
        </span>
        <span v-if="post.tags?.[0]" class="chip95 shrink-0">{{ post.tags[0] }}</span>
      </span>
      <span v-if="post.description" class="line-clamp-2 px-1 text-xs text-[#404040]">
        {{ post.description }}
      </span>
    </NuxtLink>
  </div>
</template>
