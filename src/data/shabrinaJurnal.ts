import type { JournalEntry } from '../types/report';

type ShabrinaEntrySeed = {
  id: string;
  tanggal: string;
  tanggalLabel: string;
  hari: string;
  bulan: 'Oktober' | 'November';
  unit?: 'Dukcapil' | 'Dukcapil & Dinsos';
  divisi?: string;
  lokasi?: string;
  jam?: string;
  aktivitas: string;
  deskripsi: string;
  hasil: string;
};

function createShabrinaEntry(seed: ShabrinaEntrySeed): JournalEntry {
  const defaultJam =
    seed.hari === 'Jumat'
      ? '07.30 - 16.30 WIB'
      : seed.hari === 'Sabtu'
        ? 'Jadwal Khusus Akhir Pekan'
        : '07.30 - 16.00 WIB';

  return {
    id: seed.id,
    tanggal: seed.tanggal,
    tanggalLabel: seed.tanggalLabel,
    hari: seed.hari,
    bulan: seed.bulan,
    peserta: 'Shabrina',
    unit: seed.unit ?? 'Dukcapil',
    divisi: seed.divisi ?? 'Satpel Dukcapil',
    pembimbing: 'Rahmania Inaya',
    lokasi: seed.lokasi ?? 'Loket Satpel Dukcapil Kelurahan Bintaro',
    jam: seed.jam ?? defaultJam,
    aktivitas: seed.aktivitas,
    deskripsi: seed.deskripsi,
    hasil: seed.hasil,
  };
}

/**
 * 45 entri jurnal kegiatan magang terverifikasi milik Shabrina (Oktober – November 2026)
 * berdasarkan lembar Uraian Kegiatan Magang Satpel Dukcapil & kolaborasi Dinas Sosial.
 */
export const SHABRINA_JURNAL: JournalEntry[] = [
  createShabrinaEntry({
    id: 'shab-01',
    tanggal: '2026-10-01',
    tanggalLabel: '1 Oktober 2026',
    hari: 'Kamis',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Mengawali kegiatan PKL di Satpel Dukcapil Kelurahan Bintaro di bawah bimbingan Ibu Rahmania Inaya dengan melayani pembuatan Identitas Kependudukan Digital (IKD), KTP-el, Kartu Identitas Anak (KIA), serta pengurusan akta kelahiran dan akta kematian warga.',
    hasil:
      'Permohonan IKD, KTP, KIA, serta akta kelahiran dan kematian warga hari pertama terlayani.',
  }),
  createShabrinaEntry({
    id: 'shab-02',
    tanggal: '2026-10-02',
    tanggalLabel: '2 Oktober 2026',
    hari: 'Jumat',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, KTP, KIA',
    deskripsi:
      'Membantu pelayanan loket Satpel Dukcapil Kelurahan Bintaro dalam proses pembuatan Identitas Kependudukan Digital (IKD), KTP-el, dan Kartu Identitas Anak (KIA) bagi warga pemohon.',
    hasil: 'Berkas pembuatan IKD, KTP, dan KIA pemohon hari Jumat selesai diproses.',
  }),
  createShabrinaEntry({
    id: 'shab-03',
    tanggal: '2026-10-05',
    tanggalLabel: '5 Oktober 2026',
    hari: 'Senin',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, KIA, Akta, dan tester web kelurahan',
    deskripsi:
      'Melayani pembuatan Identitas Kependudukan Digital (IKD), Kartu Identitas Anak (KIA), dan akta pencatatan sipil di loket Dukcapil, sekaligus melakukan pengujian (tester) fungsionalitas web kelurahan.',
    hasil: 'Layanan IKD, KIA, dan akta berjalan lancar serta pengujian awal web kelurahan tercatat.',
  }),
  createShabrinaEntry({
    id: 'shab-04',
    tanggal: '2026-10-06',
    tanggalLabel: '6 Oktober 2026',
    hari: 'Selasa',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, KIA, Akta',
    deskripsi:
      'Membantu pemohon di loket Satpel Dukcapil Kelurahan Bintaro untuk pembuatan IKD, pengurusan KIA, serta dokumen akta kependudukan warga.',
    hasil: 'Pengajuan IKD, KIA, dan akta kependudukan tanggal 6 Oktober terproses dengan baik.',
  }),
  createShabrinaEntry({
    id: 'shab-05',
    tanggal: '2026-10-07',
    tanggalLabel: '7 Oktober 2026',
    hari: 'Rabu',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, KTP, Akta, dan tester web',
    deskripsi:
      'Membantu layanan pembuatan IKD, KTP-el, dan pengurusan akta di Satpel Dukcapil serta melanjutkan pengujian (tester) tampilan dan alur web yang dikembangkan di kelurahan.',
    hasil: 'Permohonan IKD, KTP, dan akta selesai dibantu serta masukan tester web tersampaikan.',
  }),
  createShabrinaEntry({
    id: 'shab-06',
    tanggal: '2026-10-08',
    tanggalLabel: '8 Oktober 2026',
    hari: 'Kamis',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, Akta, KTP, KIA',
    deskripsi:
      'Melayani pemrosesan Identitas Kependudukan Digital (IKD), akta pencatatan sipil, KTP-el, dan KIA warga pada loket Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Seluruh berkas layanan IKD, akta, KTP, dan KIA hari Kamis terlayani.',
  }),
  createShabrinaEntry({
    id: 'shab-07',
    tanggal: '2026-10-09',
    tanggalLabel: '9 Oktober 2026',
    hari: 'Jumat',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, Akta, KTP, KIA, dan tester web kelurahan',
    deskripsi:
      'Membantu pelayanan pembuatan IKD, akta, KTP-el, dan KIA di loket Dukcapil serta melaksanakan uji coba (tester) web kelurahan untuk mengecek kesesuaian fitur.',
    hasil: 'Layanan Dukcapil hari Jumat tuntas dan hasil pengujian web kelurahan terverifikasi.',
  }),
  createShabrinaEntry({
    id: 'shab-08',
    tanggal: '2026-10-12',
    tanggalLabel: '12 Oktober 2026',
    hari: 'Senin',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, Akta, KTP, KIA',
    deskripsi:
      'Membantu petugas Satpel Dukcapil Kelurahan Bintaro melayani pembuatan IKD, akta, KTP-el, dan KIA untuk pemohon awal pekan ketiga Oktober.',
    hasil: 'Dokumen permohonan IKD, akta, KTP, dan KIA tanggal 12 Oktober terlayani.',
  }),
  createShabrinaEntry({
    id: 'shab-09',
    tanggal: '2026-10-13',
    tanggalLabel: '13 Oktober 2026',
    hari: 'Selasa',
    bulan: 'Oktober',
    aktivitas: 'Pembuatan IKD, Akta kematian, KTP, KIA',
    deskripsi:
      'Melayani pembuatan IKD, pengurusan akta kematian, KTP-el, serta Kartu Identitas Anak (KIA) bagi warga di loket Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Pengajuan IKD, akta kematian, KTP, dan KIA hari Selasa selesai diproses.',
  }),
  createShabrinaEntry({
    id: 'shab-10',
    tanggal: '2026-10-14',
    tanggalLabel: '14 Oktober 2026',
    hari: 'Rabu',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, Akta, KTP, KIA',
    deskripsi:
      'Membantu warga melakukan aktivasi Identitas Kependudukan Digital (IKD) di ponsel pemohon serta melayani pengurusan akta, KTP-el, dan KIA.',
    hasil: 'Akun IKD pemohon aktif serta berkas akta, KTP, dan KIA tanggal 14 Oktober tertangani.',
  }),
  createShabrinaEntry({
    id: 'shab-11',
    tanggal: '2026-10-15',
    tanggalLabel: '15 Oktober 2026',
    hari: 'Kamis',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, Akta, KTP, KIA',
    deskripsi:
      'Melanjutkan layanan aktivasi IKD dan pemrosesan berkas akta, KTP-el, serta KIA di loket Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Aktivasi IKD dan pengajuan akta, KTP, serta KIA hari Kamis selesai diproses.',
  }),
  createShabrinaEntry({
    id: 'shab-12',
    tanggal: '2026-10-16',
    tanggalLabel: '16 Oktober 2026',
    hari: 'Jumat',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Membantu warga melakukan aktivasi IKD serta melayani pencetakan KTP-el, Kartu Identitas Anak (KIA), dan pengurusan akta kelahiran maupun akta kematian.',
    hasil: 'Aktivasi IKD dan pencetakan KTP, KIA, serta layanan akta hari Jumat berjalan lancar.',
  }),
  createShabrinaEntry({
    id: 'shab-13',
    tanggal: '2026-10-19',
    tanggalLabel: '19 Oktober 2026',
    hari: 'Senin',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Melayani aktivasi IKD bagi warga, pencetakan KTP-el dan KIA, serta pemeriksaan berkas akta kelahiran dan akta kematian di Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Layanan IKD, cetak KTP/KIA, dan berkas akta tanggal 19 Oktober terproses.',
  }),
  createShabrinaEntry({
    id: 'shab-14',
    tanggal: '2026-10-20',
    tanggalLabel: '20 Oktober 2026',
    hari: 'Selasa',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Membantu antrean loket Satpel Dukcapil dalam aktivasi IKD, pencetakan KTP-el dan KIA, serta pelayanan akta kelahiran dan kematian warga.',
    hasil: 'Pemohon aktivasi IKD, cetak KTP/KIA, dan akta tanggal 20 Oktober terlayani.',
  }),
  createShabrinaEntry({
    id: 'shab-15',
    tanggal: '2026-10-21',
    tanggalLabel: '21 Oktober 2026',
    hari: 'Rabu',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Melaksanakan pendampingan aktivasi IKD serta proses cetak KTP-el, KIA, dan pengurusan akta kelahiran maupun kematian di Satpel Dukcapil.',
    hasil: 'Dokumen cetak KTP/KIA, akta, dan aktivasi IKD hari Rabu selesai ditangani.',
  }),
  createShabrinaEntry({
    id: 'shab-16',
    tanggal: '2026-10-22',
    tanggalLabel: '22 Oktober 2026',
    hari: 'Kamis',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Membantu petugas Dukcapil melayani aktivasi IKD, pencetakan KTP-el dan KIA, serta pengurusan akta kelahiran dan kematian warga Kelurahan Bintaro.',
    hasil: 'Pelayanan IKD, cetak KTP/KIA, dan berkas akta tanggal 22 Oktober tuntas.',
  }),
  createShabrinaEntry({
    id: 'shab-17',
    tanggal: '2026-10-23',
    tanggalLabel: '23 Oktober 2026',
    hari: 'Jumat',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Melayani warga pada loket Satpel Dukcapil untuk aktivasi IKD, cetak KTP-el dan KIA, serta administrasi akta kelahiran dan kematian.',
    hasil: 'Seluruh antrean aktivasi IKD, cetak KTP/KIA, dan akta hari Jumat terlayani.',
  }),
  createShabrinaEntry({
    id: 'shab-18',
    tanggal: '2026-10-24',
    tanggalLabel: '24 Oktober 2026',
    hari: 'Sabtu',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Melaksanakan layanan akhir pekan Satpel Dukcapil meliputi aktivasi IKD, pencetakan KTP-el dan KIA, serta pengurusan akta kelahiran dan kematian warga.',
    hasil: 'Pelayanan kependudukan akhir pekan tanggal 24 Oktober terlaksana dengan tertib.',
  }),
  createShabrinaEntry({
    id: 'shab-19',
    tanggal: '2026-10-26',
    tanggalLabel: '26 Oktober 2026',
    hari: 'Senin',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Membantu layanan awal pekan terakhir Oktober di Satpel Dukcapil mencakup aktivasi IKD, cetak KTP-el dan KIA, serta akta kelahiran dan kematian.',
    hasil: 'Pengurusan IKD, cetak KTP/KIA, dan berkas akta tanggal 26 Oktober selesai diproses.',
  }),
  createShabrinaEntry({
    id: 'shab-20',
    tanggal: '2026-10-27',
    tanggalLabel: '27 Oktober 2026',
    hari: 'Selasa',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD, cetak KTP, KIA, Akta kelahiran & kematian',
    deskripsi:
      'Melayani warga dalam aktivasi IKD, pencetakan KTP-el, penerbitan KIA, serta pengurusan akta kelahiran dan kematian di Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Layanan aktivasi IKD, cetak KTP/KIA, dan akta tanggal 27 Oktober berjalan lancar.',
  }),
  createShabrinaEntry({
    id: 'shab-21',
    tanggal: '2026-10-28',
    tanggalLabel: '28 Oktober 2026',
    hari: 'Rabu',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Fokus membantu warga melakukan pendaftaran, pemindaian QR, dan aktivasi Identitas Kependudukan Digital (IKD) di loket Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Warga pemohon tanggal 28 Oktober berhasil mengaktifkan IKD di perangkat masing-masing.',
  }),
  createShabrinaEntry({
    id: 'shab-22',
    tanggal: '2026-10-29',
    tanggalLabel: '29 Oktober 2026',
    hari: 'Kamis',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Membantu proses verifikasi data dan aktivasi Identitas Kependudukan Digital (IKD) bagi warga yang datang ke loket Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Aktivasi IKD warga pada hari Kamis tanggal 29 Oktober terselesaikan.',
  }),
  createShabrinaEntry({
    id: 'shab-23',
    tanggal: '2026-10-30',
    tanggalLabel: '30 Oktober 2026',
    hari: 'Jumat',
    bulan: 'Oktober',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Menutup kegiatan bulan Oktober di Satpel Dukcapil Kelurahan Bintaro dengan melayani aktivasi Identitas Kependudukan Digital (IKD) bagi warga.',
    hasil: 'Seluruh permohonan aktivasi IKD hingga akhir Oktober terlayani dengan baik.',
  }),
  createShabrinaEntry({
    id: 'shab-24',
    tanggal: '2026-11-02',
    tanggalLabel: '2 November 2026',
    hari: 'Senin',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Mengawali kegiatan bulan November di Satpel Dukcapil Kelurahan Bintaro dengan memandu warga melakukan registrasi dan aktivasi IKD.',
    hasil: 'Permohonan aktivasi IKD hari Senin tanggal 2 November berhasil diproses.',
  }),
  createShabrinaEntry({
    id: 'shab-25',
    tanggal: '2026-11-03',
    tanggalLabel: '3 November 2026',
    hari: 'Selasa',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Melayani warga Kelurahan Bintaro dalam pengisian data dan aktivasi Identitas Kependudukan Digital (IKD) di loket Satpel Dukcapil.',
    hasil: 'Akun IKD pemohon tanggal 3 November berhasil diaktifkan dan terverifikasi.',
  }),
  createShabrinaEntry({
    id: 'shab-26',
    tanggal: '2026-11-04',
    tanggalLabel: '4 November 2026',
    hari: 'Rabu',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Membantu pengecekan KTP-el dan memandu aktivasi Identitas Kependudukan Digital (IKD) warga di loket Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Aktivasi IKD hari Rabu tanggal 4 November berjalan tertib dan lancar.',
  }),
  createShabrinaEntry({
    id: 'shab-27',
    tanggal: '2026-11-05',
    tanggalLabel: '5 November 2026',
    hari: 'Kamis',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Melanjutkan pelayanan aktivasi IKD dan pendampingan penggunaan KTP digital di loket Satpel Dukcapil Kelurahan Bintaro.',
    hasil: 'Warga pemohon tanggal 5 November berhasil menyelesaikan aktivasi IKD.',
  }),
  createShabrinaEntry({
    id: 'shab-28',
    tanggal: '2026-11-06',
    tanggalLabel: '6 November 2026',
    hari: 'Jumat',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Membantu pelayanan loket Satpel Dukcapil dalam proses registrasi, verifikasi biometrik, dan aktivasi IKD warga pada akhir pekan pertama November.',
    hasil: 'Pelayanan aktivasi IKD hari Jumat tanggal 6 November selesai ditangani.',
  }),
  createShabrinaEntry({
    id: 'shab-29',
    tanggal: '2026-11-09',
    tanggalLabel: '9 November 2026',
    hari: 'Senin',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Melayani pemohon awal pekan kedua November untuk registrasi dan aktivasi Identitas Kependudukan Digital (IKD) di loket Dukcapil.',
    hasil: 'Aktivasi IKD pemohon tanggal 9 November tercatat tuntas.',
  }),
  createShabrinaEntry({
    id: 'shab-30',
    tanggal: '2026-11-10',
    tanggalLabel: '10 November 2026',
    hari: 'Selasa',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Membantu warga mengaktifkan aplikasi IKD serta memastikan dokumen kependudukan digital tampil lengkap di akun warga.',
    hasil: 'Layanan aktivasi IKD tanggal 10 November berjalan lancar tanpa kendala.',
  }),
  createShabrinaEntry({
    id: 'shab-31',
    tanggal: '2026-11-11',
    tanggalLabel: '11 November 2026',
    hari: 'Rabu',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dinas Sosial & Dukcapil',
    lokasi: 'Kantor Kelurahan Bintaro (Dinas Sosial & Dukcapil)',
    aktivitas: 'Input data warga di SIKS-NG & Verval Bansos, aktivasi IKD',
    deskripsi:
      'Berkolaborasi dengan petugas Dinas Sosial dan Dukcapil untuk menginput data warga ke dalam sistem SIKS-NG dan Verval Bansos (Verban) sekaligus melayani aktivasi IKD.',
    hasil: 'Data warga terinput di SIKS-NG dan Verval Bansos serta aktivasi IKD terlaksana.',
  }),
  createShabrinaEntry({
    id: 'shab-32',
    tanggal: '2026-11-13',
    tanggalLabel: '13 November 2026',
    hari: 'Jumat',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dinas Sosial & Dukcapil',
    lokasi: 'Kantor Kelurahan Bintaro (Dinas Sosial & Dukcapil)',
    aktivitas: 'Input data warga di SIKS-NG & Verval Bansos, aktivasi IKD',
    deskripsi:
      'Melanjutkan penginputan data warga pada portal SIKS-NG dan Verval Bansos bersama Dinas Sosial serta membantu warga melakukan aktivasi IKD di Dukcapil.',
    hasil: 'Data pembaruan warga di SIKS-NG & Verval Bansos tersimpan dan aktivasi IKD berjalan.',
  }),
  createShabrinaEntry({
    id: 'shab-33',
    tanggal: '2026-11-14',
    tanggalLabel: '14 November 2026',
    hari: 'Sabtu',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dinas Sosial',
    lokasi: 'Kantor Kelurahan Bintaro — Dinas Sosial',
    aktivitas: 'Verifikasi NIK warga di web DWH Dukcapil, input data warga di SIKS-NG & Verval Bansos',
    deskripsi:
      'Melaksanakan penugasan akhir pekan bersama Dinas Sosial dengan memverifikasi kesesuaian NIK warga melalui web DWH Dukcapil serta menginput data warga ke portal SIKS-NG dan Verval Bansos.',
    hasil: 'NIK warga terverifikasi di web DWH Dukcapil dan data masuk ke SIKS-NG serta Verval Bansos.',
  }),
  createShabrinaEntry({
    id: 'shab-34',
    tanggal: '2026-11-16',
    tanggalLabel: '16 November 2026',
    hari: 'Senin',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dinas Sosial & Dukcapil',
    lokasi: 'Kantor Kelurahan Bintaro (Dinas Sosial & Dukcapil)',
    aktivitas: 'Input data warga di SIKS-NG & Verval Bansos, verifikasi IKD',
    deskripsi:
      'Membantu penginputan data warga ke dalam sistem SIKS-NG dan Verval Bansos serta melakukan verifikasi status kepemilikan IKD warga di loket Dukcapil.',
    hasil: 'Data SIKS-NG & Verval Bansos terinput dan verifikasi IKD warga tanggal 16 November tuntas.',
  }),
  createShabrinaEntry({
    id: 'shab-35',
    tanggal: '2026-11-17',
    tanggalLabel: '17 November 2026',
    hari: 'Selasa',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dukcapil & Dinas Sosial',
    lokasi: 'Kantor Kelurahan Bintaro (Dinas Sosial & Dukcapil)',
    aktivitas: 'Membantu Dinas Sosial untuk aktivasi IKD bagi warga yang belum punya IKD',
    deskripsi:
      'Mendampingi warga penerima layanan Dinas Sosial yang belum memiliki Identitas Kependudukan Digital agar langsung terhubung dan aktif di aplikasi IKD.',
    hasil: 'Warga layanan Dinas Sosial yang belum memiliki IKD berhasil dibantu aktivasinya.',
  }),
  createShabrinaEntry({
    id: 'shab-36',
    tanggal: '2026-11-18',
    tanggalLabel: '18 November 2026',
    hari: 'Rabu',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dinas Sosial & Dukcapil',
    lokasi: 'Kantor Kelurahan Bintaro (Dinas Sosial & Dukcapil)',
    aktivitas:
      'Membantu Dinas Sosial aktivasi IKD bagi yang belum punya IKD dan input data di Verban & SIKS-NG',
    deskripsi:
      'Membantu Dinas Sosial mengaktifkan IKD bagi warga yang belum memilikinya sekaligus menginput data warga ke portal Verban (Verval Bansos) dan SIKS-NG.',
    hasil: 'Aktivasi IKD warga selesai dan data di portal Verban serta SIKS-NG terperbarui.',
  }),
  createShabrinaEntry({
    id: 'shab-37',
    tanggal: '2026-11-19',
    tanggalLabel: '19 November 2026',
    hari: 'Kamis',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dinas Sosial & Dukcapil',
    lokasi: 'Kantor Kelurahan Bintaro (Dinas Sosial & Dukcapil)',
    aktivitas: 'Input data warga di SIKS-NG dan Verban, aktivasi IKD',
    deskripsi:
      'Menginput data warga pada sistem SIKS-NG dan Verban (Verval Bansos) bersama tim Dinas Sosial serta melanjutkan pelayanan aktivasi IKD di Satpel Dukcapil.',
    hasil: 'Penginputan data di SIKS-NG & Verban serta aktivasi IKD tanggal 19 November selesai.',
  }),
  createShabrinaEntry({
    id: 'shab-38',
    tanggal: '2026-11-20',
    tanggalLabel: '20 November 2026',
    hari: 'Jumat',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Kembali bertugas di loket Satpel Dukcapil Kelurahan Bintaro melayani pendaftaran dan aktivasi Identitas Kependudukan Digital (IKD) warga.',
    hasil: 'Pelayanan aktivasi IKD hari Jumat tanggal 20 November terlaksana dengan baik.',
  }),
  createShabrinaEntry({
    id: 'shab-39',
    tanggal: '2026-11-23',
    tanggalLabel: '23 November 2026',
    hari: 'Senin',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Membantu pemohon di loket Satpel Dukcapil Kelurahan Bintaro untuk melakukan registrasi dan aktivasi aplikasi IKD di awal pekan terakhir November.',
    hasil: 'Aktivasi IKD warga tanggal 23 November selesai diproses.',
  }),
  createShabrinaEntry({
    id: 'shab-40',
    tanggal: '2026-11-24',
    tanggalLabel: '24 November 2026',
    hari: 'Selasa',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Melayani warga Kelurahan Bintaro melakukan pemindaian aktivasi dan pengecekan akun Identitas Kependudukan Digital (IKD).',
    hasil: 'Permohonan aktivasi IKD tanggal 24 November berjalan lancar.',
  }),
  createShabrinaEntry({
    id: 'shab-41',
    tanggal: '2026-11-25',
    tanggalLabel: '25 November 2026',
    hari: 'Rabu',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Membantu warga melakukan aktivasi IKD serta memberikan panduan singkat penggunaan fitur KTP dan KK digital pada aplikasi IKD.',
    hasil: 'Warga pemohon tanggal 25 November berhasil mengaktifkan akun IKD.',
  }),
  createShabrinaEntry({
    id: 'shab-42',
    tanggal: '2026-11-26',
    tanggalLabel: '26 November 2026',
    hari: 'Kamis',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Melanjutkan pelayanan aktivasi IKD harian di loket Satpel Dukcapil Kelurahan Bintaro menjelang penutupan masa PKL.',
    hasil: 'Layanan aktivasi IKD tanggal 26 November terselesaikan dengan tertib.',
  }),
  createShabrinaEntry({
    id: 'shab-43',
    tanggal: '2026-11-27',
    tanggalLabel: '27 November 2026',
    hari: 'Jumat',
    bulan: 'November',
    unit: 'Dukcapil & Dinsos',
    divisi: 'Dukcapil & Dinas Sosial',
    lokasi: 'Kantor Kelurahan Bintaro (Dinas Sosial & Dukcapil)',
    aktivitas: 'Aktivasi IKD & input data pengkinian Verval',
    deskripsi:
      'Melayani aktivasi IKD di Satpel Dukcapil sekaligus membantu Dinas Sosial menginput data pengkinian Verval (verifikasi dan validasi data warga).',
    hasil: 'Aktivasi IKD dan penginputan data pengkinian Verval tanggal 27 November tuntas.',
  }),
  createShabrinaEntry({
    id: 'shab-44',
    tanggal: '2026-11-28',
    tanggalLabel: '28 November 2026',
    hari: 'Sabtu',
    bulan: 'November',
    lokasi: 'Wilayah Kelurahan Bintaro (Jemput Bola)',
    aktivitas: 'Jemput bola ke wilayah dan aktivasi IKD',
    deskripsi:
      'Mengikuti kegiatan jemput bola pelayanan kependudukan langsung ke wilayah Kelurahan Bintaro pada hari Sabtu untuk membantu warga melakukan aktivasi IKD di lokasi.',
    hasil: 'Pelayanan jemput bola wilayah terlaksana dan warga sekitar terbantu aktivasi IKD.',
  }),
  createShabrinaEntry({
    id: 'shab-45',
    tanggal: '2026-11-30',
    tanggalLabel: '30 November 2026',
    hari: 'Senin',
    bulan: 'November',
    aktivitas: 'Aktivasi IKD',
    deskripsi:
      'Menyelesaikan layanan aktivasi IKD di loket Satpel Dukcapil Kelurahan Bintaro pada hari terakhir periode PKL 30 November 2026.',
    hasil: 'Seluruh rangkaian layanan aktivasi IKD hingga penutupan PKL 30 November lengkap.',
  }),
];
