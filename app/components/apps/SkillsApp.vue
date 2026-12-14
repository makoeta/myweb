<script setup lang="ts">

// A curated stack — not the full github.com/makoeta badge wall. Each row pairs
// a label with a verified simple-icons slug and a short note on what it's for.
interface Skill {
  name: string;
  icon: string;
  note: string;
}
interface Category {
  title: string;
  icon: string;
  items: Skill[];
}

const categories: Category[] = [
  {
    title: "languages",
    icon: "i-lucide-code-xml",
    items: [
      { name: "Python", icon: "i-simple-icons-python", note: "ML, scripting & backends" },
      { name: "TypeScript", icon: "i-simple-icons-typescript", note: "day-to-day, front & back" },
      { name: "Java", icon: "i-simple-icons-openjdk", note: "backend services" },
      { name: "Rust", icon: "i-simple-icons-rust", note: "systems & performance work" },
    ],
  },
  {
    title: "frameworks",
    icon: "i-lucide-layout-template",
    items: [
      { name: "LangChain", icon: "i-simple-icons-langchain", note: "LLM app orchestration" },
      { name: "Agno", icon: "i-lucide-bot", note: "agentic AI framework" },
      { name: "Vue / Nuxt", icon: "i-simple-icons-nuxt", note: "frontend framework of choice" },
      { name: "FastAPI", icon: "i-simple-icons-fastapi", note: "Python web APIs" },
      { name: "Angular", icon: "i-simple-icons-angular", note: "component-based frontends" },
      { name: "Spring", icon: "i-simple-icons-spring", note: "Java web backends" },
    ],
  },
  {
    title: "machine learning",
    icon: "i-lucide-brain-circuit",
    items: [
      { name: "PyTorch", icon: "i-simple-icons-pytorch", note: "deep learning" },
      { name: "TensorFlow", icon: "i-simple-icons-tensorflow", note: "deep learning" },
      { name: "scikit-learn", icon: "i-simple-icons-scikitlearn", note: "classical ML" },
    ],
  },
  {
    title: "databases",
    icon: "i-lucide-database",
    items: [
      { name: "PostgreSQL", icon: "i-simple-icons-postgresql", note: "relational, my default" },
      { name: "MongoDB", icon: "i-simple-icons-mongodb", note: "document store" },
      { name: "MySQL", icon: "i-simple-icons-mysql", note: "relational" },
      { name: "SQLite", icon: "i-simple-icons-sqlite", note: "embedded & local" },
    ],
  },
  {
    title: "tools & infrastructure",
    icon: "i-lucide-wrench",
    items: [
      { name: "Docker", icon: "i-simple-icons-docker", note: "containerization" },
      { name: "Git", icon: "i-simple-icons-git", note: "version control" },
      { name: "GitHub Actions", icon: "i-simple-icons-githubactions", note: "CI/CD pipelines" },
      { name: "Linux", icon: "i-simple-icons-linux", note: "daily driver & servers" },
      { name: "Raspberry Pi", icon: "i-simple-icons-raspberrypi", note: "IoT & hardware projects" },
    ],
  },
];

const tab = ref(0);
const current = computed(() => categories[tab.value]!);
const { close } = useDesktop();
</script>

<template>
  <RetroWindow
    title="Skills.exe - System Properties"
    icon="i-pixelarticons-sliders"
    body-class="p-2 sm:p-3"
  >
    <div class="mb-3 flex items-center gap-3">
      <UIcon name="i-pixelarticons-device-laptop" class="size-10 shrink-0 text-[#000080]" />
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
            <tr v-for="(s, j) in current.items" :key="s.name">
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
