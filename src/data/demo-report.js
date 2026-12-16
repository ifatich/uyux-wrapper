const scores = values => values.map(([id, label, average, responses]) => ({
  id,
  label,
  average,
  responses,
  scale: 5
}))

const responses = (id, title, question, messages) => ({
  id,
  title,
  question,
  kind: 'responses',
  items: messages.map((text, index) => ({ number: index + 1, text }))
})

const photos = (prefix, labels) => labels.map((label, index) => {
  const artwork = `/assets/aot/memories/team-0${index % 3 + 1}.webp`
  return {
    id: `${prefix}-${index + 1}`,
    label,
    url: artwork,
    previewUrl: artwork
  }
})

const teamPhotos = photos('team', [
  'Briefing sebelum ekspedisi',
  'Menyusun peta perjalanan',
  'Latihan formasi bersama',
  'Kembali ke markas'
])

const personalPhotos = photos('personal', [
  'Catatan dari markas',
  'Hari ekspedisi pertama',
  'Jeda setelah latihan'
])

export const demoReport = {
  year: 2026,
  profile: {
    displayName: 'Arka Pradana',
    role: 'engineer'
  },
  team: {
    submittedResponses: 23,
    respondentCount: 23,
    average: 4.38,
    scores: scores([
      ['collaboration', 'Kolaborasi & dukungan', 4.5, 23],
      ['communication', 'Komunikasi tim', 4.3, 23],
      ['quality', 'Kualitas hasil kerja', 4.4, 22],
      ['priorities', 'Tenggat & prioritas', 4.2, 22],
      ['problem-solving', 'Menghadapi tantangan', 4.4, 23],
      ['creativity', 'Ide & kreativitas', 4.5, 21]
    ]),
    sections: [
      responses('team-achievement', 'Pencapaian terbesar tim', 'Apa pencapaian terbesar kita?', [
        'Berhasil menyelesaikan alur utama sebelum batas waktu.',
        'Kolaborasi lintas regu terasa lebih lancar tahun ini.',
        'Banyak ide kecil berhasil diwujudkan menjadi perbaikan nyata.',
        'Tim menjaga kualitas saat jadwal berubah.',
        'Pembelajaran dari setiap misi dibagikan bersama.'
      ]),
      responses('team-growth', 'Yang bisa ditingkatkan', 'Apa yang bisa kita tingkatkan?', [
        'Bagikan perubahan prioritas lebih awal agar semua regu siap.',
        'Dokumentasi keputusan misi bisa dibuat lebih konsisten.',
        'Luangkan waktu untuk menyelaraskan rencana.',
        'Rayakan kemajuan kecil bersama.'
      ]),
      responses('team-memory', 'Kenangan terbaik bersama', 'Apa kenangan terbaik kita bersama?', [
        'Briefing panjang terasa ringan karena semua regu saling menyemangati.',
        'Momen terbaik adalah saat semua anggota berhasil menyelesaikan misi bersama.',
        'Bertukar cerita setelah presentasi bersama.',
        'Menyelesaikan tantangan sebagai satu tim.'
      ]),
      responses('team-word', 'Satu kata untuk tim', 'Satu kata untuk menggambarkan tim kita?', [
        'Solid.',
        'Tangguh.',
        'Bertumbuh.',
        'Kompak.',
        'Berani.',
        'Kolaboratif.'
      ]),
      responses('team-message', 'Pesan untuk tim', 'Apa pesan untuk tim kita?', [
        'Terima kasih sudah saling membantu saat perjalanan terasa padat.',
        'Semoga kita terus berani mencoba dan belajar bersama.',
        'Satu pasukan, banyak kekuatan. Sampai ekspedisi berikutnya!',
        'Terus jaga semangat dan saling percaya.'
      ]),
      { id: 'team-photo-archive', title: 'Arsip foto tim', question: 'Bagikan momen perjalanan tim', kind: 'photos', items: teamPhotos }
    ]
  },
  personal: {
    targetName: 'Arka Pradana',
    responseCount: 17,
    average: 4.36,
    role: 'engineer',
    profilePhoto: '/assets/aot/dummy-scout.webp',
    scores: scores([
      ['communication', 'Komunikasi & keterbukaan', 4.4, 17],
      ['collaboration', 'Kolaborasi & dukungan', 4.6, 17],
      ['initiative', 'Inisiatif & tanggung jawab', 4.5, 17],
      ['problem-solving', 'Pemecahan masalah', 4.3, 16],
      ['adaptability', 'Adaptasi terhadap perubahan', 4.2, 17],
      ['reliability', 'Komitmen & keandalan', 4.2, 17]
    ]),
    sections: [
      responses('best-contribution', 'Hal terbaik yang dilakukan', 'Apa hal terbaik yang dilakukan Arka?', [
        'Selalu siap membantu regu menyelesaikan detail terakhir.',
        'Mampu mengubah masukan menjadi solusi yang mudah digunakan.',
        'Selalu terbuka membantu rekan satu tim.',
        'Menjaga kualitas setiap hasil kerja.'
      ]),
      responses('growth-opportunities', 'Ruang untuk bertumbuh', 'Apa yang masih bisa ditingkatkan?', [
        'Coba sisihkan waktu untuk berbagi progres sebelum mendekati tenggat.',
        'Lebih percaya diri menyampaikan ide sejak awal diskusi.',
        'Bagikan hasil belajar kepada tim.',
        'Sampaikan kendala lebih awal.'
      ]),
      responses('standout-strength', 'Kekuatan yang menonjol', 'Apa kekuatan Arka?', [
        'Teliti, tenang, dan konsisten menjaga kualitas hasil kerja.',
        'Kolaboratif dan terbuka menerima perspektif baru.',
        'Cepat belajar dari tantangan baru.',
        'Konsisten dan mudah diajak bekerja sama.'
      ]),
      responses('personal-message', 'Pesan personal dari rekan', 'Apa pesan atau apresiasi untuk Arka?', [
        'Terima kasih sudah menjadi rekan yang bisa diandalkan.',
        'Kerja bagus, Arka. Jangan lupa rayakan pencapaian kecil juga!',
        'Semangat untuk perjalanan berikutnya!',
        'Senang bisa bekerja bersama.'
      ]),
      responses('standout-moment', 'Hal yang membuatnya menonjol', 'Apa yang membuat Arka menonjol?', [
        'Tetap tenang saat tenggat berubah dan membantu regu menentukan langkah berikutnya.',
        'Konsisten mengubah detail kecil menjadi pengalaman yang lebih baik.',
        'Membawa ketenangan saat tim menghadapi tantangan.',
        'Selalu peduli dengan pengalaman pengguna.'
      ]),
      { id: 'personal-photo-archive', title: 'Arsip foto bersama', question: 'Unggah momen bersama', kind: 'photos', items: personalPhotos }
    ],
    photos: personalPhotos
  },
  source: {
    type: 'local-demo',
    fetchedAt: '2026-12-16T00:00:00.000Z'
  }
}
