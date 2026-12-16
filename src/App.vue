<script setup>
import { nextTick, onMounted, ref } from 'vue'
import AccessGate from './components/AccessGate.vue'
import CoverSection from './components/CoverSection.vue'
import AuthenticatedReport from './components/AuthenticatedReport.vue'
import DesktopReport from './components/DesktopReport.vue'
import MobileReport from './components/MobileReport.vue'
import PhotoViewer from './components/PhotoViewer.vue'

const state = ref('checking')
const user = ref(null)
const report = ref(null)
const reportError = ref('')
const serviceError = ref(false)
const localDemo = import.meta.env.DEV && new URLSearchParams(window.location.search).get('demo') === '1'

async function loadReport() {
  state.value = 'checking'
  reportError.value = ''
  try {
    const response = await fetch('/api/report', { credentials: 'same-origin', cache: 'no-store' })
    if (response.status === 401) { user.value = null; state.value = 'login'; return }
    if (!response.ok) throw new Error('Sumber rapor belum dapat dibaca. Coba lagi sebentar.')
    const result = await response.json()
    report.value = result.report
    state.value = 'report'
  } catch (error) {
    reportError.value = error.message || 'Rapor belum dapat dibuka. Coba lagi sebentar.'
    state.value = 'waiting'
  }
}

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
    await loadReport()
  } catch { serviceError.value = true; state.value = 'login' }
})
async function signedIn(value) { user.value = value; serviceError.value = false; await loadReport() }
function accessSignedOut() { user.value = null; report.value = null; reportError.value = ''; serviceError.value = false; state.value = 'login' }
async function reportSignedOut() {
  try { await fetch('/api/session', { method: 'DELETE', credentials: 'same-origin', cache: 'no-store' }) }
  finally { accessSignedOut() }
}
</script>

<template>
  <template v-if="state === 'demo'">
    <Teleport to="body">
      <CoverSection />
      <div class="progress" aria-hidden="true"><span></span></div>
      <MobileReport />
      <DesktopReport />
      <PhotoViewer />
    </Teleport>
  </template>
  <AuthenticatedReport v-else-if="state === 'report' && report" :report="report" @signed-out="reportSignedOut" />
  <AccessGate v-else :state="state" :user="user" :service-error="serviceError" :report-error="reportError" @signed-in="signedIn" @signed-out="accessSignedOut" @retry-report="loadReport" />
</template>
