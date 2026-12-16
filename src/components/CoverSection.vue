<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ report: { type: Object, required: true } })
const emit = defineEmits(['open-report', 'signed-out'])

const roleDetails = {
  designer: { label: 'Designer', regiment: 'Military Police', crest: 'military-police.png' },
  researcher: { label: 'Researcher', regiment: 'Garrison', crest: 'garrison.png' },
  illustrator: { label: 'Illustrator', regiment: 'Training Corps', crest: 'training-corps.png' },
  engineer: { label: 'Engineer', regiment: 'Survey Corps', crest: 'wings-of-freedom.webp' },
  member: { label: 'Anggota', regiment: 'Survey Corps', crest: 'wings-of-freedom.webp' }
}

const profile = computed(() => props.report.profile || {})
const role = computed(() => roleDetails[String(profile.value.role || 'member').toLowerCase()] || roleDetails.member)
const name = computed(() => profile.value.displayName || props.report.personal?.targetName || 'Anggota Survey Corps')
const year = computed(() => props.report.year || 2026)
const emblem = computed(() => `/assets/aot/${role.value.crest}`)
const portrait = ref(props.report.personal?.profilePhoto || '/assets/aot/dummy-scout.webp')

function onPortraitError(event) {
  if (event.currentTarget.src.endsWith('/assets/aot/dummy-scout.webp')) {
    event.currentTarget.classList.add('image-unavailable')
    return
  }
  event.currentTarget.src = '/assets/aot/dummy-scout.webp'
}
</script>

<template>
  <section class="scout-cover" id="cover" aria-labelledby="cover-title">
    <div class="cover-archive">
      <div class="cover-brand">
        <img src="/assets/aot/anime-wordmark.svg" alt="Attack on Titan" width="158" height="32">
        <span>UI/UX WRAPPED <b>{{ year }}</b></span>
      </div>
      <div class="cover-title">
        <span class="cover-kicker">Beyond the Walls</span>
        <h1 id="cover-title">Rapor<br>tahunan<span>.</span></h1>
      </div>
      <div class="cover-visual">
        <div class="cover-atlas-rings" aria-hidden="true"></div>
        <img class="cover-portrait" :src="portrait" :alt="`Ilustrasi rapor ${name}`" width="900" height="1200" @error="onPortraitError">
        <img class="cover-crest cover-crest-default" :src="emblem" :alt="`${role.regiment} emblem`" width="400" height="515">
        <img class="cover-crest cover-crest-role" :src="emblem" alt="" width="400" height="515">
        <img class="cover-titan" src="/assets/titan-sticker.webp" alt="" width="800" height="534">
      </div>
      <div class="cover-actions">
        <div class="cover-nameplate">
          <span>Disiapkan untuk</span>
          <strong>{{ name }}</strong>
        </div>
        <div class="cover-regiments" :aria-label="`${role.label} · ${role.regiment}`">
          <div data-selected>
            <img :src="emblem" alt="">
            <span>{{ role.regiment }}<span class="cover-role-label">{{ role.label }}</span></span>
          </div>
        </div>
        <button class="cover-open" type="button" @click="emit('open-report')">Buka rapor <span aria-hidden="true">↗</span></button>
        <button class="cover-exit" type="button" @click="emit('signed-out')">Keluar dari rapor</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cover-exit {
  padding: 8px 0 3px;
  border: 0;
  border-bottom: 1px solid #d1af6b80;
  color: #eed09b;
  background: transparent;
  font: 600 10px/1.3 "IBM Plex Mono", monospace;
  letter-spacing: .08em;
  text-transform: uppercase;
  cursor: pointer;
}
.cover-exit:focus-visible { outline: 2px solid #fff0c8; outline-offset: 4px; }
.cover-open { cursor: pointer; }
.cover-portrait.image-unavailable { visibility: hidden; }
</style>
