# Website Laporan Magang Kelurahan Bintaro (Versi React + Supabase)

Website ini adalah versi **React + TypeScript + Tailwind CSS v4** dari Portal Laporan Magang Industri (PKL) siswa XI RPL SMKN 20 Jakarta di **Kantor Kelurahan Bintaro** periode **1 Oktober – 30 November 2026**. Website ini memuat **88 aktivitas harian** (43 aktivitas Muhammad Rochimuloh di PTSP JAKEVO & web, 45 aktivitas Shabrina di Satpel Dukcapil & Dinas Sosial), showcase **2 Projek Magang** (Web Laporan Pegawai & Portofolio Pembimbing), galeri **14 foto dokumentasi pilihan**, profil 2 siswa, dan sudah terhubung ke **Supabase** (database & penyimpanan gambar).

> **Penting untuk Pengumpulan Ujian Praktik SMKN 20 Jakarta:**  
> Jika guru penguji mewajibkan source code **HTML5, CSS3, dan JavaScript murni** (tanpa React/Vite), gunakan folder sebelah [`../laporan-magang-bintaro-smkn20`](../laporan-magang-bintaro-smkn20/README.md). Fiturnya sudah disamakan (88 aktivitas lengkap, UI rapi, dan terhubung ke Supabase juga).

---

## Ringkasan Perbedaan Dua Folder

| Folder | Teknologi | Kapan Dipakai? |
| :--- | :--- | :--- |
| `laporan-magang-bintaro-react` *(folder ini)* | React 19, TypeScript, Tailwind CSS v4, Vite, Supabase | Untuk pengembangan modern dengan komponen React dan deploy ke Vercel/hosting SPA. |
| `laporan-magang-bintaro-smkn20` | HTML5, CSS3, Vanilla JavaScript, Supabase | Untuk pengumpulan **Ujian Praktik SMKN 20 Jakarta** atau GitHub Pages tanpa proses build. |

---

## Cara Menjalankan di Komputer

1. Masuk ke folder ini di terminal, lalu install paket yang dibutuhkan:
   ```bash
   npm install
   ```
2. Pastikan file `.env.local` ada dan berisi URL serta Publishable Key Supabase (lihat contoh di `.env.example`):
   ```env
   VITE_SUPABASE_URL=https://xkoructfewirgdqoznrk.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
   ```
3. Jalankan server lokal untuk melihat hasilnya:
   ```bash
   npm run dev
   ```

### Daftar Perintah Penting

| Perintah | Kegunaan |
| :--- | :--- |
| `npm run dev` | Menjalankan website di browser saat mengedit kode. |
| `npm run build` | Mengecek error TypeScript dan membuat file siap deploy di folder `dist/`. |
| `npm run preview` | Melihat hasil build folder `dist/` di browser lokal. |

---

## Penjelasan Sederhana Struktur Folder & File

- **`index.html`** — Kerangka halaman utama tempat React menampilkan seluruh isi website ke elemen `<div id="root"></div>`.
- **`src/App.tsx`** — Pengatur utama halaman: menggabungkan header, hero, 4 menu utama, modal detail, filter pencarian, tema terang/gelap, dan data dari Supabase.
- **`src/components/`** — Potongan tampilan UI per bagian:
  - `Navbar.tsx` (menu atas & menu HP) & `HeroSection.tsx` (bagian pembuka).
  - `CompanyProfileSection.tsx` (Menu 1: Biodata Kelurahan Bintaro).
  - `DailyActivitySection.tsx` & `ActivityDetailModal.tsx` (Menu 2: 88 Jurnal Harian, grafik SVG, kalender, & modal detail).
  - `ProjectShowcaseSection.tsx` (Hasil Projek Selama Magang: Web Laporan Pegawai Kelurahan Bintaro & Portofolio Pembimbing Industri).
  - `DocumentationSection.tsx`, `PhotoUploadPanel.tsx`, & `LightboxModal.tsx` (Menu 3: Galeri foto kegiatan & upload foto).
  - `TeamSection.tsx` & `QrShareCard.tsx` (Menu 4: Profil 2 siswa & QR Code).
- **`src/data/`** — Data cadangan lokal di browser (`reportData.ts` & `shabrinaJurnal.ts`) supaya website tetap tampil cepat walau internet mati.
- **`src/lib/supabase.ts` & `src/hooks/useSupabaseReport.ts`** — Penghubung ke Supabase untuk membaca dan menyimpan data aktivitas maupun foto.
- **`src/utils/mediaStore.ts` & `src/hooks/useLocalMedia.ts`** — Penyimpanan lokal browser (`IndexedDB`) untuk cadangan foto offline.
- **`src/index.css`** — Seluruh aturan warna (tema terang & gelap), tata letak responsif, modal, dan format cetak A4 PDF (`@media print`).
- **`supabase/migrations/`** — File SQL untuk membuat tabel database, aturan keamanan (RLS), dan bucket foto di Supabase.

---

## Cara Kerja Data & Supabase (Singkat)

1. Saat website dibuka, React langsung menampilkan data awal agar tidak menunggu loading kosong, lalu **`useSupabaseReport`** mengambil data terbaru dari Supabase:
   - **`journal_entries`** — Menyimpan **88 aktivitas harian** (bersifat *read-only* dari browser agar data ujian aman).
   - **`documentation_photos`** — Menyimpan **14 foto dokumentasi pilihan** (foto bersama tim pelayanan, ruangan pelayanan, portal layanan publik, turun lapangan, dan sistem internal) serta upload/penggantian foto lewat panel upload.
   - **`site_images`** — Menyimpan URL **5 gambar utama** (foto gedung hero, logo Pemprov DKI, logo SMKN 20, foto profil Muhammad Rochimuloh, dan foto profil Shabrina).
   - **Bucket Storage `dokumentasi-media`** — Tempat menyimpan file gambar (maks. 25 MB/foto).
2. Jika foto di Supabase gagal dimuat atau internet mati, fungsi `handleImageFallback` otomatis menampilkan file gambar cadangan dari folder `public/assets/images/`.
