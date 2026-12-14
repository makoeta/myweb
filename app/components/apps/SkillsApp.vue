<script setup lang="ts">
// A curated stack (content/skills.yml), not the full github.com/makoeta badge
// wall. Each row pairs a label with an icon and a short note on what it's for.
const { data: skills } = await useAsyncData(
  "skills",
  () => queryCollection("skills").first(),
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);
const categories = computed(() => skills.value?.categories ?? []);

const tab = ref(0);
const current = computed(() => categories.value[tab.value]);
const { close } = useDesktop();
</script>

<template>
  <RetroWindow
    title="Skills.exe - System Properties"
    icon="skills"
    body-class="p-2 sm:p-3"
  >
    <div class="mb-3 flex items-center gap-3">
      <AppIcon name="skills" :size="48" />
      <div>
        <h1 class="pixel text-xl font-bold">Things i work with</h1>
        <p class="text-[13px]">the core of my stack — the tools i reach for most.</p>
      </div>
    </div>

    <div class="tabs95" role="tablist">
      <button
        v-for="(cat, i) in categories"
        :key="cat.title"
        type="button"
        role="tab"
        :aria-selected="tab === i"
        @click="tab = i"
      >
        {{ cat.title }}
      </button>
    </div>
    <div class="tabpanel95" role="tabpanel">
      <div class="sunken max-h-[60vh] overflow-auto p-0!">
        <table class="list95">
          <thead>
            <tr>
              <th class="w-8">#</th>
              <th>Name</th>
              <th>Used for</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(s, j) in current?.items" :key="s.name">
              <td class="text-muted95 mono95 text-base">{{ String(j + 1).padStart(2, "0") }}</td>
              <td class="whitespace-nowrap">
                <UIcon :name="s.icon" class="mr-2 -mb-0.5 size-4" aria-hidden="true" />{{ s.name }}
              </td>
              <td class="text-muted95">{{ s.note }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="mt-3 flex justify-end gap-2">
      <button type="button" class="btn95 is-default" @click="close('/skills')">OK</button>
      <button type="button" class="btn95" @click="close('/skills')">Cancel</button>
    </div>
  </RetroWindow>
</template>
