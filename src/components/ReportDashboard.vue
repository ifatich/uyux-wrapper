<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ report: { type: Object, required: true }, showCover: { type: Boolean, default: true } })
const emit = defineEmits(['signed-out', 'show-cover'])
const scrollProgress = ref(0)

const emblems = [
  '/assets/aot/wings-of-freedom.webp',
  '/assets/aot/military-police.png',
  '/assets/aot/garrison.png',
  '/assets/aot/training-corps.png'
]

function splitItems(items, size = 3) {
  const groups = []
  for (let index = 0; index < items.length; index += size) groups.push(items.slice(index, index + size))
  return groups
}

const pages = computed(() => {
  const result = props.showCover ? [{ id: 'cover', type: 'cover', wall: 'cover' }] : []
  const team = props.report.team || { scores: [], sections: [] }
  const personal = props.report.personal || { scores: [], sections: [], responseCount: 0, photos: [] }
  result.push({ id: 'team-scores', type: 'metrics', wall: 'maria', kicker: 'WALL MARIA · RAPOR TIM', title: 'Kekuatan pasukan', scores: team.scores || [], average: team.average, responseCount: team.respondentCount || 0, group: 'TEAM' })

  function appendSections(sections, wall, group) {
    for (const section of sections || []) {
      const items = section.items || []
      const batches = splitItems(items, section.kind === 'photos' ? 4 : 3)
      if (!batches.length) {
        result.push({ id: `${group}-${section.id}-empty`, type: 'empty-section', wall, kicker: `${wall.toUpperCase()} · ${group}`, title: section.title, sourceQuestion: section.question, section })
        continue
      }
      batches.forEach((batch, index) => result.push({
        id: `${group}-${section.id}-${index + 1}`,
        type: section.kind === 'photos' ? 'photos' : 'responses',
        wall,
        kicker: `${wall.toUpperCase()} · ${group}`,
        title: section.title,
        sourceQuestion: section.question,
        section,
        items: batch,
        batchNumber: index + 1,
        batchCount: batches.length,
        itemOffset: index * (section.kind === 'photos' ? 4 : 3)
      }))
    }
  }

  appendSections((team.sections || []).filter(section => section.kind === 'photos' && section.items?.length), 'maria', 'ARSIP TIM')
  const teamMessages = (team.sections || []).filter(section => section.kind === 'responses' && section.items?.length)
  if (teamMessages.length) result.push({ id: 'team-messages-divider', type: 'message-divider', wall: 'maria', kicker: 'WALL MARIA · TRANSMISSION ARCHIVE', title: 'Pesan untuk tim', description: 'Masukan bersama dari evaluasi pasukan, dikelompokkan berdasarkan pertanyaan.', messageCount: teamMessages.reduce((count, section) => count + (section.items || []).length, 0), sectionCount: teamMessages.length, group: 'TEAM' })
  appendSections(teamMessages, 'maria', 'PESAN UNTUK TIM')
  result.push({ id: 'personal-scores', type: 'metrics', wall: 'rose', kicker: 'WALL ROSE · RAPOR PERSONAL', title: 'Peta kekuatan', scores: personal.scores || [], average: personal.average, responseCount: personal.responseCount || 0, group: 'PERSONAL' })
  if (!(personal.responseCount > 0)) result.push({ id: 'personal-no-data', type: 'no-data', wall: 'rose', kicker: 'WALL ROSE · RAPOR PERSONAL', title: 'Belum ada penilaian individu', group: 'PERSONAL' })
  const personalMessages = (personal.sections || []).filter(section => section.kind === 'responses' && section.items?.length)
  if (personalMessages.length) result.push({ id: 'personal-messages-divider', type: 'message-divider', wall: 'sina', kicker: 'WALL SINA · PERSONAL TRANSMISSIONS', title: 'Pesan personal untukmu', description: `Apresiasi dan saran yang ditujukan khusus untuk ${props.report.profile?.displayName || 'anggota ini'}.`, messageCount: personalMessages.reduce((count, section) => count + (section.items || []).length, 0), sectionCount: personalMessages.length, group: 'PERSONAL' })
  appendSections(personalMessages, 'sina', 'PESAN PERSONAL')
  appendSections((personal.sections || []).filter(section => section.kind === 'photos' && section.items?.length), 'sina', 'ARSIP PERSONAL')
  result.push({ id: 'closing', type: 'closing', wall: 'closing' })
  return result.map((page, index) => ({ ...page, pageNumber: index + 1, pageCount: result.length, emblem: emblems[index % emblems.length] }))
})

function scoreWidth(value) { return `${Math.max(0, Math.min(100, (Number(value) || 0) / 5 * 100))}%` }
function onImageError(event) { event.currentTarget.classList.add('image-unavailable') }
function updateProgress(event) {
  const reader = event.currentTarget
  const scrollableHeight = reader.scrollHeight - reader.clientHeight
  scrollProgress.value = scrollableHeight > 0 ? Math.min(100, Math.max(0, reader.scrollTop / scrollableHeight * 100)) : 0
}
</script>

<template>
  <main class="report-reader" aria-label="Rapor tahunan 2026" @scroll.passive="updateProgress">
    <div class="reader-progress" aria-hidden="true"><span :style="{ width: `${scrollProgress}%` }"></span></div>
    <button class="reader-signout" type="button" @click="emit('signed-out')">Keluar ↗</button>
    <section v-for="page in pages" :id="page.type === 'cover' ? 'report-cover' : undefined" :key="page.id" class="report-page" :class="[`wall-${page.wall}`, `page-${page.type}`]" :aria-label="`${page.pageNumber} dari ${page.pageCount}`">
      <div class="page-ornament ornament-one" aria-hidden="true"></div>
      <div class="page-ornament ornament-two" aria-hidden="true"></div>
      <div class="page-inner">
        <template v-if="page.type === 'cover'">
          <div class="cover-header">
            <img class="aot-wordmark" src="/assets/aot/anime-wordmark.svg" alt="Attack on Titan">
            <span>UI/UX WRAPPED · {{ report.year || 2026 }}</span>
            <img class="cover-emblem" src="/assets/aot/wings-of-freedom.webp" alt="Survey Corps">
          </div>
          <div class="cover-grid">
            <div class="cover-copy">
              <span class="page-kicker">SURVEY CORPS / PERSONNEL FILE</span>
              <h1>RAPOR<br><em>TAHUNAN.</em></h1>
              <p>Rekaman perjalanan, pencapaian, dan orang-orang yang berjalan bersamamu sepanjang {{ report.year || 2026 }}.</p>
              <div class="cover-name"><span>DISIAPKAN UNTUK</span><strong>{{ report.profile?.displayName }}</strong><small>{{ report.profile?.role === 'member' ? 'ANGGOTA SURVEY CORPS' : (report.profile?.role || 'SURVEY CORPS').toUpperCase() }}</small></div>
            </div>
            <div class="cover-art">
              <img class="cover-landscape" src="/assets/aot/wall-city-landscape.png" alt="Lanskap kota di balik tembok">
              <div class="cover-portrait-wrap">
                <img class="cover-portrait" :src="report.personal?.profilePhoto || '/assets/aot/dummy-scout.webp'" alt="Potret untuk rapor" @error="onImageError">
              </div>
              <span class="cover-stamp">{{ report.year || 2026 }} · PERSONNEL ARCHIVE</span>
              <img class="cover-corner-emblem" :src="emblems[0]" alt="">
            </div>
          </div>
          <div class="page-footer"><span>BEYOND THE WALLS</span><span>01 / {{ page.pageCount }}</span></div>
        </template>

        <template v-else-if="page.type === 'closing'">
          <div class="closing-emblems" aria-hidden="true"><img v-for="(emblem, index) in emblems" :key="emblem" :src="emblem" :style="{ '--i': index }" alt=""></div>
          <span class="page-kicker">END OF FILE / BEGINNING OF MORE</span>
          <h2>SAMPAI<br><em>EKSPEDISI</em><br>BERIKUTNYA.</h2>
          <p>Terima kasih sudah berjalan bersama pasukan. Simpan momen ini, lalu terus bergerak.</p>
          <div class="closing-actions"><button type="button" @click="emit('show-cover')">KEMBALI KE COVER ↑</button><button type="button" @click="emit('signed-out')">KELUAR DARI RAPOR ↗</button></div>
          <div class="page-footer"><span>UI/UX WRAPPED · {{ report.year || 2026 }}</span><span>{{ page.pageNumber }} / {{ page.pageCount }}</span></div>
        </template>

        <template v-else-if="page.type === 'message-divider'">
          <div class="message-divider-content">
            <div class="divider-emblems" aria-hidden="true"><img :src="page.emblem" alt=""><span>✳</span><img :src="page.emblem" alt=""></div>
            <span class="wall-tab">{{ page.kicker }}</span>
            <h2>{{ page.title }}<i>.</i></h2>
            <p>{{ page.description }}</p>
            <div class="divider-counts"><span>{{ page.messageCount }} PESAN</span><i></i><span>{{ page.sectionCount }} KATEGORI</span></div>
          </div>
          <div class="page-footer"><span>ARKS / {{ page.wall.toUpperCase() }}</span><span>{{ page.pageNumber.toString().padStart(2, '0') }} / {{ page.pageCount.toString().padStart(2, '0') }}</span></div>
        </template>

        <template v-else>
          <header class="page-heading">
            <div>
              <span class="wall-tab">{{ page.kicker }}</span>
              <h2>{{ page.title }}<i>.</i></h2>
              <p v-if="page.sourceQuestion" class="source-question">{{ page.sourceQuestion }}</p>
            </div>
            <div class="heading-mark"><img :src="page.emblem" alt="Lambang pasukan"><span>{{ page.pageNumber.toString().padStart(2, '0') }} / {{ page.pageCount.toString().padStart(2, '0') }}</span></div>
          </header>

          <div v-if="page.type === 'metrics'" class="metrics-content">
            <div class="score-summary"><span>RERATA SKALA 5</span><strong>{{ page.average == null ? '—' : page.average.toFixed(2) }}</strong><small>{{ page.responseCount }} {{ page.group === 'TEAM' ? 'RESPON TIM' : 'PENILAIAN UNTUKMU' }}</small></div>
            <div class="metric-list">
              <article v-for="score in page.scores" :key="score.id" class="metric-row">
                <div class="metric-title"><span>{{ score.label }}</span><strong>{{ score.average == null ? '—' : score.average.toFixed(1) }}</strong></div>
                <div class="metric-track"><span :style="{ width: scoreWidth(score.average) }"></span></div>
                <small>{{ score.responses }} respons · dari 5</small>
              </article>
            </div>
          </div>

          <div v-else-if="page.type === 'responses'" class="response-grid">
            <article v-for="(item, index) in page.items" :key="`${page.id}-${index}`" class="response-card">
              <div class="response-top"><span>✳ ANONYMOUS</span><span>{{ (page.itemOffset + index + 1).toString().padStart(2, '0') }}</span></div>
              <p>{{ item.text }}</p>
              <img :src="page.emblem" alt="" class="response-emblem">
            </article>
          </div>

          <div v-else-if="page.type === 'photos'" class="photo-grid">
            <a v-for="item in page.items" :key="item.id" class="photo-card" :href="item.url" target="_blank" rel="noopener noreferrer">
              <img :src="item.previewUrl" :alt="item.label" loading="lazy" @error="onImageError">
              <span>{{ item.label }} <b>↗</b></span>
            </a>
          </div>

          <div v-else class="no-data-card">
            <img :src="page.emblem" alt="" aria-hidden="true">
            <strong>{{ page.type === 'no-data' ? 'Belum ada penilaian untuk anggota ini.' : 'Belum ada jawaban pada section ini.' }}</strong>
            <p v-if="page.type === 'no-data'">Bagian penilaian individu akan muncul saat data untuk {{ report.profile?.displayName }} tersedia di spreadsheet.</p>
          </div>
          <div class="page-footer"><span>ARKS / {{ page.wall.toUpperCase() }}</span><span>{{ page.pageNumber.toString().padStart(2, '0') }} / {{ page.pageCount.toString().padStart(2, '0') }}</span></div>
        </template>
      </div>
    </section>
  </main>
</template>

<style scoped>
.report-reader{height:100vh;height:100dvh;overflow-y:auto;overscroll-behavior-y:contain;scroll-snap-type:y mandatory;background:#f3e8c9;color:#1c2119;font-family:'DM Sans',Arial,sans-serif;scrollbar-width:thin;scrollbar-color:#a84b31 #e9d8ad}
.reader-progress{position:fixed;z-index:20;top:0;left:0;right:0;height:4px;background:#263c31}.reader-progress span{display:block;height:100%;background:#e2aa59;transition:width .2s ease}
.reader-signout{position:fixed;z-index:21;top:14px;right:16px;padding:9px 13px;border:1px solid #f0d397;background:#182d24;color:#fff1cf;font:700 11px 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.report-page{--paper:#f5e8c9;--ink:#22251d;--accent:#a7472f;--green:#284638;position:relative;isolation:isolate;display:grid;min-height:100vh;min-height:100dvh;overflow:hidden;scroll-snap-align:start;scroll-snap-stop:always;padding:clamp(22px,4vw,64px);background:var(--paper);border-bottom:6px solid #23392d}
.report-page:before{position:absolute;z-index:-2;inset:9px;content:'';border:1px solid #906644;outline:1px solid #b78b50;outline-offset:-5px;pointer-events:none}
.report-page:after{position:absolute;z-index:-2;inset:0;content:'';opacity:.26;pointer-events:none;background-image:radial-gradient(#835d3a 1px,transparent 1px);background-size:13px 13px;mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.wall-cover{color:#fff0cb;background:#1b2d23}.wall-cover:after{opacity:.8;background-image:linear-gradient(100deg,#17281fdd 12%,#21392944 65%,#17281f77),url('/assets/aot/wall-city-landscape.png');background-size:cover;background-position:center}
.wall-maria{--paper:#f7e6be;--accent:#b04a2f}.wall-rose{--paper:#d6dfc2;--accent:#426546}.wall-sina{--paper:#ecd6b7;--accent:#8c382b}.wall-closing{color:#f8e9c5;background:#20362a}.wall-closing:after{opacity:.24;background-size:cover;background-image:linear-gradient(120deg,#16271fe0,#293e31bb),url('/assets/aot/season-one-visual.jpg')}
.page-ornament{position:absolute;z-index:-1;pointer-events:none;border:1px solid currentColor;border-radius:50%;opacity:.18}.ornament-one{width:min(58vw,760px);aspect-ratio:1;right:-12%;top:-38%;box-shadow:0 0 0 26px currentColor,0 0 0 52px transparent,0 0 0 53px currentColor}.ornament-two{width:230px;height:230px;left:-130px;bottom:5%;box-shadow:0 0 0 18px transparent,0 0 0 19px currentColor}
.page-inner{width:min(1220px,100%);margin:auto;display:flex;flex-direction:column;min-height:calc(100vh - 2 * clamp(22px,4vw,64px));min-height:calc(100dvh - 2 * clamp(22px,4vw,64px));position:relative}
.cover-header{display:flex;align-items:center;gap:20px;min-height:52px;padding:0 0 14px;border-bottom:1px solid #e2c98d;position:relative}.aot-wordmark{width:clamp(120px,18vw,220px);height:auto;filter:brightness(0) invert(1)}.cover-header>span,.page-kicker,.cover-name span,.cover-name small,.cover-stamp,.page-footer,.wall-tab,.heading-mark span,.score-summary span,.score-summary small,.metric-row small,.response-top,.photo-card span,.closing-actions{font:700 10px/1.5 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase}.cover-header>span{color:#e3c78d}.cover-emblem{width:48px;height:56px;object-fit:contain;margin-left:auto;filter:drop-shadow(0 0 6px #fff4cc66)}
.cover-grid{display:grid;grid-template-columns:.85fr 1.15fr;align-items:center;gap:clamp(26px,5vw,72px);flex:1;padding:clamp(18px,4vh,44px) 0}.cover-copy{position:relative;z-index:2}.page-kicker{color:#d59e5f}.cover-copy h1{margin:18px 0;font:900 clamp(64px,9vw,128px)/.78 'Barlow Condensed','Impact',sans-serif;letter-spacing:-.035em;text-transform:uppercase}.cover-copy h1 em{font-style:normal;color:#f3c46d}.cover-copy p{max-width:470px;font-size:clamp(14px,1.3vw,18px);line-height:1.7;color:#f6e9cb}.cover-name{display:grid;gap:5px;margin-top:clamp(20px,5vh,48px);padding-top:14px;border-top:1px solid #e6cd9666}.cover-name span,.cover-name small{color:#d9bf8b}.cover-name strong{font:800 clamp(24px,3vw,40px)/1.05 'Barlow Condensed','Impact',sans-serif;text-transform:uppercase;color:#fff0ca}.cover-art{position:relative;min-height:clamp(300px,59vh,690px);border:2px solid #d1a365;background:#553d29;box-shadow:9px 10px 0 #101a13;transform:rotate(1deg);overflow:hidden}.cover-landscape{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.58;filter:saturate(.75)}.cover-portrait-wrap{position:absolute;inset:10% 18% 0;display:flex;align-items:end;justify-content:center}.cover-portrait{width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 3px 6px #20160f88)}.cover-portrait.image-unavailable{display:none}.cover-stamp{position:absolute;left:14px;bottom:16px;padding:10px 14px;color:#201e19;background:#f3d18b;transform:rotate(-4deg)}.cover-corner-emblem{position:absolute;right:15px;top:15px;width:58px;height:68px;object-fit:contain;filter:drop-shadow(0 0 5px #fff)}
.page-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;padding:0 0 clamp(18px,3vh,32px);border-bottom:2px solid #8c7750}.wall-tab{display:inline-flex;padding:7px 11px;background:var(--accent);color:#fff1d1;max-width:fit-content}.page-heading h2{max-width:900px;margin:clamp(13px,2.5vh,24px) 0 0;font:900 clamp(42px,6.7vw,92px)/.84 'Barlow Condensed','Impact',sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:var(--ink)}.page-heading h2 i{font-style:normal;color:var(--accent)}.source-question{max-width:760px;margin:16px 0 0;color:#5b604d;font-size:13px;line-height:1.45}.heading-mark{display:grid;justify-items:center;gap:6px;flex:none}.heading-mark img{width:48px;height:60px;object-fit:contain}.heading-mark span{color:#5f6552;font-size:9px}
.metrics-content{display:grid;grid-template-columns:minmax(170px,.42fr) 1fr;gap:clamp(20px,4vw,58px);align-items:center;flex:1;padding:clamp(18px,4vh,46px) 0}.score-summary{display:grid;gap:9px;padding:clamp(18px,3vw,32px);border:1px solid #836742;background:color-mix(in srgb,var(--accent) 12%,var(--paper));box-shadow:6px 6px 0 #352d1c28}.score-summary span,.score-summary small{color:#525d4c}.score-summary strong{font:900 clamp(52px,8vw,98px)/.82 'Barlow Condensed','Impact',sans-serif;color:var(--accent)}.metric-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.metric-row{padding:15px 16px 13px;border:1px solid #877957;background:#fff7e5;box-shadow:3px 3px 0 #372c1c1d}.metric-title{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;font-weight:700;font-size:14px;line-height:1.3}.metric-title strong{font:900 25px/.9 'Barlow Condensed','Impact',sans-serif;color:var(--accent)}.metric-track{height:7px;margin:12px 0 6px;background:#ddd0ad;overflow:hidden}.metric-track span{display:block;height:100%;background:linear-gradient(90deg,var(--green),var(--accent));transition:width .7s ease}.metric-row small{font-size:8px;color:#74705b}
.response-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(10px,2vw,18px);align-content:center;flex:1;padding:clamp(16px,3vh,30px) 0}.response-card{position:relative;display:flex;flex-direction:column;justify-content:space-between;min-height:clamp(150px,24vh,235px);padding:clamp(15px,2vw,24px);border:1px solid #916a42;outline:1px solid #b39568;outline-offset:-5px;background:#fff1d3;box-shadow:5px 6px 0 #342a1d26;overflow:hidden}.response-card:before,.response-card:after{position:absolute;content:'✦';color:var(--accent);opacity:.72;font-size:13px}.response-card:before{top:8px;left:9px}.response-card:after{right:9px;bottom:6px}.response-top{display:flex;justify-content:space-between;padding:0 4px 10px;border-bottom:1px solid #b9a982;color:#566856;font-size:9px}.response-card p{position:relative;z-index:1;margin:12px 28px 16px 0;font-size:clamp(14px,1.25vw,18px);line-height:1.55;color:#25342a}.response-emblem{position:absolute;right:10px;bottom:14px;width:32px;height:38px;object-fit:contain;opacity:.68}
.photo-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(10px,2vw,18px);align-content:center;flex:1;padding:clamp(14px,3vh,28px) 0}.photo-card{position:relative;display:flex;flex-direction:column;min-width:0;color:#20261f;text-decoration:none;border:1px solid #936a42;background:#fff2d5;box-shadow:4px 5px 0 #342a1d2b;padding:7px;transform:rotate(var(--tilt,0deg));transition:transform .25s ease,box-shadow .25s ease}.photo-card:nth-child(2n){--tilt:1deg}.photo-card:nth-child(3n){--tilt:-1deg}.photo-card:hover{transform:translateY(-4px) rotate(0);box-shadow:7px 9px 0 #342a1d30}.photo-card img{width:100%;height:clamp(120px,26vh,230px);object-fit:cover;background:#cbb88f}.photo-card img.image-unavailable{visibility:hidden}.photo-card span{display:flex;justify-content:space-between;gap:8px;padding:8px 5px 4px;font-size:8px;color:#354133}.photo-card b{color:var(--accent)}
.no-data-card{align-self:center;justify-self:center;display:grid;justify-items:center;gap:14px;width:min(620px,100%);padding:clamp(28px,6vw,65px);border:1px solid #8e7150;background:#fff2d5;text-align:center;box-shadow:7px 8px 0 #342a1d24}.no-data-card img{width:76px;height:90px;object-fit:contain}.no-data-card strong{font:800 clamp(24px,4vw,40px)/.95 'Barlow Condensed','Impact',sans-serif;text-transform:uppercase}.no-data-card p{max-width:460px;margin:0;color:#53604c;line-height:1.6}
.page-footer{display:flex;justify-content:space-between;gap:10px;margin-top:auto;padding-top:12px;border-top:1px solid #8d7955;color:#58614e;font-size:9px}.wall-cover .page-footer,.wall-closing .page-footer{border-color:#ddc78866;color:#dbc697}.page-footer span:first-child{max-width:75%}.page-empty-section .no-data-card{margin:20px auto}
.page-closing .page-inner{justify-content:center}.page-closing .page-kicker{color:#d9bb82}.page-closing h2{margin:20px 0;font:900 clamp(52px,10vw,140px)/.82 'Barlow Condensed','Impact',sans-serif;letter-spacing:-.02em;text-transform:uppercase}.page-closing h2 em{font-style:normal;color:#e8bd69}.page-closing p{max-width:480px;font-size:clamp(15px,1.6vw,20px);line-height:1.7;color:#ecdfc0}.closing-emblems{display:flex;gap:16px;margin-bottom:20px}.closing-emblems img{width:clamp(36px,5vw,62px);height:70px;object-fit:contain;animation:insignia-drift 3s ease-in-out infinite alternate;animation-delay:calc(var(--i)*.2s)}.closing-actions{display:flex;gap:20px;align-items:center;margin-top:20px;flex-wrap:wrap}.closing-actions a,.closing-actions button{padding:10px 14px;border:1px solid #d6bc84;background:transparent;color:#f6e4bf;text-decoration:none;cursor:pointer;font:inherit;letter-spacing:inherit}
.message-divider-content{align-self:center;display:grid;justify-items:center;gap:clamp(16px,3vh,30px);width:min(850px,100%);margin:auto;text-align:center}.divider-emblems{display:flex;align-items:center;gap:clamp(15px,3vw,34px)}.divider-emblems img{width:clamp(46px,7vw,88px);height:clamp(54px,8vw,100px);object-fit:contain}.divider-emblems span{color:var(--accent);font-size:clamp(24px,4vw,46px)}.page-message-divider .wall-tab{justify-self:center}.message-divider-content h2{max-width:850px;margin:0;font:900 clamp(50px,8vw,112px)/.84 'Barlow Condensed','Impact',sans-serif;letter-spacing:-.025em;text-transform:uppercase}.message-divider-content h2 i{font-style:normal;color:var(--accent)}.message-divider-content p{max-width:580px;margin:0;color:#535d4d;font-size:clamp(15px,1.5vw,19px);line-height:1.7}.divider-counts{display:flex;align-items:center;gap:16px;color:#53634f;font:700 10px/1.5 'IBM Plex Mono',monospace;letter-spacing:.12em}.divider-counts i{width:35px;height:1px;background:var(--accent)}.wall-sina.page-message-divider{--paper:#e7d6bb;--accent:#883f32}
@keyframes insignia-drift{to{transform:translateY(-7px) rotate(3deg)}}
@media(max-width:800px){.report-page{padding:20px}.page-inner{min-height:calc(100vh - 40px);min-height:calc(100dvh - 40px)}.cover-grid{grid-template-columns:.78fr 1.22fr;gap:18px}.cover-copy h1{font-size:clamp(55px,10vw,85px)}.cover-art{min-height:48vh}.metrics-content{grid-template-columns:150px 1fr;gap:14px}.metric-list{gap:8px}.metric-row{padding:12px}.metric-title{font-size:12px}.response-grid{gap:9px}.response-card{min-height:175px;padding:14px}.response-card p{font-size:14px}.photo-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:600px){.report-reader{scroll-snap-type:y mandatory}.reader-signout{top:10px;right:12px;padding:7px 9px;font-size:8px}.report-page{padding:17px;min-height:100vh;min-height:100svh}.report-page:before{inset:7px;outline-offset:-4px}.page-inner{min-height:calc(100vh - 34px);min-height:calc(100svh - 34px)}.cover-header{gap:10px;min-height:42px;padding-bottom:10px}.aot-wordmark{width:116px}.cover-header>span{font-size:8px}.cover-emblem{width:36px;height:43px}.cover-grid{grid-template-columns:1fr;gap:10px;padding:14px 0}.cover-copy h1{font-size:clamp(58px,16vw,76px);margin:12px 0}.cover-copy p{font-size:13px;line-height:1.45;max-width:340px;margin:0}.cover-name{margin-top:12px;padding-top:9px;gap:2px}.cover-name span,.cover-name small{font-size:8px}.cover-name strong{font-size:26px}.cover-art{min-height:0;height:min(39svh,360px);transform:none}.cover-portrait-wrap{inset:5% 15% 0}.cover-stamp{left:8px;bottom:9px;padding:6px 8px;font-size:8px}.cover-corner-emblem{right:8px;top:8px;width:42px;height:50px}.page-heading{padding-bottom:14px;gap:8px}.wall-tab{font-size:8px;padding:6px 8px}.page-heading h2{font-size:clamp(38px,11vw,52px);margin:12px 0 0}.source-question{font-size:10px;line-height:1.35;margin-top:8px}.heading-mark img{width:34px;height:43px}.heading-mark span{font-size:7px}.metrics-content{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:12px;padding:12px 0}.score-summary{grid-template-columns:1fr auto;align-items:center;gap:4px 12px;padding:12px 14px}.score-summary span{font-size:8px}.score-summary strong{grid-row:span 2;font-size:48px}.score-summary small{font-size:7px}.metric-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.metric-row{padding:9px 9px 8px}.metric-title{font-size:10px;line-height:1.2}.metric-title strong{font-size:20px}.metric-track{height:5px;margin:8px 0 4px}.metric-row small{font-size:7px;letter-spacing:.04em}.response-grid{grid-template-columns:1fr;align-content:center;gap:8px;padding:10px 0}.response-card{min-height:0;height:auto;max-height:25svh;padding:12px 14px;overflow:auto}.response-top{font-size:7px;padding-bottom:6px}.response-card p{margin:8px 22px 5px 0;font-size:13px;line-height:1.4}.response-emblem{width:25px;height:30px;right:8px;bottom:8px}.photo-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-content:center;padding:12px 0}.photo-card{padding:5px}.photo-card img{height:min(24svh,185px)}.photo-card span{font-size:7px;padding:6px 3px 3px}.no-data-card{padding:26px 20px;gap:10px}.no-data-card img{width:54px;height:64px}.no-data-card strong{font-size:28px}.no-data-card p{font-size:12px}.page-footer{font-size:7px;padding-top:8px}.page-closing h2{font-size:clamp(54px,16vw,78px)}.page-closing p{font-size:14px}.closing-emblems{gap:9px}.closing-emblems img{width:36px;height:45px}.closing-actions{font-size:8px;gap:8px}.closing-actions a,.closing-actions button{padding:8px 9px}}
@media(max-width:600px){.message-divider-content{gap:14px}.message-divider-content h2{font-size:clamp(40px,11vw,54px)}.message-divider-content p{font-size:12px}.divider-emblems img{width:42px;height:50px}.divider-counts{font-size:8px;gap:10px}}
@media(prefers-reduced-motion:reduce){.report-reader *{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
</style>
