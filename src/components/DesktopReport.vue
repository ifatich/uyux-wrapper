<script setup>
import { onMounted } from 'vue'

const props = defineProps({ report: { type: Object, default: null } })
const emit = defineEmits(['signed-out'])

const roleDetails = {
  designer: ['Designer', 'Military Police', 'military-police.png'],
  researcher: ['Researcher', 'Garrison', 'garrison.png'],
  illustrator: ['Illustrator', 'Training Corps', 'training-corps.png'],
  engineer: ['Engineer', 'Survey Corps', 'wings-of-freedom.webp'],
  member: ['Anggota', 'Survey Corps', 'wings-of-freedom.webp']
}

function text(selector, value, root = document) {
  const node = root.querySelector(selector)
  if (node) node.textContent = value == null ? '' : String(value)
  return node
}

function heading(selector, lines, root = document) {
  const node = root.querySelector(selector)
  if (!node) return
  node.replaceChildren()
  lines.forEach((line, index) => {
    if (index) node.append(document.createElement('br'))
    const content = typeof line === 'string' ? document.createTextNode(line) : line
    node.append(content)
  })
}

function updateKicker(selector, label, caption) {
  const node = document.querySelector(selector)
  if (!node) return
  const number = document.createElement('span')
  number.textContent = label
  const separator = document.createElement('i')
  node.replaceChildren(number, separator, document.createTextNode(` ${caption}`))
}

function formatted(value, digits = 1) {
  if (value === null || value === undefined || value === '') return '—'
  return Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : '—'
}

function renderChart(selector, scores) {
  const root = document.querySelector(selector)
  if (!root) return
  root.replaceChildren()
  scores.forEach(score => {
    const row = document.createElement('div')
    row.className = 'chart-row'
    const label = document.createElement('span')
    label.className = 'chart-label'
    label.textContent = score.label
    const bars = document.createElement('div')
    bars.className = 'chart-bars'
    const bar = document.createElement('div')
    bar.className = 'bar new'
    const fill = document.createElement('i')
    bar.style.setProperty('--w', `${Math.max(0, Math.min(100, (Number(score.average) || 0) / 5 * 100))}%`)
    bar.append(fill)
    bars.append(bar)
    const value = document.createElement('span')
    value.className = 'chart-values'
    value.textContent = `${formatted(score.average)} / 5.0`
    row.append(label, bars, value)
    root.append(row)
  })
}

function renderGallery(selector, items, fallbackLabel) {
  const root = document.querySelector(selector)
  if (!root) return
  root.replaceChildren()
  if (!items.length) {
    const empty = document.createElement('p')
    empty.className = 'gallery-empty'
    empty.textContent = fallbackLabel
    root.append(empty)
    return
  }
  items.forEach(item => {
    const link = document.createElement('a')
    link.className = 'gallery-item reveal in-view'
    link.href = item.url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.setAttribute('aria-label', `Buka ${item.label}`)
    const image = document.createElement('img')
    image.src = item.previewUrl
    image.alt = item.label
    image.loading = 'lazy'
    image.decoding = 'async'
    const caption = document.createElement('span')
    caption.textContent = item.label
    link.append(image, caption)
    root.append(link)
  })
}

function renderMessages(report) {
  const collections = [
    { id: 'team', root: '#team-feedback-messages', wall: 'WALL MARIA', title: 'PESAN UNTUK TIM', description: 'Masukan bersama yang dihimpun dari evaluasi pasukan.', sections: report.team?.sections || [] },
    { id: 'personal', root: '#personal-feedback-messages', wall: 'WALL SINA', title: 'PESAN PERSONAL UNTUKMU', description: `Apresiasi dan saran yang ditujukan khusus untuk ${report.profile?.displayName || 'anggota ini'}.`, sections: report.personal?.sections || [] }
  ]
  collections.forEach(collection => {
    const root = document.querySelector(collection.root)
    if (!root) return
    root.replaceChildren()
    const sections = collection.sections.filter(section => section.kind === 'responses' && section.items?.length)
    const sectionElement = root.closest('.feedback')
    if (sectionElement) sectionElement.hidden = sections.length === 0
    if (!sections.length) return
    const group = document.createElement('section')
    group.className = `transmission-collection transmission-collection--${collection.id} reveal in-view`
    const header = document.createElement('header')
    header.className = 'transmission-collection-heading'
    const kicker = document.createElement('span')
    kicker.className = 'micro'
    kicker.textContent = `${collection.wall} / TRANSMISSION ARCHIVE`
    const title = document.createElement('h3')
    title.textContent = collection.title
    const description = document.createElement('p')
    description.textContent = collection.description
    header.append(kicker, title, description)
    const stack = document.createElement('div')
    stack.className = 'transmission-stack'
    sections.forEach((section, sectionIndex) => {
      const transmission = document.createElement('section')
      transmission.className = 'transmission reveal in-view'
      const heading = document.createElement('div')
      heading.className = 'transmission-heading'
      const label = document.createElement('span')
      label.className = 'micro'
      label.textContent = `QUESTION / ${String(sectionIndex + 1).padStart(2, '0')}`
      const question = document.createElement('h3')
      question.textContent = section.title
      const count = document.createElement('span')
      count.className = 'message-count'
      count.textContent = `${section.items.length} PESAN`
      heading.append(label, question, count)
      const grid = document.createElement('div')
      grid.className = 'message-grid'
      section.items.forEach((item, itemIndex) => {
        const card = document.createElement('article')
        card.className = 'message-item reveal in-view'
        const byline = document.createElement('span')
        byline.className = 'message-item-top'
        byline.textContent = `✳ ANONYMOUS · ${String(itemIndex + 1).padStart(2, '0')} / ${String(section.items.length).padStart(2, '0')}`
        const message = document.createElement('p')
        message.textContent = item.text
        card.append(byline, message)
        grid.append(card)
      })
      transmission.append(heading, grid)
      stack.append(transmission)
    })
    group.append(header, stack)
    root.append(group)
  })
}

function renderMissionCards(scores, personal) {
  const root = document.querySelector('.mission-grid')
  if (!root) return
  root.replaceChildren()
  const ordered = [...scores].filter(score => score.average != null).sort((a, b) => b.average - a.average)
  const cards = [
    { title: 'STRONGEST\nASPECTS', rows: ordered.slice(0, 3), icon: '↗', description: 'Area dengan nilai tertinggi pada penilaian rekan setim.' },
    { title: 'NEXT\nEXPEDITION', rows: ordered.slice(-3).reverse(), icon: '✳', description: 'Area yang dapat menjadi fokus untuk perjalanan selanjutnya.' },
    { title: 'RESPONSE\nRECORD', rows: [{ label: 'Penilaian individu', average: personal.responseCount }, { label: 'Rerata personal', average: personal.average }, { label: 'Section jawaban', average: (personal.sections || []).filter(section => section.kind === 'responses').length }], icon: '✦', description: 'Ringkasan jumlah penilaian dan section yang tersedia di arsip.' }
  ]
  cards.forEach((entry, index) => {
    const card = document.createElement('article')
    card.className = 'mission reveal in-view'
    const top = document.createElement('div')
    top.className = 'mission-top'
    const mission = document.createElement('span')
    mission.textContent = `MISSION ${String(index + 1).padStart(2, '0')}`
    const icon = document.createElement('span')
    icon.textContent = entry.icon
    top.append(mission, icon)
    const title = document.createElement('h3')
    entry.title.split('\n').forEach((line, lineIndex) => {
      if (lineIndex) title.append(document.createElement('br'))
      title.append(document.createTextNode(line))
    })
    card.append(top, title)
    entry.rows.forEach(row => {
      const line = document.createElement('div')
      line.className = 'mission-row'
      const label = document.createElement('span')
      label.textContent = row.label
      const value = document.createElement('b')
      const isCount = row.label === 'Penilaian individu' || row.label === 'Section jawaban'
      value.textContent = isCount ? String(row.average ?? 0) : formatted(row.average, row.label === 'Rerata personal' ? 2 : 1)
      line.append(label, value)
      card.append(line)
    })
    const note = document.createElement('p')
    note.textContent = entry.description
    card.append(note)
    root.append(card)
  })
}

function populateReport(report) {
  const year = report.year || 2026
  const profile = report.profile || {}
  const team = report.team || { scores: [], sections: [] }
  const personal = report.personal || { scores: [], sections: [], photos: [], responseCount: 0 }
  const name = profile.displayName || personal.targetName || 'Anggota Survey Corps'
  const role = roleDetails[profile.role] || roleDetails.member
  const crest = `/assets/aot/${role[2]}`
  document.body.dataset.theme = 'aot'
  document.body.dataset.reportRole = profile.role || 'member'
  document.title = `UI/UX Wrapped ${year} — ${name}`
  const title = document.querySelector('#hero-title')
  if (title) title.innerHTML = '<strong>BEYOND</strong><em>THE WALLS</em>'
  const heroLabel = document.querySelector('.hero-label')
  if (heroLabel) {
    const logo = document.createElement('img')
    logo.src = '/assets/aot/anime-wordmark.svg'
    logo.alt = 'Attack on Titan'
    heroLabel.replaceChildren(logo)
  }
  text('.hero-meta span:first-child', 'SURVEY CORPS / EXPEDITION RECORD')
  text('.hero-meta span:last-child', `NO. 001 — ${year}`)
  text('.hero-rule span:first-child', `UI/UX WRAPPED ${year}`)
  text('.hero-rule span:last-child', 'EXPEDITION LOG / PERSONAL FILE')
  text('.hero-copy > p', `Setiap tim punya cerita. Ini adalah rekaman perjalanan, pencapaian, dan orang-orang yang berjalan bersamamu pada ${year}.`)
  const heroButton = document.querySelector('.hero-copy .button')
  if (heroButton) { heroButton.href = '#expedition-map'; heroButton.innerHTML = 'BUKA PETA <span>↘</span>' }
  text('.hero-bottom span:first-child', 'JURNAL EKSPEDISI')
  text('.hero-bottom span:last-child', `${name.toUpperCase()} / ${role[0].toUpperCase()}`)
  text('.art-caption span', 'THE SURVEY CORPS EDITION')
  text('.art-caption b', `${year} / ${name.toUpperCase()}`)
  const landscape = document.querySelector('.hero-landscape')
  if (landscape) landscape.src = '/assets/aot/wall-city-landscape.png'
  const portrait = document.querySelector('.hero-person')
  if (portrait) { portrait.src = '/assets/aot/dummy-scout.webp'; portrait.alt = `Potret ilustrasi Survey Corps untuk ${name}` }
  const emblem = document.querySelector('.scout-insignia img')
  if (emblem) emblem.src = crest
  text('.scout-insignia span', `${role[1].toUpperCase()}\n${year} EXPEDITION`)
  const marquee = document.querySelector('.marquee div')
  if (marquee) marquee.innerHTML = `BEYOND THE WALLS <span>✦</span> ${role[1].toUpperCase()} <span>✦</span> THE ${year} EXPEDITION <span>✦</span> BEYOND THE WALLS <span>✦</span> ${role[1].toUpperCase()} <span>✦</span>`

  const map = document.querySelector('#expedition-map')
  if (map) map.hidden = false
  ;['.expedition-sticker', '.expedition-panel-note', '.team-scout-panel', '.personal-crest', '.profile-archive-seal', '.scout-salute'].forEach(selector => {
    const ornament = document.querySelector(selector)
    if (ornament) ornament.hidden = false
  })
  const teamCrest = document.querySelector('.team-scout-crest img')
  if (teamCrest) teamCrest.src = crest
  text('.team-scout-panel > span', role[1])
  const salute = document.querySelector('.scout-salute')
  const saluteButton = salute?.querySelector('button')
  if (saluteButton && !saluteButton.dataset.bound) {
    saluteButton.dataset.bound = 'true'
    saluteButton.addEventListener('click', () => {
      const active = saluteButton.getAttribute('aria-pressed') === 'true'
      saluteButton.setAttribute('aria-pressed', String(!active))
      text('span', active ? 'Beri salam Survey Corps' : 'Shinzou wo sasageyo!', saluteButton)
      text('[role="status"]', active ? '' : `Sampai jumpa di ekspedisi berikutnya, ${name}!`, salute)
    })
  }
  const teamCount = team.respondentCount || 0
  const totalTeamResponses = team.submittedResponses || teamCount
  const numberCards = document.querySelectorAll('.numbers > div')
  const numberValues = [[totalTeamResponses, 'RESPONS TIM', 'FORMULIR TERKUMPUL'], [teamCount, 'PENILAI TIM', 'RESPONDEN UNIK'], [formatted(team.average, 2), 'RERATA TIM', 'DARI SKALA 5']]
  numberCards.forEach((card, index) => {
    const entry = numberValues[index]
    if (!entry) return
    text('span', entry[1], card); text('strong', entry[0], card); text('small', entry[2], card)
  })
  const commanderMessage = (team.sections || []).find(section => section.kind === 'responses' && section.items?.length)?.items?.[0]?.text
  text('.message-card blockquote', commanderMessage || `Catatan ekspedisi ${year} merangkum pencapaian, pembelajaran, dan langkah yang ditempuh bersama.`)
  text('.signature strong', 'TIM SURVEY CORPS')
  text('.signature small', 'RINGKASAN EKSPEDISI')
  const about = document.querySelectorAll('.about-card p')
  if (about[0]) about[0].textContent = `Rapor ${year} untuk ${name}, disusun dari data penilaian tim dan individu.`
  if (about[1]) about[1].textContent = `${teamCount} anggota tim mengirim penilaian tim. Tanggapan personal hanya memuat masukan yang ditujukan kepadamu.`
  if (about[2]) about[2].textContent = `${personal.responseCount || 0} penilaian individu tersedia di arsipmu.`
  text('.about-card small', `SURVEY CORPS · DATA ${year}`)

  updateKicker('.team .section-head .kicker', '01 / WALL MARIA', 'RAPOR TIM')
  text('.team .section-aside', `${team.scores?.length || 0} ASPEK PENILAIAN.\nRINGKASAN PASUKAN. ↘`)
  text('.team .panel-top .micro', `TEAM PERFORMANCE / ${year}`)
  const teamLegend = document.querySelector('.team .legend')
  if (teamLegend) teamLegend.textContent = String(year)
  renderChart('#team-chart', team.scores || [])
  text('.team .analysis-card .micro', 'FIELD NOTES / TEAM')
  const topTeam = [...(team.scores || [])].filter(score => score.average != null).sort((a, b) => b.average - a.average)[0]
  const lowTeam = [...(team.scores || [])].filter(score => score.average != null).sort((a, b) => a.average - b.average)[0]
  const teamPair = document.querySelector('.team .score-pair')
  if (teamPair) {
    const cells = teamPair.querySelectorAll('div')
    text('small', 'RERATA', cells[0]); text('strong', formatted(team.average, 2), cells[0])
    text('small', 'RESPONDEN', cells[1]); text('strong', teamCount, cells[1])
    text('span', '·', teamPair)
  }
  heading('.team .analysis-card h3', ['TEAM', topTeam ? 'STRENGTH' : 'REPORT'])
  const teamNotes = document.querySelectorAll('.team .analysis-card p')
  if (teamNotes[0]) teamNotes[0].textContent = topTeam ? `${topTeam.label} menjadi aspek terkuat dengan nilai ${formatted(topTeam.average)} dari 5.` : 'Data penilaian tim belum tersedia.'
  if (teamNotes[1]) teamNotes[1].textContent = lowTeam ? `${lowTeam.label} memperoleh nilai ${formatted(lowTeam.average)} dan dapat menjadi fokus pembelajaran berikutnya.` : `${teamCount} respons tim tercatat pada periode ini.`
  const teamStamp = document.querySelector('.team .analysis-stamp')
  if (teamStamp) teamStamp.innerHTML = `TEAM<br>ASSEMBLED <span>✳</span>`
  const teamPhotos = (team.sections || []).filter(section => section.kind === 'photos').flatMap(section => section.items || [])
  renderGallery('#team-gallery', teamPhotos, 'Belum ada foto tim pada spreadsheet.')
  const teamGalleryDescription = document.querySelector('.moments .gallery-heading p')
  if (teamGalleryDescription) teamGalleryDescription.textContent = `${teamPhotos.length} foto arsip perjalanan tim dari spreadsheet.`
  text('.moments .gallery-heading span', `TEAM ARCHIVE / ${String(teamPhotos.length).padStart(2, '0')} ITEMS`)

  text('.personal-intro .personal-dossier .micro', 'PERSONNEL FILE / DECLASSIFIED')
  const personalHeading = document.querySelector('.personal-row h2')
  if (personalHeading) {
    const nameLine = document.createElement('em')
    nameLine.textContent = `${name.toUpperCase()}.`
    heading('.personal-row h2', ['DEAR', nameLine])
  }
  text('.personal-row > div > p', 'AND NOW, THE SPOTLIGHT IS ON YOU.')
  text('.personal-role', `${name.toUpperCase()} ✦ ${role[0].toUpperCase()} · ${role[1].toUpperCase()}`)
  const introPortrait = document.querySelector('.personal-photo img')
  if (introPortrait) { introPortrait.src = '/assets/aot/dummy-scout.webp'; introPortrait.alt = `Potret ilustrasi Survey Corps untuk ${name}` }
  const personalCrest = document.querySelector('.personal-crest')
  if (personalCrest) { personalCrest.src = crest; personalCrest.hidden = false }
  const profileSeal = document.querySelector('.profile-archive-seal')
  if (profileSeal) { profileSeal.hidden = false; const sealImg = profileSeal.querySelector('img'); if (sealImg) sealImg.src = crest; text('span:first-child', role[1], profileSeal) }

  updateKicker('.performance .section-head .kicker', '02 / WALL ROSE', 'PERSONAL PERFORMANCE')
  text('.performance .section-aside', `NILAI RATA-RATA DARI\n${personal.responseCount || 0} PENILAI. ↘`)
  text('.performance .panel-top .micro', `PERSONAL PERFORMANCE / ${year}`)
  const personalLegend = document.querySelector('.performance .legend')
  if (personalLegend) personalLegend.textContent = String(year)
  renderChart('#personal-chart', personal.scores || [])
  text('.performance .analysis-card .micro', `FIELD NOTES / ${name.toUpperCase()}`)
  const personalPair = document.querySelector('.performance .score-pair')
  if (personalPair) {
    const cells = personalPair.querySelectorAll('div')
    text('small', 'RERATA', cells[0]); text('strong', formatted(personal.average, 2), cells[0])
    text('small', 'PENILAIAN', cells[1]); text('strong', personal.responseCount || 0, cells[1])
    text('span', '·', personalPair)
  }
  const best = [...(personal.scores || [])].filter(score => score.average != null).sort((a, b) => b.average - a.average)[0]
  const growth = [...(personal.scores || [])].filter(score => score.average != null).sort((a, b) => a.average - b.average)[0]
  heading('.performance .analysis-card h3', best ? [best.label.toUpperCase(), 'STANDS OUT.'] : ['YOUR', 'FIELD REPORT.'])
  const notes = document.querySelectorAll('.performance .analysis-card p')
  if (notes[0]) notes[0].textContent = best ? `${name} menonjol pada ${best.label.toLowerCase()} dengan nilai ${formatted(best.average)}.` : 'Belum ada penilaian individu yang tercatat untuk anggota ini.'
  if (notes[1]) notes[1].textContent = growth ? `${growth.label} dapat menjadi fokus pengembangan pada ekspedisi berikutnya.` : 'Section personal akan terisi saat respons untukmu tersedia.'

  updateKicker('.journey .section-head .kicker', '06 / WALL ROSE', 'MISSION LOG')
  const journeyHeading = document.querySelector('.journey .section-head h2')
  if (journeyHeading) {
    const emphasis = document.createElement('em')
    emphasis.textContent = 'YOUR IMPACT.'
    heading('.journey .section-head h2', ['YOUR YEAR.', emphasis])
  }
  text('.journey .section-aside', 'CATATAN DIAMBIL DARI\nPENILAIAN TAHUN INI. ↘')
  renderMissionCards(personal.scores || [], personal)
  updateKicker('#team-feedback .section-head .kicker', '04 / WALL MARIA', 'TEAM TRANSMISSIONS')
  text('#team-feedback .feedback-intro span', `TEAM TRANSMISSIONS / ${year}`)
  text('#team-feedback .feedback-intro p', 'Apresiasi dan masukan bersama dari pasukan, dikelompokkan sesuai pertanyaan pada spreadsheet.')
  updateKicker('#feedback .section-head .kicker', '07 / WALL SINA', 'PERSONAL TRANSMISSIONS')
  text('#feedback .feedback-intro span', `PERSONAL TRANSMISSIONS / ${year}`)
  text('#feedback .feedback-intro p', `Apresiasi dan saran yang ditujukan khusus untuk ${name}, dikelompokkan sesuai pertanyaan pada spreadsheet.`)
  renderMessages(report)
  const personalPhotos = personal.photos || (personal.sections || []).filter(section => section.kind === 'photos').flatMap(section => section.items || [])
  renderGallery('#personal-gallery', personalPhotos, 'Belum ada foto personal pada spreadsheet.')
  const personalGalleryDescription = document.querySelector('.you .gallery-heading p')
  if (personalGalleryDescription) personalGalleryDescription.textContent = `${personalPhotos.length} foto personal dari arsip perjalanan.`
  text('.you .gallery-heading span', `PERSONAL ARCHIVE / ${String(personalPhotos.length).padStart(2, '0')} ITEMS`)
  updateKicker('.you .section-head .kicker', '08 / WALL SINA', 'PERSONAL ARCHIVE')
  text('.closing-inner > p', `Terima kasih, ${name}, sudah berjalan bersama pasukan. Sampai di ekspedisi berikutnya!`)
  text('.closing-action > span', `SEE YOU ON WRAPPED ${year + 1}!`)
  const footer = document.querySelector('.closing footer span:last-child')
  if (footer) footer.textContent = `${name.toUpperCase()} — PERSONAL FILE`
  document.querySelectorAll('.reveal').forEach(node => node.classList.add('in-view'))
}

onMounted(() => { if (props.report) populateReport(props.report) })
</script>

<template>
<main id="top" tabindex="-1">
<section class="hero" aria-labelledby="hero-title"><div class="hero-texture"></div><div class="hero-ring ring-one"></div><div class="hero-ring ring-two"></div><div class="hero-inner"><div class="hero-meta"><span>CLASSIFIED / PERSONAL FILE</span><span>NO. 001 — 2026</span></div><div class="hero-copy"><div class="hero-label"><i></i> THE ANNUAL REPORT</div><h1 id="hero-title"><span>THE</span><strong>DOOMSDAY</strong><em>FILES<span>™</span></em></h1><div class="hero-rule"><span>UI/UX WRAPPED 2026</span><span>PERSONNEL FILE / 01</span></div><p>Setiap tim punya cerita. Ini adalah rekaman perjalanan, pencapaian, dan orang-orang di balik tahun 2026.</p><a href="#briefing" class="button">BUKA LAPORAN <span>↘</span></a><a class="cover-return" href="#cover" hidden>Lihat cover</a></div><div class="scout-insignia" aria-hidden="true"><img src="assets/aot/wings-of-freedom.webp" alt=""><span>SURVEY CORPS<br>2026 EXPEDITION</span></div><div class="hero-art" aria-hidden="true"><div class="art-glow"></div><img class="hero-landscape" src="assets/aot/wall-city-landscape.png" alt=""><img class="hero-person" src="assets/aot/dummy-scout.webp" alt=""><div class="art-caption"><span>THE DOOMSDAY EDITION</span><b>01 / 15</b></div></div><div class="expedition-sticker" hidden aria-hidden="true"><img src="assets/titan-sticker.webp" alt="" width="800" height="534"></div>
<div class="expedition-panel-note" hidden><b>2026</b><span>SURVEY CORPS<br>WRAPPED</span></div><div class="hero-side">A YEAR IN REVIEW <span>✦</span> A YEAR IN REVIEW</div></div><div class="hero-bottom"><span>SCROLL TO DECLASSIFY</span><span class="arrow-down">↓</span><span>ARKA PRADANA / ANGGOTA SURVEY CORPS</span></div></section>
<div class="marquee" aria-hidden="true"><div>THE YEAR WE BUILT TOGETHER <span>✦</span> EVERY STORY HAS ITS HEROES <span>✦</span> UI/UX WRAPPED 2026 <span>✦</span> THE YEAR WE BUILT TOGETHER <span>✦</span> EVERY STORY HAS ITS HEROES <span>✦</span> UI/UX WRAPPED 2026 <span>✦</span></div></div>
<nav class="expedition-map" id="expedition-map" aria-labelledby="map-title" hidden>
  <div class="route-atlas">
    <div class="atlas-map">
      <div class="atlas-caption"><span>PARADIS</span><span>PETA PERJALANAN</span></div>
      <div class="atlas-terrain" aria-hidden="true"></div>
      <div class="wall-ring wall-maria" aria-hidden="true"></div>
      <div class="wall-ring wall-rose" aria-hidden="true"></div>
      <div class="wall-ring wall-sina" aria-hidden="true"></div>
      <div class="atlas-route" aria-hidden="true"></div>
      <div class="atlas-gate" aria-hidden="true"><span>SHIGANSHINA</span></div>
      <a class="wall-pin pin-maria" href="#briefing"><b>01</b><span>Maria</span></a>
      <a class="wall-pin pin-rose" href="#performance"><b>02</b><span>Rose</span></a>
      <a class="wall-pin pin-sina" href="#feedback"><b>03</b><span>Sina</span></a>
      <span class="atlas-compass" aria-hidden="true">N<br>✷</span>
    </div>
    <div class="atlas-index">
      <p class="atlas-kicker">Daftar bab</p>
      <h2 id="map-title">Pilih <br>rute<span>.</span></h2>
      <ol>
        <li><a href="#briefing"><span>01</span><b>Wall Maria<small>Briefing &amp; rapor tim</small></b><i>↘</i></a></li>
        <li><a href="#performance"><span>02</span><b>Wall Rose<small>Rapor Arka &amp; catatan misi</small></b><i>↘</i></a></li>
        <li><a href="#feedback"><span>03</span><b>Wall Sina<small>Surat tim &amp; album personal</small></b><i>↘</i></a></li>
      </ol>
    </div>
  </div>
</nav>
<section class="briefing section" id="briefing"><div class="section-head reveal"><div><div class="kicker"><span>01 / THE BRIEFING</span><i></i> INCOMING TRANSMISSION</div><h2>BEFORE WE<br><em>BEGIN.</em></h2></div><p class="section-aside">SEBUAH CATATAN DARI<br>KOMANDAN PASUKAN ↘</p></div><div class="brief-grid"><article class="message-card reveal"><div class="card-label"><span>MESSAGE / 001</span><span>✳</span></div><div class="big-quote">“</div><blockquote>Terima kasih kepada setiap anggota Survey Corps atas keberanian dan kerja sama dalam setiap ekspedisi. Catatan ini merangkum pencapaian, pembelajaran, dan langkah yang akan kita tempuh bersama menuju perjalanan berikutnya.</blockquote><div class="signature"><span class="sig-icon">ES</span><span><strong>ERWIN SMITH</strong><small>KOMANDAN PASUKAN</small></span><span class="sig-line"></span></div></article><div class="brief-right"><article class="about-card reveal"><div class="card-label"><span>ABOUT THIS REPORT</span><span>01—15</span></div><p>Ini adalah contoh rapor fiktif Survey Corps untuk menggambarkan perjalanan pasukan selama <b>tahun 2026.</b></p><p>Semua nama, skor, ilustrasi, dan pesan di halaman ini adalah contoh untuk kebutuhan eksplorasi desain.</p><p>Sudah siap melihat hasilnya? 🚀</p><small>SALAM HANGAT,<br>TIM PENYUSUN RAPOR SURVEY CORPS</small></article><div class="numbers reveal"><div><span>TOTAL RESPONS</span><strong data-count="128">128</strong><small>SUARA TERKUMPUL</small></div><div><span>ANGGOTA DINILAI</span><strong data-count="20">20</strong><small>ANGGOTA PASUKAN</small></div><div><span>RERATA TIM</span><strong>4.4</strong><small>DARI SKALA 5.0</small></div></div></div></div></section>
<section class="team section" id="index"><div class="section-head reveal"><div><div class="kicker"><span>02 / THE ASSEMBLY</span><i></i> TEAM PERFORMANCE</div><h2>STRONGER<br><em>TOGETHER.</em></h2></div><p class="section-aside">ENAM ASPEK.<br>SATU PERJALANAN BERSAMA. ↘</p><div class="team-scout-panel" hidden>
  <div class="team-scout-crest"><img src="assets/aot/wings-of-freedom.webp" alt="Wings of Freedom" width="400" height="515"></div>
  <span>Survey Corps</span>
</div></div><div class="report-layout"><div class="report-panel reveal"><div class="panel-top"><div><span class="micro">TEAM PERFORMANCE / 2025—2026</span><h3>THE TEAM REPORT</h3></div><div class="legend"><span class="old-dot"></span> 2025 <span class="new-dot"></span> 2026</div></div><div class="chart" id="team-chart"></div><div class="panel-bottom"><span>SKOR BERDASARKAN SKALA 5.0</span><span>DATA FILE / 002</span></div></div><aside class="analysis-card reveal"><span class="micro">FIELD NOTES / TEAM</span><div class="score-pair"><div><small>2025</small><strong>4.3</strong></div><span>→</span><div><small>2026</small><strong>4.4</strong></div></div><h3>HOLDING<br>THE LINE.</h3><p>Inisiatif dan kerja sama menjadi kekuatan pasukan sepanjang tahun. Setiap regu berkontribusi dalam persiapan, koordinasi, dan penyelesaian misi.</p><p>Pasukan terus berkembang dari ekspedisi ke ekspedisi. Keputusan bersama dan komunikasi tetap menjadi fokus latihan berikutnya.</p><div class="analysis-stamp">TEAM<br>ASSEMBLED <span>✳</span></div></aside></div></section>
<section class="moments section" id="team-moments"><div class="section-head reveal"><div><div class="kicker"><span>03 / THE ARCHIVE</span><i></i> OUR MOMENTS TOGETHER</div><h2>THE MOMENTS<br><em>BETWEEN.</em></h2></div><p class="section-aside">BUKAN CUMA SOAL PEKERJAAN.<br>INI JUGA SOAL KITA. ↘</p></div><div class="gallery-heading reveal"><p>15 ilustrasi contoh perjalanan pasukan selama 2026.</p><span>TEAM ARCHIVE / 01—15</span></div><div class="photo-grid team-gallery" id="team-gallery"></div></section>
<section class="feedback section team-feedback" id="team-feedback"><div class="section-head reveal"><div><div class="kicker"><span>04 / WALL MARIA</span><i></i> TEAM TRANSMISSIONS</div><h2>THEY'VE<br><em>GOT YOUR BACK.</em></h2></div><p class="section-aside">APRESIASI DAN MASUKAN<br>DARI SELURUH PASUKAN. ↘</p></div><div class="feedback-intro reveal"><span>TEAM TRANSMISSIONS / 2026</span><p>Apresiasi dan masukan bersama dari pasukan, dikelompokkan sesuai pertanyaan pada spreadsheet.</p></div><div id="team-feedback-messages"></div></section>
<section class="personal-intro" id="profil-arka"><div class="personal-inner reveal"><div class="personal-dossier"><span class="micro">PERSONNEL FILE / DECLASSIFIED</span><img class="personal-crest" src="assets/aot/wings-of-freedom.webp" alt="Wings of Freedom" width="400" height="515" hidden></div><div class="personal-row"><div><p>AND NOW, THE SPOTLIGHT IS ON YOU.</p><h2>DEAR<br><em>ARKA.</em></h2><div class="personal-role">ARKA PRADANA <span>✦</span> ANGGOTA SURVEY CORPS</div></div><div class="personal-photo"><img src="assets/aot/dummy-scout.webp" alt="Potret ilustrasi anggota Survey Corps fiktif"></div></div><div class="profile-archive-seal" aria-hidden="true" hidden><span>Survey Corps</span><img src="assets/aot/wings-of-freedom.webp" alt=""><span>Arsip personel</span></div><span class="personal-number">07 / 15</span></div></section>
<section class="performance section" id="performance"><div class="section-head reveal"><div><div class="kicker"><span>05 / YOUR FIELD REPORT</span><i></i> PERSONAL PERFORMANCE</div><h2>YOUR YEAR.<br><em>YOUR IMPACT.</em></h2></div><p class="section-aside">SEBUAH POTRET PERJALANANMU<br>SEBAGAI ANGGOTA SURVEY CORPS. ↘</p></div><div class="report-layout"><div class="report-panel reveal"><div class="panel-top"><div><span class="micro">PERSONAL PERFORMANCE / 2025—2026</span><h3>YOUR PERFORMANCE</h3></div><div class="legend"><span class="old-dot"></span> 2025 <span class="new-dot"></span> 2026</div></div><div class="chart" id="personal-chart"></div><div class="panel-bottom"><span>SKOR BERDASARKAN SKALA 5.0</span><span>DATA FILE / 004</span></div></div><aside class="analysis-card personal-analysis reveal"><span class="micro">FIELD NOTES / ARKA</span><div class="score-pair"><div><small>2025</small><strong>4.3</strong></div><span>→</span><div><small>2026</small><strong>4.4</strong></div></div><h3>THE WORK<br>SPEAKS.</h3><p>Arka menunjukkan inisiatif yang kuat dalam mempersiapkan misi dan mendukung regunya di lapangan.</p><p>Komunikasi dan pengambilan keputusan terus diasah untuk menghadapi ekspedisi berikutnya.</p><div class="analysis-stamp">KEEP<br>EVOLVING <span>✳</span></div></aside></div></section>
<section class="journey section" id="journey"><div class="section-head reveal"><div><div class="kicker"><span>06 / THE MISSION LOG</span><i></i> YOUR JOURNEY WITH SURVEY CORPS</div><h2>THE WORK.<br><em>THE PEOPLE.</em></h2></div><p class="section-aside">APA YANG MENGISI<br>HARI-HARIMU TAHUN INI? ↘</p></div><div class="mission-grid"><article class="mission reveal"><div class="mission-top"><span>MISSION 01</span><span>↗</span></div><h3>PROJECTS OF<br>THE YEAR</h3><div class="mission-row"><span>Pemetaan Wall Maria</span><b>27%</b></div><div class="mission-row"><span>Persiapan ekspedisi</span><b>18%</b></div><div class="mission-row"><span>Latihan manuver</span><b>16%</b></div><p>Tahun ini Arka terlibat dalam pemetaan Wall Maria, persiapan ekspedisi, dan latihan manuver.</p></article><article class="mission reveal"><div class="mission-top"><span>MISSION 02</span><span>✳</span></div><h3>TOP<br>COLLABORATORS</h3><div class="mission-row"><span>SURVEY CORPS</span><b>48%</b></div><div class="mission-row"><span>Regu Logistik</span><b>22%</b></div><div class="mission-row"><span>Regu Pengintai</span><b>13%</b></div><p>Arka paling sering berkolaborasi dengan anggota Survey Corps, regu logistik, dan regu pengintai.</p></article><article class="mission reveal"><div class="mission-top"><span>MISSION 03</span><span>✦</span></div><h3>MOST REPEATED<br>ACTIVITIES</h3><div class="mission-row"><span>Pemetaan</span><b>38%</b></div><div class="mission-row"><span>Latihan</span><b>12%</b></div><div class="mission-row"><span>Evaluasi</span><b>14%</b></div><p>Arka aktif menyusun peta, berlatih bersama regu, dan mengevaluasi hasil ekspedisi.</p></article></div></section>
<section class="feedback section" id="feedback"><div class="section-head reveal"><div><div class="kicker"><span>07 / WALL SINA</span><i></i> PERSONAL TRANSMISSIONS</div><h2>A NOTE<br><em>JUST FOR YOU.</em></h2></div><p class="section-aside">APRESIASI DAN SARAN<br>YANG DITUJUKAN UNTUKMU. ↘</p></div><div class="feedback-intro reveal"><span>PERSONAL TRANSMISSIONS / 2026</span><p>Apresiasi dan saran yang ditujukan khusus untukmu, dikelompokkan sesuai pertanyaan pada spreadsheet.</p></div><div id="personal-feedback-messages"></div></section>
<section class="you section" id="personal-moments"><div class="section-head reveal"><div><div class="kicker"><span>08 / THE PERSONAL ARCHIVE</span><i></i> MOMENTS OF YOU</div><h2>THE MANY<br><em>SIDES OF YOU.</em></h2></div><p class="section-aside">MOMEN-MOMEN KECIL YANG<br>JADI BAGIAN CERITA BESAR. ↘</p></div><div class="gallery-heading reveal"><p>Sembilan ilustrasi contoh dari perjalanan Arka.</p><span>PERSONAL ARCHIVE / 01—09</span></div><div class="photo-grid personal-gallery" id="personal-gallery"></div></section>
<section class="closing"><div class="closing-inner reveal"><span class="micro">END OF FILE / BEGINNING OF MORE</span><div class="closing-star">✳</div><h2>SERU <br><em>BANGET,</em><br>KAN?</h2><p>Terima kasih sudah menjelajah bersama pasukan. Sampai bertemu di ekspedisi berikutnya! 🚀</p><div class="scout-salute" hidden>
  <button type="button" aria-pressed="false"><img src="assets/aot/wings-of-freedom.webp" alt=""> <span>Beri salam Survey Corps</span></button>
  <p role="status"></p>
</div><div class="closing-action"><span>SEE YOU ON WRAPPED 2026!</span><a href="#top">BACK TO TOP ↑</a></div></div><footer><span>UI/UX WRAPPED 2026 / SURVEY CORPS</span><span>ARKA PRADANA — PERSONAL FILE</span></footer></section>
</main>
<button v-if="report" class="live-signout" type="button" @click="emit('signed-out')">KELUAR DARI RAPOR ↗</button>
</template>

<style scoped>
.live-signout { position: fixed; z-index: 50; top: 14px; right: 16px; padding: 9px 13px; border: 1px solid #d6bc84; background: #20362a; color: #fff0cb; font: 700 10px 'IBM Plex Mono', monospace; letter-spacing: .08em; cursor: pointer; }
@media (max-width: 700px) { .live-signout { top: 8px; right: 10px; padding: 7px 9px; font-size: 8px; } }
</style>
