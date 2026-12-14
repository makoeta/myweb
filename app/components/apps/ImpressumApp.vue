<script setup lang="ts">
import { ref } from "vue";

// ALL imprint fields (name, address, e-mail) are stored Base64-ENCODED in
// the env, so no plaintext detail ever ships in the delivered HTML or the JS
// payload — a crawler grepping the static files finds nothing harvestable. They
// are decoded in the browser only after the visitor clicks "Angaben anzeigen",
// so the rendered DOM stays free of any personal data until then (defeats JS-
// rendering crawlers too, since they don't click). See nuxt.config runtimeConfig.
const cfg = useRuntimeConfig().public.imprint;
const decode = (b64: string) => {
  if (!b64) return "";
  try {
    return atob(b64);
  } catch {
    return "";
  }
};
const reverse = (s: string) => s.split("").reverse().join("");

// <noscript> fallback: reversed plaintext, readable to no-JS humans via a CSS
// bidi-override but not plainly grep-able in the raw HTML source.
const nameReversed = reverse(decode(cfg.name));
const addressReversed = [cfg.street, cfg.city, cfg.country]
  .map(decode)
  .filter(Boolean)
  .map(reverse);
const emailReversed = reverse(decode(cfg.email));

// Revealed only on explicit user interaction.
const revealed = ref(false);
const name = ref("");
const address = ref<string[]>([]);
const email = ref("");
const reveal = () => {
  name.value = decode(cfg.name);
  address.value = [cfg.street, cfg.city, cfg.country].map(decode).filter(Boolean);
  email.value = decode(cfg.email);
  revealed.value = true;
};
</script>

<template>
  <RetroWindow
    title="Impressum.txt - Notepad"
    icon="i-pixelarticons-info-box"
    :menu="['File', 'Edit', 'Search', 'Help']"
  >
    <section class="sunken flex flex-col gap-6 px-4! py-4! sm:px-6!">
    <header class="flex flex-col gap-1">
      <h1 class="pixel text-3xl font-bold">Impressum</h1>
      <p class="text-[#404040]">Angaben gemäß § 5 TMG</p>
    </header>

      <template v-if="revealed">
        <address class="not-italic leading-relaxed">
          {{ name }}<br />
          <template v-for="line in address" :key="line">
            {{ line }}<br />
          </template>
        </address>

        <div class="flex flex-col gap-2">
          <h2 class="pixel text-xl font-semibold">Kontakt</h2>
          <p>
            E-Mail:
            <a :href="`mailto:${email}`" class="link95">{{ email }}</a>
          </p>
        </div>
      </template>

      <template v-else>
        <button type="button" class="btn95 w-fit" @click="reveal">
          <UIcon name="i-pixelarticons-eye" class="size-4" /> Angaben anzeigen
        </button>
        <noscript>
          <address class="not-italic leading-relaxed">
            <span style="unicode-bidi: bidi-override; direction: rtl">{{
              nameReversed
            }}</span
            ><br />
            <template v-for="line in addressReversed" :key="line">
              <span style="unicode-bidi: bidi-override; direction: rtl">{{
                line
              }}</span
              ><br />
            </template>
          </address>
          <p class="text-muted">
            E-Mail:
            <span style="unicode-bidi: bidi-override; direction: rtl">{{
              emailReversed
            }}</span>
          </p>
        </noscript>
      </template>
    </section>
  </RetroWindow>
</template>
