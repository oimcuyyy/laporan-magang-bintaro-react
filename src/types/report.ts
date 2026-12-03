export type ThemeMode = 'light' | 'dark';
export type ActivityViewMode = 'table' | 'cards' | 'timeline';
export type PageSizeOption = '10' | '15' | '30' | 'Semua';

export type GalleryCategory =
  | 'Lingkungan Kerja'
  | 'Aktivitas Pekerjaan'
  | 'Briefing & Diskusi'
  | 'Proses Pengerjaan Proyek'
  | 'Hasil Kerja';

export interface JamOperasionalItem {
  hari: string;
  jam: string;
}

export interface PimpinanItem {
  peran: string;
  nama: string;
  jabatan: string;
}

export interface SektorLayananItem {
  kode: string;
  nama: string;
  fokus: string;
  petugas: string;
}

export interface StatistikWilayahItem {
  label: string;
  nilai: string;
}

export interface InstansiProfile {
  nama: string;
  induk: string;
  kecamatan: string;
  alamat: string;
  bidangUsaha: string;
  telepon: string;
  email: string;
  jamOperasional: JamOperasionalItem[];
  sejarah: string;
  visi: string;
  misi: string[];
  pimpinan: PimpinanItem[];
  sektorLayanan: SektorLayananItem[];
  statistikWilayah: StatistikWilayahItem[];
}

export interface SiswaKontak {
  email: string;
  github: string;
  githubLabel: string;
  portfolio?: string;
  portfolioLabel?: string;
}

export interface SiswaProfile {
  id: 'rochimuloh' | 'shabrina';
  nama: string;
  nis: string;
  kelas: string;
  jurusan: string;
  sekolah: string;
  tempatMagang: string;
  peran: string;
  foto: string;
  pembimbing: string;
  kompetensi: string[];
  tools: string[];
  pengalaman: string;
  kontak: SiswaKontak;
}

export interface JournalEntry {
  id: string;
  tanggal: string;
  tanggalLabel: string;
  hari: string;
  bulan: 'Oktober' | 'November';
  peserta: string;
  unit: string;
  divisi: string;
  pembimbing: string;
  lokasi: string;
  jam: string;
  aktivitas: string;
  deskripsi: string;
  hasil: string;
}

export interface PhotoDocItem {
  id: string;
  file: string;
  storagePath?: string;
  kategori: GalleryCategory | string;
  tanggal: string;
  peserta: string;
  judul: string;
  caption: string;
  isUploaded?: boolean;
  isReplaced?: boolean;
}

export type SiteImageKey =
  | 'hero-kantor-bintaro'
  | 'profil-rochimuloh'
  | 'profil-shabrina'
  | 'logo-jayaraya'
  | 'logo-smkn20'
  | 'projek-laporan-pegawai'
  | 'projek-portofolio-pembimbing';

export type SiteImagesMap = Partial<Record<SiteImageKey, string>>;

export interface InternshipProjectItem {
  id: string;
  imageKey: SiteImageKey;
  fallbackImage: string;
  imageAlt: string;
  browserLabel: string;
  badgeText: string;
  badgeClass: string;
  tanggal: string;
  pembuat: string;
  judul: string;
  ringkasan: string;
  poinPenjelasan: string[];
  tags: string[];
}

export interface MagangData {
  instansi: InstansiProfile;
  siswa: SiswaProfile[];
  statusJurnal: {
    rochimuloh: string;
    shabrina: string;
  };
  jurnal: JournalEntry[];
  dokumentasi: PhotoDocItem[];
}
