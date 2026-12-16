<script setup>
import { nextTick, onMounted, ref } from 'vue'
import AccessGate from './components/AccessGate.vue'
import CoverSection from './components/CoverSection.vue'
import DesktopReport from './components/DesktopReport.vue'
import MobileReport from './components/MobileReport.vue'
import PhotoViewer from './components/PhotoViewer.vue'

const state = ref('checking')
const user = ref(null)
const serviceError = ref(false)
const localDemo = import.meta.env.DEV && new URLSearchParams(window.location.search).get('demo') === '1'

onMounted(async () => {
  if (localDemo) {
    state.value = 'demo'
    await nextTick()
    await import('../script.js')
    return
  }
  try {
    const response = await fetch('/api/session', { credentials: 'same-origin', cache: 'no-store' })
    if (response.status === 401) { state.value = 'login'; return }
    if (!response.ok) throw new Error('session unavailable')
    const result = await response.json()
    user.value = result.user
    state.value = 'waiting'
  } catch { serviceError.value = true; state.value = 'login' }
})
function signedIn(value) { user.value = value; serviceError.value = false; state.value = 'waiting' }
function signedOut() { user.value = null; serviceError.value = false; state.value = 'login' }
</script>

<template>
  <AccessGate v-if="state !== 'demo'" :state="state" :user="user" :service-error="serviceError" @signed-in="signedIn" @signed-out="signedOut" />
  <Teleport v-else to="body">
    <CoverSection />
    <div class="progress" aria-hidden="true"><span></span></div>
    <MobileReport />
    <DesktopReport />
    <PhotoViewer />
  </Teleport>
</template>
