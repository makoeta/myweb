<script setup lang="ts">
import { SOCIAL_LINKS } from "~/utils/site";

const links = SOCIAL_LINKS.map((s) => ({ ...s, label: s.label.toLowerCase() }));
const { close } = useDesktop();
</script>

<template>
  <RetroWindow
    title="Contact"
    icon="i-pixelarticons-mail"
    body-class="p-4"
  >
    <div class="flex gap-4">
      <UIcon name="i-pixelarticons-message" class="size-12 shrink-0 text-[#000080]" />
      <div class="flex flex-col gap-1">
        <h1 class="pixel text-xl font-bold">Get in touch</h1>
        <p class="text-[13px]">feel free to reach out — i'm always happy to chat.</p>
      </div>
    </div>

    <fieldset class="groupbox mt-5">
      <legend>Reach me via</legend>
      <div class="flex flex-col gap-2">
        <a
          v-for="link in links"
          :key="link.label"
          :href="link.to"
          target="_blank"
          rel="noopener"
          class="btn95 justify-start!"
        >
          <UIcon :name="link.icon" class="size-4" /> {{ link.label }}
        </a>
        <MailButton class="justify-start!">email</MailButton>
      </div>
    </fieldset>

    <div class="mt-4 flex justify-end gap-2">
      <NuxtLink to="/impressum" class="btn95">Impressum</NuxtLink>
      <button type="button" class="btn95 is-default" @click="close('/contact')">OK</button>
    </div>
  </RetroWindow>
</template>
