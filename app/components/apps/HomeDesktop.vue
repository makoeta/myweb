<script setup lang="ts">
// The desktop "widgets" (welcome, screensaver, featured projects, career,
// research). Always mounted under the app windows, see layouts/default.vue.
import ProjectDisplay from "~/components/projectDisplay.vue";
import { SOCIAL_LINKS } from "~/utils/site";
import { PAPERS, RESEARCH_STATUS_META, type ResearchStatus } from "~/utils/research";

const socials = SOCIAL_LINKS;

// rotating role line under the headline — cycles with the decrypt effect.
const roles = ["web apps", "agentic systems", "AI projects"];
const roleIndex = ref(0);
let roleTimer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  roleTimer = setInterval(() => {
    roleIndex.value = (roleIndex.value + 1) % roles.length;
  }, 4200);
});
onBeforeUnmount(() => clearInterval(roleTimer));

// surface the 3 most recent jobs on the landing page (studies excluded).
// getCachedData reuses the payload from the initial load: without it,
// useAsyncData re-runs the query in the browser on in-app navigation, where the
// career collection dump isn't loaded, so it returned empty and the section
// disappeared until a hard reload.
const { data: jobs } = await useAsyncData(
  "home-career",
  () => queryCollection("career").where("type", "=", "work").limit(3).all(),
  {
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
  }
);

// research status drawn as a classic segmented progress bar
const PROGRESS: Record<ResearchStatus, number> = { done: 100, ongoing: 55, planned: 8 };

// windows closed on the desktop this visit (a reload brings them back)
const closed = reactive(new Set<string>());

// rows in the Career.log window open the full career page
const router = useRouter();
const openCareer = () => router.push("/career");
</script>

<template>
  <div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
    <!-- welcome -->
    <RetroWindow
      v-if="!closed.has('welcome')"
      title="Welcome to MaxOS 98"
      icon="i-pixelarticons-human"
      class="lg:col-span-7"
      body-class="p-4 sm:p-5"
      @close="closed.add('welcome')"
    >
      <div class="flex flex-col gap-4">
        <div class="sunken bg-black! px-3 py-2 mono95 text-lg leading-snug text-[#c0c0c0]">
          C:\&gt; whoami<br />
          <span class="text-white">maximilian_koenig</span>
        </div>

        <h1 class="pixel text-3xl leading-tight font-bold wrap-break-word sm:text-5xl">
          <DecryptText text="Maximilian König" :interval="32" :cycles-per-char="6" />
        </h1>

        <p class="text-base">
          software developer &amp; student — building
          <b class="bg-[#000080] px-1 text-white">
            <DecryptText
              :key="roleIndex"
              :text="roles[roleIndex] ?? ''"
              :interval="40"
              :cycles-per-char="5"
              watch-text
            />
          </b>
          <span class="cursor-blink">_</span>
        </p>

        <hr class="hr95 my-0" />

        <div class="flex flex-wrap items-center gap-2">
          <NuxtLink to="/projects" class="btn95 is-default">
            <UIcon name="i-pixelarticons-folder" class="size-4" /> View projects
          </NuxtLink>
          <NuxtLink to="/contact" class="btn95">
            <UIcon name="i-pixelarticons-mail" class="size-4" /> Get in touch
          </NuxtLink>
          <span class="flex-1" />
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
        </div>
      </div>
    </RetroWindow>

    <!-- 3d screensaver -->
    <RetroWindow
      v-if="!closed.has('screensaver')"
      title="screensaver.scr"
      icon="i-pixelarticons-monitor"
      class="lg:col-span-5"
      :status="['Running', 'OpenGL']"
      @close="closed.add('screensaver')"
    >
      <div class="sunken relative h-56 overflow-hidden bg-black! sm:h-72 lg:h-[19.5rem]">
        <ClientOnly>
          <HeroThree color="#33ff99" />
        </ClientOnly>
      </div>
    </RetroWindow>

    <!-- projects explorer -->
    <RetroWindow
      v-if="!closed.has('projects')"
      title="C:\Projects"
      icon="i-pixelarticons-folder"
      :menu="['File', 'Edit', 'View', 'Help']"
      class="lg:col-span-7"
      @close="closed.add('projects')"
    >
      <div class="mb-1 flex items-center gap-2 text-xs">
        <span>Address</span>
        <span class="sunken flex-1 truncate px-1! text-[13px]">
          <UIcon name="i-pixelarticons-folder" class="mr-1 -mb-0.5 size-3.5 text-[#c9a800]" />C:\Projects\featured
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

    <div class="flex flex-col gap-4 lg:col-span-5">
      <!-- career -->
      <RetroWindow
        v-if="jobs?.length && !closed.has('career')"
        title="Career.log"
        icon="i-pixelarticons-briefcase"
        @close="closed.add('career')"
      >
        <div class="sunken max-h-60 overflow-auto p-0!">
          <table class="list95">
            <thead>
              <tr>
                <th>Role</th>
                <th>Company</th>
                <th>Period</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="job in jobs"
                :key="job.path"
                class="cursor-pointer"
                tabindex="0"
                @click="openCareer()"
                @keydown.enter="openCareer()"
              >
                <td>{{ job.role }}</td>
                <td>{{ job.company }}</td>
                <td class="text-muted95 whitespace-nowrap">
                  {{ job.start }} – {{ job.current ? "now" : job.end }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <template #status>
          <span class="flex-1">{{ jobs.length }} recent entries</span>
          <NuxtLink to="/career" class="link95">Open log…</NuxtLink>
        </template>
      </RetroWindow>

      <!-- research -->
      <RetroWindow
        v-if="!closed.has('research')"
        title="Research.doc"
        icon="i-pixelarticons-notes"
        body-class="flex flex-col gap-3 p-2"
        @close="closed.add('research')"
      >
        <NuxtLink
          v-for="p in PAPERS"
          :key="p.kind"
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
.cursor-blink {
  animation: cursor-blink 1.1s step-end infinite;
}
@keyframes cursor-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}
</style>
