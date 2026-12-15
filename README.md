# UI/UX Wrapped — Beyond the Walls

Mockup rapor tahunan bertema Attack on Titan. Situs ini adalah HTML, CSS, dan JavaScript statis; tidak memerlukan proses build.

GitHub Pages menerbitkan isi branch `main` dari direktori root. Untuk menjalankan secara lokal, gunakan `python3 -m http.server 4173` dan buka `http://localhost:4173/`.

Role pada cover diatur melalui atribut `data-role` pada elemen `#cover` di `index.html`. Nilai yang tersedia: `designer`, `researcher`, `illustrator`, dan `engineer`. Pemetaan role dan emblem tersedia di objek `coverRoles` dalam `script.js`.
