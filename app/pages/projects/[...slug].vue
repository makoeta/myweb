<script setup lang="ts">
const route = useRoute();

const { data: doc } = await useAsyncData(
  `project-${route.path}`,
  async () => {
    const personal = await queryCollection("personalProject").path(route.path).first();
    if (personal) return personal;
    return await queryCollection("studentProject").path(route.path).first();
  },
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);

if (!doc.value) {
  throw createError({ statusCode: 404, statusMessage: "project not found" });
}

useSeo({
  title: doc.value?.title ?? "project",
  description:
    doc.value?.description || `${doc.value?.title ?? "A project"} by Maximilian König.`,
  image: doc.value?.image || undefined,
});
</script>

<template>
  <div class="hidden" />
</template>
