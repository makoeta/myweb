<script setup lang="ts">
// The desktop "widgets" (welcome, featured projects, studies,
// career, research). Always mounted under the app windows, see layouts/default.vue.
import ProjectDisplay from "~/components/projectDisplay.vue";
import { SOCIAL_LINKS } from "~/utils/site";
import { RESEARCH_STATUS_META, type ResearchStatus } from "~/utils/research";

const socials = SOCIAL_LINKS;

// Welcome dialog topics, like the Windows 98 welcome screen: hovering or
// focusing one shows its blurb on the right, clicking opens its window.
const topics = [
  {
    to: "/projects",
    label: "Explore my projects",
    icon: "folder",
    blurb: "AI frameworks, web apps and self-hosting setups: things i built during my studies and in my free time.",
  },
  {
    to: "/career",
    label: "Where i've worked",
    icon: "career",
    blurb: "Working-student jobs on agentic AI and web development, tutoring deep learning, and my software engineering studies.",
  },
  {
    to: "/skills",
    label: "What i work with",
    icon: "skills",
    blurb: "Python, TypeScript, Vue / Nuxt, PyTorch, Docker and the rest of my everyday stack.",
  },
  {
    to: "/research",
    label: "Research",
    icon: "research",
    blurb: "My theses and a research paper on in-context reinforcement learning.",
  },
  {
    to: "/contact",
    label: "Get in touch",
    icon: "contact",
    blurb: "Always happy to chat: reach me via e-mail, LinkedIn or GitHub.",
  },
];
const hovered = ref<(typeof topics)[number] | null>(null);

// surface the 3 most recent jobs on the landing page (studies excluded).
// getCachedData reuses the payload from the initial load: without it,
// useAsyncData re-runs the query in the browser on in-app navigation, where the
// career collection dump isn't loaded, so it returned empty and the section
// disappeared until a hard reload.
const { data: jobs } = await useAsyncData(
  "home-career",
  () => queryCollection("career").where("type", "=", "work").order("start", "DESC").limit(3).all(),
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);

const { data: studies } = await useAsyncData(
  "home-studies",
  () => queryCollection("career").where("type", "=", "education").order("start", "DESC").all(),
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);

// the two log windows: same table, different entries
const logs = computed(() => [
  { id: "studies", title: "Studies.log", columns: ["Degree", "University", "Period"], entries: studies.value ?? [], summary: "my studies" },
  { id: "career", title: "Career.log", columns: ["Role", "Company", "Period"], entries: jobs.value ?? [], summary: `${jobs.value?.length ?? 0} recent entries` },
]);

const { data: research } = await useAsyncData(
  "research",
  () => queryCollection("research").first(),
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);
const papers = computed(() => research.value?.papers ?? []);

// research status drawn as a classic segmented progress bar
const PROGRESS: Record<ResearchStatus, number> = { done: 100, ongoing: 55, planned: 8 };

// windows closed on the desktop this visit (a reload brings them back)
const closed = reactive(new Set<string>());

// rows in the log windows open the full career page
const router = useRouter();
const openCareer = () => router.push("/career");
</script>

<template>
  <div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
    <div class="flex min-w-0 flex-col gap-4 lg:col-span-7">
      <!-- welcome -->
      <RetroWindow
        v-if="!closed.has('welcome')"
        title="Welcome"
        icon="logo"
        @close="closed.add('welcome')"
      >
        <!-- header band -->
        <div class="flex items-center gap-4 border-b border-[#808080] bg-white px-4 py-3 shadow-[0_1px_0_#fff] sm:px-5">
          <div class="min-w-0 flex-1">
            <h1 class="pixel text-3xl leading-tight font-bold sm:text-4xl">Hi, I'm Max.</h1>
            <p class="mt-1 text-[13px] text-[#404040]">
              software developer &amp; master's student in software engineering
            </p>
          </div>
          <AppIcon name="computer" :size="48" class="max-sm:hidden" />
        </div>

        <div class="grid gap-3 p-3 sm:grid-cols-[minmax(0,15rem)_1fr] sm:p-4">
          <!-- topics -->
          <ul class="flex flex-col" @mouseleave="hovered = null">
            <li v-for="t in topics" :key="t.to">
              <NuxtLink
                :to="t.to"
                class="topic flex items-center gap-2.5 px-2 py-1.5 text-[13px] outline-none"
                @mouseenter="hovered = t"
                @focus="hovered = t"
                @blur="hovered = null"
              >
                <AppIcon :name="t.icon" :size="24" />
                <span class="truncate">{{ t.label }}</span>
              </NuxtLink>
            </li>
          </ul>

          <!-- blurb -->
          <div class="sunken flex min-h-36 flex-col gap-2 px-3! py-2.5! text-[13px] leading-relaxed">
            <template v-if="hovered">
              <p class="pixel text-base font-semibold">{{ hovered.label }}</p>
              <p>{{ hovered.blurb }}</p>
              <p class="mt-auto text-xs text-[#404040]">Click to open.</p>
            </template>
            <template v-else>
              <p>
                I'm studying software engineering at Hochschule Heilbronn and build
                <b>web apps</b>, <b>agentic systems</b> and <b>AI projects</b>.
              </p>
              <p>Pick a topic on the left to get started, or just poke around the desktop.</p>
            </template>
          </div>
        </div>

        <hr class="hr95 mx-3 my-0" />

        <div class="flex flex-wrap items-center gap-2 p-3">
          <a
            v-for="s in socials"
            :key="s.label"
            :href="s.to"
            target="_blank"
            rel="noopener"
            :aria-label="s.label"
            class="btn95 min-w-0! px-2!"
          >
            <UIcon :name="s.icon" class="size-4" />
          </a>
          <MailButton class="min-w-0! px-2!" />
          <span class="flex-1" />
          <button type="button" class="btn95" @click="closed.add('welcome')">Close</button>
        </div>
      </RetroWindow>

      <!-- projects explorer -->
      <RetroWindow
        v-if="!closed.has('projects')"
        title="C:\Projects"
        icon="folder"
        @close="closed.add('projects')"
      >
        <div class="mb-1 flex items-center gap-2 text-xs">
          <span>Address</span>
          <span class="sunken flex-1 truncate px-1! text-[13px]">
            <AppIcon name="folder" class="mr-1.5 -mb-0.5 inline-block align-baseline" />C:\Projects\featured
          </span>
        </div>
        <div class="sunken p-2!">
          <div class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ProjectDisplay collection-name="studentProject" :limit="3" bare />
            <ProjectDisplay collection-name="personalProject" :limit="1" bare />
          </div>
        </div>
        <template #status>
          <span class="flex-1">featured projects</span>
          <NuxtLink to="/projects" class="link95">Show all…</NuxtLink>
        </template>
      </RetroWindow>
    </div>

    <div class="flex min-w-0 flex-col gap-4 lg:col-span-5">
      <!-- studies + career -->
      <template v-for="log in logs" :key="log.id">
        <RetroWindow
          v-if="log.entries.length && !closed.has(log.id)"
          :title="log.title"
          icon="career"
          @close="closed.add(log.id)"
        >
          <div class="sunken max-h-60 overflow-auto p-0!">
            <table class="list95">
              <thead>
                <tr>
                  <th v-for="c in log.columns" :key="c">{{ c }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="entry in log.entries"
                  :key="entry.path"
                  class="cursor-pointer"
                  tabindex="0"
                  @click="openCareer()"
                  @keydown.enter="openCareer()"
                >
                  <td>{{ entry.role }}</td>
                  <td>{{ entry.company }}</td>
                  <td class="text-muted95 whitespace-nowrap">
                    {{ entry.start }} – {{ entry.current ? "now" : entry.end }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <template #status>
            <span class="flex-1">{{ log.summary }}</span>
            <NuxtLink to="/career" class="link95">Open log…</NuxtLink>
          </template>
        </RetroWindow>
      </template>

      <!-- research -->
      <RetroWindow
        v-if="!closed.has('research')"
        title="Research.doc"
        icon="research"
        body-class="flex flex-col gap-3 p-2"
        @close="closed.add('research')"
      >
        <NuxtLink
          v-for="p in papers"
          :key="p.title"
          to="/research"
          class="group flex flex-col gap-1"
        >
          <span class="flex items-baseline justify-between gap-2 text-[13px]">
            <span class="truncate group-hover:underline">
              <b>{{ p.kind }}</b> — {{ p.title }}
            </span>
            <span class="text-muted95 shrink-0 text-xs">
              {{ RESEARCH_STATUS_META[p.status].label }}
            </span>
          </span>
          <span class="progress95" role="progressbar" :aria-valuenow="PROGRESS[p.status]" aria-valuemin="0" aria-valuemax="100">
            <span :style="{ width: `${PROGRESS[p.status]}%` }" />
          </span>
        </NuxtLink>
      </RetroWindow>
    </div>
  </div>
</template>

<style scoped>
/* welcome topics: flat until hovered, then a raised button like Win98's welcome screen */
.topic:hover,
.topic:focus-visible {
  background: var(--w-face);
  box-shadow: var(--w-raised);
}
.topic:focus-visible span {
  outline: 1px dotted #000;
}
</style>
