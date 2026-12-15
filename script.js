const team = [
  ['Kinerja', 4.2, 4.4], ['Komunikasi tim', 4.0, 4.1], ['Inisiatif', 4.3, 4.5],
  ['Kreativitas & inovasi', 4.1, 4.2], ['Tanggung jawab & komitmen', 4.3, 4.4], ['Pengambilan keputusan', 3.9, 4.0]
];
const personal = [
  ['Kinerja', 4.2, 4.4], ['Komunikasi tim', 4.0, 4.3], ['Inisiatif', 4.3, 4.5],
  ['Kreativitas & inovasi', 4.1, 4.2], ['Tanggung jawab & komitmen', 4.2, 4.3], ['Pengambilan keputusan', 4.1, 4.1]
];
function renderChart(id, data) {
  document.getElementById(id).innerHTML = data.map(([name, previous, current]) => `<div class="chart-row"><span class="chart-label">${name}</span><div class="chart-bars" aria-hidden="true"><div class="bar" style="--w:${previous / 5 * 100}%"><i></i></div><div class="bar new" style="--w:${current / 5 * 100}%"><i></i></div></div><span class="chart-values"><span>${previous.toFixed(1)}</span> / ${current.toFixed(1)}</span></div>`).join('');
}
renderChart('team-chart', team);
renderChart('personal-chart', personal);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('in-view'); reveal.unobserve(entry.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal, .atlas-route').forEach(el => reveal.observe(el));
const progress = document.querySelector('.progress span');
const heroArt = document.querySelector('.hero-art');
let ticking = false;
function updateScroll() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${distance > 0 ? scrollY / distance * 100 : 0}%`;
  if (!reduced.matches && scrollY < innerHeight) heroArt.style.setProperty('--parallax', `${scrollY * .17}px`);
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(updateScroll); ticking = true; } }, { passive: true });
updateScroll();
const teamMoments = [
  'Briefing sebelum ekspedisi', 'Sarapan di markas', 'Peta menuju Wall Maria',
  'Latihan bersama regu', 'Menyiapkan kuda', 'Rapat strategi',
  'Misi di luar tembok', 'Kembali ke markas', 'Istirahat di halaman',
  'Menyusun rencana', 'Momen bersama pasukan', 'Sore di Shiganshina',
  'Latihan formasi', 'Perayaan kecil', 'Bersiap untuk esok'
];
const personalMoments = [
  'Hari pertama bergabung', 'Bekal perjalanan', 'Catatan dari markas',
  'Latihan manuver', 'Menelusuri tembok', 'Teman seperjalanan',
  'Pulang dari misi', 'Jeda di sore hari', 'Siap berangkat lagi'
];

const feedbackGroups = [
  {number:'01', title:'APA YANG SUDAH HEBAT?', subtitle:'APRESIASI DARI PASUKAN', messages:[
    'Selalu siap membantu saat regu membutuhkan dukungan.',
    'Tenang saat situasi berubah dan cepat menemukan jalan keluar.',
    'Peta yang kamu susun membuat seluruh regu lebih mudah memahami rute.',
    'Terima kasih sudah menjaga komunikasi tetap jelas selama ekspedisi.',
    'Punya inisiatif untuk memastikan perlengkapan siap sebelum berangkat.',
    'Bisa diandalkan dan selalu memberi ruang untuk ide anggota lain.',
    'Energi positifmu membuat perjalanan panjang terasa lebih ringan.',
    'Kamu berani mencoba formasi baru dan mendengarkan masukan tim.',
    'Saat rencana berubah, kamu membantu semua orang tetap fokus.',
    'Kerja samamu dengan regu pengintai membuat misi berjalan lancar.',
    'Kamu teliti membaca situasi tanpa melupakan keselamatan teman-teman.',
    'Pembagian tugasmu jelas dan membuat setiap anggota tahu perannya.',
    'Selalu hadir membawa ide, secangkir teh, dan semangat baru.',
    'Terima kasih sudah berbagi pengetahuan tentang peralatan manuver.',
    'Koordinasi dengan tim membuat persiapan ekspedisi jauh lebih rapi.',
    'Satu pasukan beruntung punya rekan sepertimu!'
  ]},
  {number:'02', title:'MISI BERIKUTNYA', subtitle:'RUANG UNTUK BERTUMBUH', messages:[
    'Coba bagikan rencana lebih awal agar semua anggota bisa bersiap.',
    'Jangan ragu meminta bantuan ketika bekal tugas terasa terlalu berat.',
    'Luangkan waktu mengecek perlengkapan sebelum briefing dimulai.',
    'Perjelas prioritas saat beberapa misi datang bersamaan.',
    'Beri kabar pada regu ketika harus berpindah posisi.',
    'Coba lebih sering mengajak anggota baru berbagi pendapat.',
    'Sisihkan waktu untuk istirahat setelah ekspedisi panjang.',
    'Dokumentasikan keputusan penting agar mudah diteruskan ke regu lain.',
    'Latih ketegasan saat tim perlu memilih arah perjalanan.',
    'Sampaikan kendala sejak awal supaya kita bisa mencari solusi bersama.',
    'Terus eksplorasi cara baru untuk membaca peta dan menyusun strategi.',
    'Pastikan setiap anggota memahami tujuan sebelum berangkat.',
    'Jadwalkan evaluasi singkat setelah misi selesai.',
    'Beri dirimu ruang mencoba tanpa harus langsung sempurna.',
    'Jangan lupa makan sebelum latihan manuver!'
  ]},
  {number:'03', title:'UNTUK ARKA', subtitle:'PESAN DARI REKAN SEPERJALANAN', messages:[
    'Terima kasih sudah selalu menjaga semangat regu.',
    'Sampai jumpa di ekspedisi berikutnya, Arka!',
    'Satu misi lagi diselesaikan bersama. Hebat!',
    'Jangan lupa bawa teh hangat untuk perjalanan besok.',
    'Terus melangkah, satu peta dan satu ide pada satu waktu.',
    'Senang bisa menjadi bagian dari pasukan yang sama.',
    'Kamu membuat markas terasa lebih hangat.',
    'Terima kasih sudah mau berbagi cerita dan ilmu.',
    'Semoga petualangan tahun depan penuh kabar baik.',
    'Jaga kesehatan dan jangan memaksakan diri, ya.',
    'Kalau rute terasa berat, ingat kamu tidak berjalan sendiri.',
    'Sampai bertemu di luar tembok!',
    'Untuk setiap ide kecil yang berhasil diwujudkan, selamat!',
    'Tetap penasaran dan terus temukan jalan baru.',
    'Shinzou wo sasageyo!'
  ]}
];
const feedbackRoot = document.getElementById('feedback-messages');
feedbackGroups.forEach(group => {
  const section = document.createElement('section');
  section.className = 'transmission';
  const header = document.createElement('div'); header.className = 'transmission-heading';
  header.innerHTML = `<div><span class="micro">TRANSMISSION / ${group.number} — ${group.subtitle}</span><h3>${group.title}</h3></div><span class="message-count">${String(group.messages.length).padStart(2,'0')} PESAN</span>`;
  const grid = document.createElement('div'); grid.className = 'message-grid';
  group.messages.forEach((message, index) => {
    const card = document.createElement('article'); card.className = 'message-item reveal';
    const top = document.createElement('div'); top.className = 'message-item-top'; top.innerHTML = `<span>✳ &nbsp; ANONYMOUS</span><span>${String(index+1).padStart(2,'0')} / ${String(group.messages.length).padStart(2,'0')}</span>`;
    const paragraph = document.createElement('p'); paragraph.textContent = message;
    card.append(top, paragraph); grid.append(card); reveal.observe(card);
  });
  section.append(header,grid); feedbackRoot.append(section);
});
const galleries = {team: teamMoments, personal: personalMoments};
// Each frame uses a themed illustration, with a different focal point for the gallery.
const galleryArtwork = [
  'assets/aot/dummy-gathering.webp',
  'assets/aot-hero.png',
  'assets/aot/survey-corps-wall-maria-4k.webp',
  'assets/aot/season-one-visual.jpg'
];
function galleryImage(index) {
  return galleryArtwork[index % galleryArtwork.length];
}
for (const [kind, labels] of Object.entries(galleries)) {
  const root = document.getElementById(`${kind}-gallery`);
  labels.forEach((label,index) => {
    const button = document.createElement('button'); button.className='gallery-item reveal';
    button.setAttribute('aria-label',`Lihat foto ${label}`);
    const img = document.createElement('img'); img.src=galleryImage(index); img.style.objectPosition = `${[18, 45, 70, 52, 85][index % 5]}% center`; img.alt=label; img.loading='lazy';
    const caption = document.createElement('span'); caption.innerHTML=`<span>${label}</span><b>↗</b>`;
    button.append(img,caption); button.addEventListener('click',()=>openPhoto(kind,index)); root.append(button); reveal.observe(button);
  });
}
const photoViewer=document.getElementById('photo-viewer');
const photoImage=document.getElementById('photo-image');
let currentGallery='team', currentPhoto=0;
let photoScrollPosition = 0;
let photoTrigger = null;
function updatePhoto(){
 const labels=galleries[currentGallery]; const label=labels[currentPhoto];
 photoImage.src=galleryImage(currentPhoto); photoImage.alt=label;
 document.getElementById('photo-label').textContent=label.toUpperCase();
 document.getElementById('photo-count').textContent=`${String(currentPhoto+1).padStart(2,'0')} / ${String(labels.length).padStart(2,'0')}`;
 document.getElementById('prev-photo').disabled=currentPhoto===0;
 document.getElementById('next-photo').disabled=currentPhoto===labels.length-1;
}
function openPhoto(kind, index) {
  currentGallery = kind;
  currentPhoto = index;
  photoScrollPosition = window.scrollY;
  photoTrigger = document.activeElement;
  updatePhoto();
  photoViewer.showModal();
}
photoViewer.addEventListener('close', () => {
  window.scrollTo({ top: photoScrollPosition, behavior: 'instant' });
  if (photoTrigger instanceof HTMLElement) photoTrigger.focus({ preventScroll: true });
});
document.getElementById('close-photo').addEventListener('click',()=>photoViewer.close());
document.getElementById('prev-photo').addEventListener('click',()=>{if(currentPhoto>0){currentPhoto--;updatePhoto();}});
document.getElementById('next-photo').addEventListener('click',()=>{if(currentPhoto<galleries[currentGallery].length-1){currentPhoto++;updatePhoto();}});
photoViewer.addEventListener('click',event=>{if(event.target===photoViewer)photoViewer.close();});

const expeditionExtras = document.querySelectorAll('.expedition-map, .expedition-sticker, .expedition-panel-note, .personal-crest, .profile-archive-seal, .team-scout-panel, .cover-return, .scout-salute');
const expeditionCopy = [
  ['.briefing','01 / WALL MARIA','Briefing ekspedisi','Sebelum','berangkat.'],
  ['.team','WALL MARIA','Rapor tim','Kekuatan','pasukan.'],
  ['.moments','WALL MARIA','Album tim','Di balik','misi.'],
  ['.performance','02 / WALL ROSE','Rapor Arka','Catatan','lapangan.'],
  ['.journey','WALL ROSE','Perjalanan bersama UI/UX','Misi','tahun ini.'],
  ['.feedback','03 / WALL SINA','Pesan untuk Arka','Surat dari','rekan setim.'],
  ['.you','WALL SINA','Album personal','Arka,','di luar misi.'],
].map(([section, wall, subtitle, title, emphasis]) => {
  const head = document.querySelector(`${section} .section-head`);
  const kicker = head.querySelector('.kicker');
  const heading = head.querySelector('h2');
  return {kicker, heading, originalKicker:kicker.innerHTML, originalHeading:heading.innerHTML, wall, subtitle, title, emphasis};
});
const editionButton = document.querySelector('.hero-copy .button');

const editionButtons = document.querySelectorAll('[data-theme-choice]');
const editionHeading = document.getElementById('hero-title');
const editionArt = document.querySelector('.hero-art img');
const reportPortrait = document.querySelector('.personal-photo img');
const coverPortrait = document.querySelector('.cover-portrait');
const originalPortrait = { src: reportPortrait.getAttribute('src'), alt: reportPortrait.alt };
const editionCaption = document.querySelector('.art-caption span');
const editionMeta = document.querySelector('.hero-meta span:first-child');
const editionLabel = document.querySelector('.hero-label');
const editionRule = document.querySelector('.hero-rule span:last-child');
const editionSide = document.querySelector('.hero-side');
const editionMarquee = document.querySelector('.marquee div');
const editionDescriptions = {
 doomsday:{title:'UI/UX Wrapped 2025 — The Doomsday Files',heading:'<span>THE</span><strong>DOOMSDAY</strong><em>FILES<span>™</span></em>',image:'assets/avengers-hero.svg',caption:'THE DOOMSDAY EDITION',meta:'CLASSIFIED / PERSONAL FILE',label:'<i></i> THE ANNUAL REPORT',rule:'PERSONNEL FILE / 01',side:'A YEAR IN REVIEW <span>✦</span> A YEAR IN REVIEW',ticker:'THE YEAR WE BUILT TOGETHER <span>✦</span> EVERY STORY HAS ITS HEROES <span>✦</span> UI/UX WRAPPED 2025 <span>✦</span> THE YEAR WE BUILT TOGETHER <span>✦</span> EVERY STORY HAS ITS HEROES <span>✦</span> UI/UX WRAPPED 2025 <span>✦</span>'},
 aot:{title:'UI/UX Wrapped 2025 — Beyond the Walls',heading:'<strong>Beyond</strong><em>the Walls</em>',image:'assets/aot/wall-city-landscape.png',caption:'THE SURVEY CORPS EDITION',meta:'SURVEY CORPS / EXPEDITION RECORD',label:'<img src="assets/aot/anime-wordmark.svg" alt="Attack on Titan">',rule:'EXPEDITION LOG / 01',side:'SHINZOU WO SASAGEYO <span>✦</span> 2025 EXPEDITION',ticker:'BEYOND THE WALLS <span>✦</span> DEDICATE YOUR HEART <span>✦</span> THE 2025 EXPEDITION <span>✦</span> BEYOND THE WALLS <span>✦</span> DEDICATE YOUR HEART <span>✦</span> THE 2025 EXPEDITION <span>✦</span>'}
};
const reportCover = document.getElementById('cover');

// The profile role selects one regiment on the cover.
const coverRoles = {
  designer: { label: 'Designer', regiment: 'military-police', crest: 'military-police.png', name: 'Military Police' },
  researcher: { label: 'Researcher', regiment: 'garrison', crest: 'garrison.png', name: 'Garrison' },
  illustrator: { label: 'Illustrator', regiment: 'training', crest: 'training-corps.png', name: 'Training Corps' },
  engineer: { label: 'Engineer', regiment: 'survey', crest: 'wings-of-freedom.webp', name: 'Survey Corps' }
};
const rawCoverRole = (reportCover.dataset.role || 'engineer').trim().toLowerCase();
const coverRoleName = ({ reseacher: 'researcher', ilustrator: 'illustrator' })[rawCoverRole] || rawCoverRole;
const coverRole = coverRoles[coverRoleName] || coverRoles.engineer;
const coverRegiments = reportCover.querySelector('.cover-regiments');
const selectedRegiment = coverRegiments.querySelector(`[data-regiment="${coverRole.regiment}"]`);
selectedRegiment.setAttribute('data-selected', '');
const coverRoleLabel = document.createElement('span');
coverRoleLabel.className = 'cover-role-label';
coverRoleLabel.textContent = coverRole.label;
selectedRegiment.append(coverRoleLabel);
reportCover.querySelector('.cover-crest-role').src = `assets/aot/${coverRole.crest}`;
coverRegiments.setAttribute('aria-label', `${coverRole.label} · ${coverRole.name}`);

function syncCover(moveFocus = false) {
  const coverRoute = location.hash === '' || location.hash === '#cover';
  const showCover = document.body.dataset.theme === 'aot' && coverRoute;
  const wasCover = !reportCover.hidden;
  reportCover.hidden = !showCover;
  document.body.classList.toggle('show-scout-cover', showCover);

  if (moveFocus && wasCover !== showCover) {
    const destination = showCover ? reportCover : (matchMedia('(min-width: 701px) and (orientation: landscape)').matches ? document.getElementById('top') : document.getElementById('mobile-report'));
    window.scrollTo({ top: 0, behavior: 'instant' });
    destination.focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', () => syncCover(true));

function setEdition(name){
 const theme=editionDescriptions[name] ? name : 'aot'; const copy=editionDescriptions[theme];
 const isExpedition = theme === 'aot';
 expeditionExtras.forEach(element => { element.hidden = !isExpedition; });
 reportPortrait.src = isExpedition ? coverPortrait.getAttribute('src') : originalPortrait.src;
 document.querySelector('.hero-person').src = coverPortrait.getAttribute('src');
 reportPortrait.alt = isExpedition ? 'Potret ilustrasi Survey Corps dari cover rapor' : originalPortrait.alt;
 expeditionCopy.forEach(({kicker, heading, originalKicker, originalHeading, wall, subtitle, title, emphasis}) => {
   kicker.innerHTML = isExpedition ? `<span>${wall}</span><i></i>${subtitle}` : originalKicker;
   heading.innerHTML = isExpedition ? `${title}<br><em>${emphasis}</em>` : originalHeading;
 });
 editionButton.href = isExpedition ? '#expedition-map' : '#briefing';
 editionButton.innerHTML = isExpedition ? 'BUKA PETA <span>↘</span>' : 'BUKA LAPORAN <span>↘</span>';
 document.querySelector('.hero-bottom span').textContent = isExpedition ? 'JURNAL EKSPEDISI' : 'SCROLL TO DECLASSIFY';
 document.body.dataset.theme=theme; document.title=copy.title; editionHeading.innerHTML=copy.heading; editionArt.src=copy.image;
 editionCaption.textContent=copy.caption; editionMeta.textContent=copy.meta; editionLabel.innerHTML=copy.label; editionRule.textContent=copy.rule; editionSide.innerHTML=copy.side; editionMarquee.innerHTML=copy.ticker;
 editionButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.themeChoice===theme)));
 syncCover();

}
editionButtons.forEach(button=>button.addEventListener('click',()=>setEdition(button.dataset.themeChoice)));
// Every new visit or reload starts at the cover. In-page navigation remains available.
history.replaceState(history.state, '', location.pathname + location.search + '#cover');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
setEdition('aot');

const salute = document.querySelector('.scout-salute');
const saluteButton = salute.querySelector('button');
saluteButton.addEventListener('click', () => {
  const saluted = saluteButton.getAttribute('aria-pressed') === 'true';
  saluteButton.setAttribute('aria-pressed', String(!saluted));
  saluteButton.querySelector('span').textContent = saluted ? 'Beri salam Survey Corps' : 'Shinzou wo sasageyo!';
  salute.querySelector('[role="status"]').textContent = saluted ? '' : 'Sampai jumpa di ekspedisi berikutnya, Arka!';
});

// A separate 9:16 reader keeps the website's long sections intact while offering
// one stable screenshot frame for each part of the report.
const storyViewer = document.getElementById('story-viewer');
const storyViewport = storyViewer.querySelector('.story-viewport');
const storyCounter = document.getElementById('story-count');
const storyPrevious = document.getElementById('story-prev');
const storyNext = document.getElementById('story-next');
let storyIndex = 0;
let storyReturnPosition = 0;
let storyTrigger = null;
let storyPages = [];

function addStory(title, section) {
  const frame = document.createElement('article');
  frame.className = 'story-frame';
  const inner = document.createElement('div');
  inner.className = 'story-frame-inner';
  const top = document.createElement('div');
  top.className = 'story-frame-top';
  const label = document.createElement('span');
  label.textContent = section;
  const crest = document.createElement('img');
  crest.src = section.includes('Briefing') ? 'assets/aot/training-corps.png'
    : section.includes('Wall Rose') ? 'assets/aot/garrison.png'
    : section.includes('Wall Sina') ? 'assets/aot/military-police.png'
    : 'assets/aot/wings-of-freedom.webp';
  crest.alt = '';
  top.append(label, crest);
  const heading = document.createElement('h2');
  heading.className = 'story-heading';
  heading.textContent = title;
  const footer = document.createElement('div');
  footer.className = 'story-footer';
  footer.innerHTML = '<span>Survey Corps · 2025</span><span></span>';
  inner.append(top, heading, footer);
  frame.append(inner);
  storyViewport.append(frame);
  storyPages.push(frame);
  return { frame, inner, footer };
}

function addStoryBody(page, text) {
  const paragraph = document.createElement('p');
  paragraph.className = 'story-body';
  paragraph.textContent = text;
  page.inner.insertBefore(paragraph, page.footer);
}

function addStoryImage(page, src, alt) {
  const img = document.createElement('img');
  img.className = 'story-image';
  img.src = src;
  img.alt = alt;
  page.inner.insertBefore(img, page.footer);
}

function buildStory() {
  if (storyPages.length) return;

  const intro = addStory('Rapor Tahunan', 'Attack on Titan · Beyond the Walls');
  intro.frame.classList.add('story-cover');
  const portrait = document.createElement('img');
  portrait.className = 'story-portrait';
  portrait.src = 'assets/aot/dummy-scout.webp';
  portrait.alt = 'Ilustrasi anggota Survey Corps fiktif';
  const name = document.createElement('div');
  name.className = 'story-cover-name';
  name.textContent = 'Arka Pradana';
  intro.inner.insertBefore(portrait, intro.footer);
  intro.inner.insertBefore(name, intro.footer);

  const hero = addStory('Beyond the Walls', 'Survey Corps · Expedition Record');
  addStoryBody(hero, document.querySelector('.hero-copy > p').textContent);
  addStoryImage(hero, 'assets/aot/wall-city-landscape.png', 'Ilustrasi lanskap kota dan tembok');
  const heroPortrait = document.createElement('img');
  heroPortrait.className = 'story-hero-portrait';
  heroPortrait.src = coverPortrait.getAttribute('src');
  heroPortrait.alt = 'Potret ilustrasi anggota Survey Corps pada cover';
  hero.inner.insertBefore(heroPortrait, hero.footer);
  hero.frame.classList.add('story-hero');

  const map = addStory('Pilih rute.', 'Peta perjalanan · Paradis');
  map.frame.classList.add('story-map');
  const routes = document.createElement('div');
  routes.className = 'story-routes';
  document.querySelectorAll('.atlas-index li a').forEach(link => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'story-route';
    button.dataset.route = link.getAttribute('href').slice(1);
    const number = document.createElement('strong');
    number.textContent = link.querySelector('span').textContent;
    const content = document.createElement('span');
    const name = document.createElement('b');
    name.textContent = link.querySelector('b').childNodes[0].textContent.trim();
    const detail = document.createElement('small');
    detail.textContent = link.querySelector('small').textContent;
    content.append(name, detail);
    button.append(number, content);
    routes.append(button);
  });
  map.inner.insertBefore(routes, map.footer);

  const briefing = addStory('Sebelum berangkat', 'Wall Maria · Briefing');
  briefing.frame.dataset.routeTarget = 'briefing';
  addStoryBody(briefing, document.querySelector('.message-card blockquote').textContent);
  addStoryBody(briefing, '— Erwin Smith, Komandan Pasukan');
  const about = addStory('Tentang rapor ini', 'Wall Maria · Briefing');
  document.querySelectorAll('.about-card p').forEach(paragraph => addStoryBody(about, paragraph.textContent));
  addStoryBody(about, document.querySelector('.about-card small').textContent.replace(/\s+/g, ' ').trim());
  const metrics = addStory('Data ekspedisi', 'Wall Maria · Briefing');
  const overview = document.createElement('div');
  overview.className = 'story-info';
  document.querySelectorAll('.numbers > div').forEach(item => {
    const box = document.createElement('div');
    box.className = 'story-info-item';
    const heading = document.createElement('b');
    heading.textContent = item.querySelector('span').textContent;
    const value = document.createElement('span');
    value.textContent = `${item.querySelector('strong').textContent} · ${item.querySelector('small').textContent}`;
    box.append(heading, value);
    overview.append(box);
  });
  metrics.inner.insertBefore(overview, metrics.footer);

  function addStats(title, label, data, summary, previousSummary, notesSelector) {
    const page = addStory(title, label);
    if (notesSelector === '#performance') page.frame.dataset.routeTarget = 'performance';
    const score = document.createElement('div');
    score.className = 'story-score';
    const value = document.createElement('strong');
    value.textContent = summary;
    const scale = document.createElement('span');
    scale.textContent = ` / 5.0 · 2024: ${previousSummary}`;
    score.append(value, scale);
    page.inner.insertBefore(score, page.footer);
    const list = document.createElement('div');
    list.className = 'story-stats';
    data.forEach(([name, previous, current]) => {
      const row = document.createElement('div');
      row.className = 'story-stat';
      const statName = document.createElement('span');
      statName.textContent = name;
      const statValue = document.createElement('strong');
      statValue.textContent = `${previous.toFixed(1)} → ${current.toFixed(1)}`;
      row.append(statName, statValue);
      list.append(row);
    });
    page.inner.insertBefore(list, page.footer);
    addStoryBody(page, 'Perbandingan skor 2024 → 2025');
    const noteHeading = document.querySelector(`${notesSelector} .analysis-card h3`).innerHTML.replace(/<br\s*\/?\s*>/gi, ' ');
    const notes = addStory(noteHeading, label);
    document.querySelectorAll(`${notesSelector} .analysis-card p`).forEach(paragraph => addStoryBody(notes, paragraph.textContent));
    addStoryImage(notes, 'assets/aot/dummy-gathering.webp', 'Ilustrasi pasukan Survey Corps');
  }
  addStats('Kekuatan pasukan', 'Wall Maria · Rapor tim', team, '4.3', '4.1', '#index');
  addGallery(teamMoments, 'Di balik misi', 'Wall Maria · Album tim', 'team');
  const member = addStory('Dear Arka', 'Wall Rose · Profil');
  addStoryBody(member, 'Arka Pradana · Anggota Survey Corps');
  addStoryImage(member, 'assets/aot/dummy-scout.webp', 'Potret ilustrasi Arka');
  member.frame.classList.add('story-member');
  addStats('Catatan lapangan', 'Wall Rose · Rapor personal', personal, '4.3', '4.2', '#performance');

  document.querySelectorAll('.mission-grid .mission').forEach((mission, index) => {
    const missionTitle = mission.querySelector('h3').innerHTML.replace(/<br\s*\/?\s*>/gi, ' ');
    const page = addStory(missionTitle, `Wall Rose · Misi ${String(index + 1).padStart(2, '0')}`);
    const list = document.createElement('div');
    list.className = 'story-info';
    mission.querySelectorAll('.mission-row').forEach(item => {
      const card = document.createElement('div');
      card.className = 'story-info-item';
      const text = document.createElement('b');
      text.textContent = `${item.querySelector('span').textContent} · ${item.querySelector('b').textContent}`;
      card.append(text);
      list.append(card);
    });
    page.inner.insertBefore(list, page.footer);
    addStoryBody(page, mission.querySelector('p').textContent);
    addStoryImage(page, 'assets/aot/dummy-gathering.webp', 'Ilustrasi pasukan berkumpul');
  });

  function addGallery(labels, title, section, kind) {
    for (let start = 0; start < labels.length; start += 3) {
      const page = addStory(title, section);
      const grid = document.createElement('div');
      grid.className = 'story-gallery';
      labels.slice(start, start + 3).forEach((label, offset) => {
        const index = start + offset;
        const figure = document.createElement('figure');
        figure.dataset.gallery = kind;
        figure.dataset.photo = index;
        const image = document.createElement('img');
        image.src = galleryImage(index);
        image.alt = label;
        image.style.objectPosition = `${[18,45,70,52,85][index % 5]}% center`;
        const caption = document.createElement('figcaption');
        caption.textContent = label;
        figure.append(image, caption);
        grid.append(figure);
      });
      page.inner.insertBefore(grid, page.footer);
    }
  }

  const feedbackIntro = addStory('Surat dari rekan setim.', 'Wall Sina · Pesan untuk Arka');
  feedbackIntro.frame.dataset.routeTarget = 'feedback';
  addStoryBody(feedbackIntro, document.querySelector('.feedback-intro p').textContent);
  const feedbackSummary = document.createElement('div');
  feedbackSummary.className = 'story-info';
  feedbackGroups.forEach(group => {
    const item = document.createElement('div');
    item.className = 'story-info-item';
    const title = document.createElement('b');
    title.textContent = group.title;
    const count = document.createElement('span');
    count.textContent = `${group.messages.length} PESAN`;
    item.append(title, count);
    feedbackSummary.append(item);
  });
  feedbackIntro.inner.insertBefore(feedbackSummary, feedbackIntro.footer);

  feedbackGroups.forEach(group => {
    for (let start = 0; start < group.messages.length; start += 3) {
      const page = addStory(group.title, `Wall Sina · ${group.subtitle}`);
      const list = document.createElement('div');
      list.className = 'story-message-list';
      group.messages.slice(start, start + 3).forEach((message, offset) => {
        const note = document.createElement('div');
        note.className = 'story-message';
        note.dataset.regiment = ['survey', 'garrison', 'police', 'training'][(start + offset) % 4];
        const byline = document.createElement('small');
        byline.textContent = `✳ ANONYMOUS · ${String(start + offset + 1).padStart(2, '0')} / ${String(group.messages.length).padStart(2, '0')}`;
        const copy = document.createElement('span');
        copy.textContent = message;
        note.append(byline, copy);
        list.append(note);
      });
      page.inner.insertBefore(list, page.footer);
    }
  });

  addGallery(personalMoments, 'Di luar misi', 'Wall Sina · Album Arka', 'personal');

  const ending = addStory('Seru banget, kan?', 'Ekspedisi selanjutnya');
  ending.frame.classList.add('story-ending');
  addStoryBody(ending, document.querySelector('.closing-inner > p').textContent);
  addStoryImage(ending, 'assets/aot/dummy-gathering.webp', 'Ilustrasi Survey Corps');
  const saluteControl = document.createElement('button');
  saluteControl.type = 'button';
  saluteControl.className = 'story-salute';
  saluteControl.setAttribute('aria-pressed', 'false');
  saluteControl.textContent = 'Beri salam Survey Corps';
  ending.inner.insertBefore(saluteControl, ending.footer);
  const farewell = document.createElement('p');
  farewell.className = 'story-farewell';
  farewell.textContent = 'SEE YOU ON WRAPPED 2026!';
  ending.inner.insertBefore(farewell, ending.footer);
  storyPages.forEach((page, index) => {
    page.setAttribute('aria-label', `Frame ${index + 1} dari ${storyPages.length}`);
    page.querySelector('.story-footer span:last-child').textContent = `${String(index + 1).padStart(2,'0')} / ${storyPages.length}`;
  });
}

function setStoryIndex(index, scroll = true) {
  storyIndex = Math.max(0, Math.min(index, storyPages.length - 1));
  storyCounter.textContent = `${storyIndex + 1} / ${storyPages.length}`;
  storyPrevious.disabled = storyIndex === 0;
  storyNext.disabled = storyIndex === storyPages.length - 1;
  if (scroll) {
    storyViewport.scrollTo({
      top: storyPages[storyIndex].offsetTop - storyPages[0].offsetTop,
      behavior: reduced.matches ? 'instant' : 'smooth'
    });
  }
}
document.querySelectorAll('.story-launch').forEach(button => {
  button.addEventListener('click', () => {
    storyReturnPosition = window.scrollY;
    storyTrigger = button;
    buildStory();
    storyViewer.showModal();
    setStoryIndex(0, false);
    storyViewport.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('story-close').focus({ preventScroll: true });
  });
});
storyPrevious.addEventListener('click', () => setStoryIndex(storyIndex - 1));
storyNext.addEventListener('click', () => setStoryIndex(storyIndex + 1));
storyViewport.addEventListener('scroll', () => {
  const index = Math.round(storyViewport.scrollTop / storyViewport.clientHeight);
  if (index !== storyIndex) setStoryIndex(index, false);
}, { passive: true });
storyViewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    event.preventDefault();
    setStoryIndex(storyIndex + 1);
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    event.preventDefault();
    setStoryIndex(storyIndex - 1);
  }
});
document.getElementById('story-close').addEventListener('click', () => storyViewer.close());
storyViewer.addEventListener('close', () => {
  window.scrollTo({ top: storyReturnPosition, behavior: 'instant' });
  if (storyTrigger) storyTrigger.focus({ preventScroll: true });
});

// Reuse the same complete, paginated report for full-screen phone reading.
buildStory();
const mobileReport = document.getElementById('mobile-report');
storyPages.forEach((page, index) => {
  const screen = document.createElement('section');
  screen.className = 'mobile-report-screen';
  const copy = page.cloneNode(true);
  const sectionName = copy.querySelector('.story-frame-top span').textContent;
  screen.dataset.kind = copy.classList.contains('story-cover') ? 'cover' : copy.classList.contains('story-hero') ? 'hero' : copy.classList.contains('story-map') ? 'map' : copy.classList.contains('story-ending') ? 'ending' : copy.querySelector('.story-gallery') ? 'gallery' : copy.querySelector('.story-stats') ? 'stats' : copy.querySelector('.story-message-list') ? 'messages' : sectionName.includes('Misi') ? 'mission' : copy.querySelector('.story-info') ? 'briefing' : copy.classList.contains('story-member') ? 'profile' : 'notes';
  screen.dataset.chapter = sectionName.includes('Maria') ? 'maria' : sectionName.includes('Rose') ? 'rose' : sectionName.includes('Sina') ? 'sina' : 'expedition';
  if (screen.dataset.kind === 'hero') {
    const landscape = copy.querySelector('.story-image');
    const portrait = copy.querySelector('.story-hero-portrait');
    const art = document.createElement('div');
    art.className = 'mobile-hero-art';
    landscape.before(art);
    art.append(landscape, portrait);
  }
  const regiments = { survey: 'wings-of-freedom.webp', garrison: 'garrison.png', police: 'military-police.png', training: 'training-corps.png' };
  const regiment = copy.querySelector('.story-message')?.dataset.regiment ||
    (screen.dataset.kind === 'map' || screen.dataset.kind === 'briefing' ? 'training' :
     screen.dataset.kind === 'profile' || screen.dataset.chapter === 'sina' ? 'police' :
     screen.dataset.chapter === 'rose' ? 'garrison' : 'survey');
  screen.dataset.regiment = regiment;
  copy.querySelector('.story-frame-top img').src = `assets/aot/${regiments[regiment]}`;
  screen.dataset.variant = String(index % 2);
  const seal = document.createElement('div');
  seal.className = 'mobile-expedition-seal';
  seal.setAttribute('aria-hidden', 'true');
  const sealImage = document.createElement('img');
  sealImage.src = `assets/aot/${regiments[regiment]}`;
  sealImage.alt = '';
  const sealLabel = document.createElement('span');
  sealLabel.textContent = screen.dataset.chapter === 'rose' ? 'WALL ROSE' : screen.dataset.chapter === 'sina' ? 'WALL SINA' : screen.dataset.chapter === 'maria' ? 'WALL MARIA' : 'EXPEDITION';
  seal.append(sealImage, sealLabel);
  copy.querySelector('.story-frame-inner').append(seal);
  const artwork = document.createElement('div');
  artwork.className = 'report-screen-art';
  artwork.setAttribute('aria-hidden', 'true');
  const artLabel = document.createElement('span');
  artLabel.textContent = sectionName;
  const artTitle = document.createElement('strong');
  artTitle.textContent = copy.querySelector('.story-heading').textContent;
  const artCounter = document.createElement('small');
  artCounter.textContent = `EXPEDITION RECORD / ${String(index + 1).padStart(2, '0')} — ${storyPages.length}`;
  artwork.append(artLabel, artTitle, artCounter);
  copy.querySelectorAll('figure[data-gallery]').forEach(figure => {
    figure.setAttribute('role', 'button');
    figure.setAttribute('tabindex', '0');
    figure.setAttribute('aria-label', `Lihat foto ${figure.querySelector('figcaption').textContent}`);
  });
  screen.append(artwork, copy);
  mobileReport.append(screen);
});
const mobileMotion = new IntersectionObserver(entries => {
  entries.forEach(entry => entry.target.classList.toggle('mobile-in-view', entry.isIntersecting));
}, { threshold: 0.55 });
mobileReport.querySelectorAll('.mobile-report-screen').forEach(screen => mobileMotion.observe(screen));
function openMobileGallery(event) {
  const figure = event.target.closest('figure[data-gallery]');
  if (!figure) return;
  if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
  if (event.type === 'keydown') event.preventDefault();
  figure.focus({ preventScroll: true });
  openPhoto(figure.dataset.gallery, Number(figure.dataset.photo));
}
mobileReport.addEventListener('click', openMobileGallery);
mobileReport.addEventListener('keydown', openMobileGallery);
document.addEventListener('click', event => {
  const salute = event.target.closest('.story-salute');
  if (salute) {
    const active = salute.getAttribute('aria-pressed') === 'true';
    salute.setAttribute('aria-pressed', String(!active));
    salute.textContent = active ? 'Beri salam Survey Corps' : 'Shinzou wo sasageyo!';
    return;
  }
  const button = event.target.closest('.story-route');
  if (!button) return;
  const route = button.dataset.route;
  if (button.closest('#story-viewer')) {
    const index = storyPages.findIndex(page => page.dataset.routeTarget === route);
    if (index >= 0) setStoryIndex(index);
  } else if (button.closest('#mobile-report')) {
    const target = mobileReport.querySelector(`[data-route-target="${route}"]`);
    if (target) target.closest('.mobile-report-screen').scrollIntoView({ behavior: 'instant', block: 'start' });
  }
});
