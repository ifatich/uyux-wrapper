<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import DesktopReport from './DesktopReport.vue'
import ReportDashboard from './ReportDashboard.vue'

const props = defineProps({ report: { type: Object, required: true } })
const emit = defineEmits(['signed-out'])

onMounted(() => {
  document.body.dataset.theme = 'aot'
})

onBeforeUnmount(() => {
  delete document.body.dataset.theme
  delete document.body.dataset.reportRole
})
</script>

<template>
  <div class="authenticated-report">
    <div class="live-desktop">
      <DesktopReport :report="report" @signed-out="emit('signed-out')" />
    </div>
    <div class="live-mobile">
      <ReportDashboard :report="report" @signed-out="emit('signed-out')" />
    </div>
  </div>
</template>

<style scoped>
.live-desktop { display: block; }
.live-mobile { display: none; }
@media (max-width: 700px) {
  .live-desktop { display: none; }
  .live-mobile { display: block; }
}
</style>
