import {
  AgendaItem,
  Announcement,
  NewsArticle,
  SchoolProfile,
  SchoolStat,
  ShowcaseItem,
  SpmbConfig,
  TeacherProfile,
} from '../types';

export function normalizeImageUrl(url: string): string {
  const clean = String(url || '').trim();
  if (!clean) return '';
  const driveFileMatch = clean.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveFileMatch) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1600`;
  }
  const driveOpenMatch = clean.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([^&]+)/i);
  if (driveOpenMatch) {
    return `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w1600`;
  }
  return clean;
}

export const DEFAULT_SCHOOL_PROFILE: SchoolProfile = {
  nama: 'SDN 1 Selabintana',
  npsn: '20202436',
  lokasiKicker: 'Kecamatan Sukabumi, Kabupaten Sukabumi, Jawa Barat',
  judulHero: 'Belajar Tumbuh dalam Suasana Asri, Hangat, dan Berkarakter',
  deskripsiHero:
    'Selamat datang di portal informasi resmi SDN 1 Selabintana. Kami mendampingi setiap anak membangun fondasi literasi, numerasi, budi pekerti, serta kepedulian terhadap lingkungan sejak dini.',
  fotoSekolah: './src/assets/images/hero_school_campus_1795135176229.jpg',
  keteranganFotoSekolah: 'Halaman utama & ruang kelas SDN 1 Selabintana',
  tahunPelajaranHero: 'Tahun Pelajaran 2026/2027',
  alamatSingkat: 'Jl. Selabintana Km. 5, Sukabumi',
  alamatLengkap:
    'Jl. Selabintana Km. 5, Desa Sudajaya Girang, Kec. Sukabumi, Kab. Sukabumi, Jawa Barat 43151',
  jamLayananSingkat: 'Senin – Jumat, 07.00 – 14.00 WIB',
  jamLayananLengkap: 'Senin – Jumat: 07.00 – 14.00 WIB · Sabtu: 07.30 – 12.00 WIB',
  whatsappTampil: '0812-2345-6789',
  whatsappInternasional: '6281223456789',
  email: 'info@sdn1selabintana.sch.id',
  kepsekNama: 'Hj. Siti Nurhayati, S.Pd., M.Pd.',
  kepsekJabatan: 'Kepala SDN 1 Selabintana',
  kepsekFoto: './src/assets/images/principal_portrait_1795135175560.jpg',
  kepsekKutipan:
    '“Sekolah dasar adalah rumah kedua tempat anak-anak menemukan rasa ingin tahu, keberanian bertanya, dan kegembiraan belajar bersama teman-teman.”',
  kepsekSambutan: [
    'Assalamu’alaikum warahmatullahi wabarakatuh. Salam sejahtera bagi seluruh orang tua, wali murid, peserta didik, dan masyarakat sekitar Selabintana.',
    'Melalui laman informasi publik ini, SDN 1 Selabintana berkomitmen menghadirkan keterbukaan informasi mengenai kegiatan belajar, agenda akademik, prestasi siswa, serta layanan penerimaan murid baru (SPMB/PPDB) secara mudah diakses dari gawai maupun komputer.',
    'Kami percaya pendidikan dasar yang kuat lahir dari kerja sama erat antara sekolah, keluarga, dan lingkungan sekitar. Mari bersama-sama membimbing putra-putri kita tumbuh menjadi generasi yang santun, gemar membaca, dan mencintai alam.',
  ],
  visi: 'Terwujudnya peserta didik yang berakhlak mulia, cakap literasi dan numerasi, kreatif, serta peduli terhadap kelestarian lingkungan.',
  misi: [
    'Menanamkan nilai keimanan, kejujuran, dan sopan santun dalam pembiasaan harian sekolah.',
    'Menyelenggarakan pembelajaran aktif, ramah anak, dan berpihak pada potensi unik setiap siswa.',
    'Mengembangkan budaya literasi membaca, numerasi terapan, dan karya ilmiah sederhana sejak kelas awal.',
    'Membiasakan perilaku hidup bersih, sehat, dan cinta alam di lingkungan kaki Gunung Gede Pangrango.',
  ],
};

export const DEFAULT_STATS: SchoolStat[] = [
  {
    id: 'stat-1',
    angka: '348',
    label: 'Siswa Aktif',
    keterangan: 'Kelas 1 sampai Kelas 6',
    order: 1,
    visibility: 'public',
  },
  {
    id: 'stat-2',
    angka: '22',
    label: 'Guru & Tendik',
    keterangan: 'Pendidik bersertifikat & tenaga kependidikan',
    order: 2,
    visibility: 'public',
  },
  {
    id: 'stat-3',
    angka: '12',
    label: 'Rombongan Belajar',
    keterangan: 'Rata-rata 29 siswa per kelas',
    order: 3,
    visibility: 'public',
  },
  {
    id: 'stat-4',
    angka: 'A',
    label: 'Akreditasi Sekolah',
    keterangan: 'Predikat Unggul BAN-S/M',
    order: 4,
    visibility: 'public',
  },
];

export const DEFAULT_TEACHERS: TeacherProfile[] = [
  {
    id: 'guru-1',
    nama: 'Budi Santoso, S.Pd.',
    jabatan: 'Guru Kelas VI · Koordinator Kurikulum',
    kategori: 'Guru Kelas',
    pendidikan: 'S1 PGSD',
    bio: 'Mengajar kelas VI selama 11 tahun dan membimbing siswa persiapan asesmen akhir serta numerasi.',
    foto: './src/assets/images/teacher_budi_1795135687033.jpg',
    order: 1,
    visibility: 'public',
  },
  {
    id: 'guru-2',
    nama: 'Dewi Lestari, S.Pd.SD.',
    jabatan: 'Guru Kelas I',
    kategori: 'Guru Kelas',
    pendidikan: 'S1 PGSD',
    bio: 'Mendampingi masa transisi PAUD ke SD dengan metode belajar sambil bermain yang hangat dan sabar.',
    foto: './src/assets/images/teacher_dewi_1795135686350.jpg',
    order: 2,
    visibility: 'public',
  },
  {
    id: 'guru-3',
    nama: 'Ahmad Fauzi, S.Pd.I.',
    jabatan: 'Guru Pendidikan Agama Islam',
    kategori: 'Guru Mapel',
    pendidikan: 'S1 PAI',
    bio: 'Membimbing pembelajaran akhlak mulia, praktik ibadah harian, serta ekstrakurikuler Tahfidz & BTQ.',
    foto: './src/assets/images/teacher_ahmad_1795135686936.jpg',
    order: 3,
    visibility: 'public',
  },
  {
    id: 'guru-4',
    nama: 'Rina Wulandari, S.Pd.',
    jabatan: 'Guru PJOK & Pembina Pramuka',
    kategori: 'Guru Mapel',
    pendidikan: 'S1 Pendidikan Jasmani',
    bio: 'Mengembangkan kebugaran jasmani siswa, permainan tradisional, dan latihan rutin Pramuka sekolah.',
    foto: './src/assets/images/teacher_rina_1795135686434.jpg',
    order: 4,
    visibility: 'public',
  },
  {
    id: 'guru-5',
    nama: 'Dian Purnama, S.Pd.',
    jabatan: 'Guru Kelas IV · Pembina Literasi',
    kategori: 'Guru Kelas',
    pendidikan: 'S1 PGSD',
    bio: 'Menggerakkan program 15 menit membaca pagi dan mengelola koleksi Perpustakaan Tunas Ilmu.',
    foto: './src/assets/images/teacher_dian_1795135686265.jpg',
    order: 5,
    visibility: 'public',
  },
  {
    id: 'guru-6',
    nama: 'Hendra Wijaya, A.Md.',
    jabatan: 'Tata Usaha & Operator Sekolah',
    kategori: 'Tendik',
    pendidikan: 'D3 Administrasi',
    bio: 'Melayani administrasi surat-menyurat orang tua, data pokok pendidikan, serta layanan informasi SPMB.',
    foto: './src/assets/images/teacher_hendra_1795135686968.jpg',
    order: 6,
    visibility: 'public',
  },
];

export const DEFAULT_SHOWCASE: ShowcaseItem[] = [
  {
    id: 'fasilitas-1',
    jenis: 'fasilitas',
    nama: '12 Ruang Kelas Nyaman',
    deskripsi:
      'Ruang belajar berventilasi alami dengan pencahayaan baik, papan tulis interaktif, serta pojok baca di setiap kelas.',
    ikon: 'book-open',
    order: 1,
    visibility: 'public',
  },
  {
    id: 'fasilitas-2',
    jenis: 'fasilitas',
    nama: 'Perpustakaan Tunas Ilmu',
    deskripsi:
      'Koleksi lebih dari 2.400 buku cerita bergambar, ensiklopedia anak, dan bahan bacaan literasi berjenjang.',
    ikon: 'library',
    order: 2,
    visibility: 'public',
  },
  {
    id: 'fasilitas-3',
    jenis: 'fasilitas',
    nama: 'Lapangan Upacara & Olahraga',
    deskripsi:
      'Halaman sekolah yang luas dan bersih untuk kegiatan upacara bendera, senam pagi, futsal, dan permainan tradisional.',
    ikon: 'sun',
    order: 3,
    visibility: 'public',
  },
  {
    id: 'fasilitas-4',
    jenis: 'fasilitas',
    nama: 'Ruang UKS & Kantin Sehat',
    deskripsi:
      'Layanan pertolongan pertama siswa serta pengawasan jajanan bergizi bebas pemanis dan pewarna buatan.',
    ikon: 'heart-pulse',
    order: 4,
    visibility: 'public',
  },
  {
    id: 'fasilitas-5',
    jenis: 'fasilitas',
    nama: 'Mushola Baitul Ilmi',
    deskripsi:
      'Sarana ibadah bersih untuk pembiasaan shalat berjamaah, tadarus pagi, dan praktik keagamaan siswa.',
    ikon: 'home',
    order: 5,
    visibility: 'public',
  },
  {
    id: 'fasilitas-6',
    jenis: 'fasilitas',
    nama: 'Kebun Edukasi & Bank Sampah',
    deskripsi:
      'Area praktik menanam sayur, kompos organik, serta pemilahan sampah untuk program Sekolah Adiwiyata.',
    ikon: 'sprout',
    order: 6,
    visibility: 'public',
  },
  {
    id: 'ekskul-1',
    jenis: 'ekskul',
    nama: 'Pramuka Siaga & Penggalang',
    deskripsi:
      'Latihan rutin setiap hari Jumat untuk melatih kemandirian, kerja sama tim, tali-temali, dan cinta alam.',
    ikon: 'compass',
    order: 7,
    visibility: 'public',
  },
  {
    id: 'ekskul-2',
    jenis: 'ekskul',
    nama: 'Klub Literasi & Jurnalistik Cilik',
    deskripsi:
      'Membiasakan siswa menulis cerita pendek, mengulas buku bacaan, dan mengisi majalah dinding sekolah.',
    ikon: 'pen-tool',
    order: 8,
    visibility: 'public',
  },
  {
    id: 'ekskul-3',
    jenis: 'ekskul',
    nama: 'Seni Tari Tradisional & Angklung',
    deskripsi:
      'Mengenalkan kekayaan budaya Sunda dan Nusantara melalui latihan tari kreasi serta ansambel angklung.',
    ikon: 'music',
    order: 9,
    visibility: 'public',
  },
  {
    id: 'ekskul-4',
    jenis: 'ekskul',
    nama: 'Futsal & Atletik Dasar',
    deskripsi:
      'Pembinaan kebugaran jasmani dan sportivitas bagi siswa kelas 3 hingga kelas 6 setiap Sabtu pagi.',
    ikon: 'trophy',
    order: 10,
    visibility: 'public',
  },
  {
    id: 'ekskul-5',
    jenis: 'ekskul',
    nama: 'Tahfidz & Baca Tulis Al-Qur’an',
    deskripsi:
      'Pendampingan hafalan surat pendek juz 30 serta perbaikan tajwid secara bertahap dan menyenangkan.',
    ikon: 'book-marked',
    order: 11,
    visibility: 'public',
  },
  {
    id: 'ekskul-6',
    jenis: 'ekskul',
    nama: 'Dokter Kecil & Sains Lingkungan',
    deskripsi:
      'Pelatihan kader kesehatan sekolah dan eksperimen sederhana mengamati ekosistem kebun sekolah.',
    ikon: 'microscope',
    order: 12,
    visibility: 'public',
  },
];

export const DEFAULT_NEWS: NewsArticle[] = [
  {
    id: 'berita-literasi-2026',
    judul: 'Gerakan 15 Menit Membaca Pagi Perkuat Minat Baca Siswa Kelas Rendah',
    kategori: 'Literasi',
    tanggal: '14 November 2026',
    penulis: 'Tim Literasi Sekolah',
    gambar: './src/assets/images/news_literasi_1795135175691.jpg',
    ringkasan:
      'Setiap pagi sebelum jam pelajaran dimulai, siswa kelas 1 hingga 6 mengikuti kegiatan membaca buku cerita bergambar di pojok baca maupun Perpustakaan Tunas Ilmu.',
    konten: [
      'SDN 1 Selabintana terus menggiatkan program pembiasaan literasi pagi bertajuk "Pagi Membaca, Pagi Bercerita" yang dilaksanakan setiap hari Selasa hingga Kamis sebelum pelajaran pertama dimulai.',
      'Dalam kegiatan ini, siswa bebas memilih buku bacaan berjenjang sesuai minatnya dari pojok baca kelas maupun rak koleksi Perpustakaan Tunas Ilmu. Setelah membaca selama 15 menit, perwakilan siswa menceritakan kembali isi buku dengan bahasa mereka sendiri.',
      'Kepala Sekolah menyampaikan bahwa pembiasaan ini tidak hanya meningkatkan kelancaran membaca siswa kelas awal, tetapi juga menumbuhkan keberanian berbicara dan menyimak dengan santun antar teman.',
    ],
    order: 1,
    visibility: 'public',
  },
  {
    id: 'berita-pramuka-2026',
    judul: 'Perkemahan Sehari Pramuka Siaga & Penggalang Berlangsung Meriah',
    kategori: 'Kegiatan',
    tanggal: '07 November 2026',
    penulis: 'Pembina Gugus Depan',
    gambar: './src/assets/images/news_pramuka_1795135176603.jpg',
    ringkasan:
      'Sebanyak 120 siswa mengikuti kegiatan Persari di lapangan sekolah dengan materi kerja sama regu, simpul tali, dan jelajah lingkungan sekitar Selabintana.',
    konten: [
      'Gugus Depan SDN 1 Selabintana sukses menyelenggarakan Perkemahan Sehari (Persari) pada akhir pekan lalu di halaman utama sekolah. Kegiatan ini diikuti dengan antusias oleh anggota Pramuka Siaga dan Penggalang.',
      'Para peserta dibagi menjadi beberapa barung dan regu untuk menyelesaikan pos-pos ketangkasan, mulai dari pembuatan tandu darurat sederhana, permainan ketelitian, hingga pengenalan tanaman obat keluarga di sekitar sekolah.',
      'Melalui kegiatan lapangan ini, siswa dilatih untuk saling menolong, menjaga kebersihan area kegiatan, dan bertanggung jawab atas perlengkapan regunya masing-masing.',
    ],
    order: 2,
    visibility: 'public',
  },
  {
    id: 'berita-proyek-sains-2026',
    judul: 'Siswa Kelas 5 Raih Juara Harapan I Lomba Proyek Sains Lingkungan Tingkat Kabupaten',
    kategori: 'Prestasi',
    tanggal: '29 Oktober 2026',
    penulis: 'Tim Humas Sekolah',
    gambar: './src/assets/images/news_prestasi_1795135175642.jpg',
    ringkasan:
      'Tim perwakilan SDN 1 Selabintana mempresentasikan model ekosistem kebun mini dan pengolahan kompos daun kering di hadapan dewan juri.',
    konten: [
      'Kabar membanggakan datang dari tim sains lingkungan siswa kelas 5 SDN 1 Selabintana yang berhasil meraih Juara Harapan I pada ajang Festival Proyek Penguatan Profil Pelajar Pancasila tingkat Kabupaten Sukabumi.',
      'Proyek yang diusung berupa terrarium ekosistem mini dan pemanfaatan sampah daun kering di halaman sekolah menjadi pupuk kompos untuk kebun sayur siswa. Dewan juri mengapresiasi kejelasan penjelasan siswa serta keterkaitan proyek dengan kebiasaan harian di sekolah.',
      'Keberhasilan ini diharapkan menjadi pemantik semangat bagi seluruh siswa bahwa belajar sains bisa dimulai dari hal-hal sederhana di sekitar kelas dan rumah.',
    ],
    order: 3,
    visibility: 'public',
  },
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'peng-1',
    judul: 'Jadwal Penilaian Sumatif Akhir Semester (PSAS) Ganjil Tahun Ajaran 2026/2027',
    tanggal: '18 November 2026',
    prioritas: 'Penting',
    nomorSurat: '421.2/148-SDN1S/XI/2026',
    ringkasan:
      'Penilaian Sumatif Akhir Semester Ganjil bagi siswa kelas 1 hingga kelas 6 akan dilaksanakan pada tanggal 7 – 12 Desember 2026. Mohon orang tua mendampingi jadwal belajar anak di rumah.',
    lampiranUrl: 'https://drive.google.com/',
    lampiranLabel: 'Surat Edaran PSAS Ganjil 2026',
    order: 1,
    visibility: 'public',
  },
  {
    id: 'peng-2',
    judul: 'Imbauan Membawa Botol Minum Pribadi dan Kotak Bekal Ramah Lingkungan',
    tanggal: '10 November 2026',
    prioritas: 'Biasa',
    nomorSurat: '421.2/141-SDN1S/XI/2026',
    ringkasan:
      'Dalam rangka mendukung program Sekolah Bebas Sampah Plastik Sekali Pakai, seluruh siswa diimbau membawa botol minum dan wadah bekal yang dapat dipakai ulang setiap hari.',
    lampiranUrl: '',
    lampiranLabel: '',
    order: 2,
    visibility: 'public',
  },
  {
    id: 'peng-3',
    judul: 'Pembukaan Informasi Pra-Pendaftaran SPMB / PPDB Tahun Ajaran 2026/2027',
    tanggal: '02 November 2026',
    prioritas: 'Penting',
    nomorSurat: '421.2/135-SDN1S/XI/2026',
    ringkasan:
      'Orang tua calon peserta didik baru usia 6–7 tahun per 1 Juli 2027 sudah dapat melihat syarat berkas dan jadwal gelombang pendaftaran pada bagian layanan SPMB di halaman ini.',
    lampiranUrl: '#spmb',
    lampiranLabel: 'Lihat Panduan Berkas SPMB',
    order: 3,
    visibility: 'public',
  },
];

export const DEFAULT_AGENDA: AgendaItem[] = [
  {
    id: 'agenda-1',
    tanggal: '25',
    bulan: 'Nov 2026',
    namaKegiatan: 'Peringatan Hari Guru Nasional & Pentas Seni Siswa',
    waktu: '07.30 – 11.30 WIB',
    tempat: 'Lapangan Utama SDN 1 Selabintana',
    keterangan: 'Upacara bendera, pembacaan puisi, dan penampilan angklung siswa.',
    order: 1,
    visibility: 'public',
  },
  {
    id: 'agenda-2',
    tanggal: '07',
    bulan: 'Des 2026',
    namaKegiatan: 'Hari Pertama Penilaian Sumatif Akhir Semester Ganjil',
    waktu: '07.30 – 11.00 WIB',
    tempat: 'Ruang Kelas 1 s.d. 6',
    keterangan: 'Siswa memakai seragam putih merah lengkap dan membawa alat tulis pribadi.',
    order: 2,
    visibility: 'public',
  },
  {
    id: 'agenda-3',
    tanggal: '19',
    bulan: 'Des 2026',
    namaKegiatan: 'Pembagian Rapor Semester Ganjil & Konsultasi Wali Kelas',
    waktu: '08.00 – 12.00 WIB',
    tempat: 'Ruang Kelas Masing-Masing',
    keterangan: 'Dihadiri langsung oleh orang tua atau wali peserta didik.',
    order: 3,
    visibility: 'public',
  },
  {
    id: 'agenda-4',
    tanggal: '04',
    bulan: 'Jan 2027',
    namaKegiatan: 'Hari Pertama Masuk Sekolah Semester Genap',
    waktu: '07.00 – 12.00 WIB',
    tempat: 'Lingkungan SDN 1 Selabintana',
    keterangan: 'Apel pagi penyambutan siswa dan pembagian jadwal pelajaran baru.',
    order: 4,
    visibility: 'public',
  },
];

export const DEFAULT_SPMB: SpmbConfig = {
  tahunAjaran: 'Tahun Ajaran 2026/2027',
  status: 'Buka',
  ringkasan:
    'SDN 1 Selabintana membuka pendaftaran peserta didik baru kelas 1 dengan proses yang transparan, gratis tanpa pungutan formulir, serta ramah pendampingan bagi orang tua.',
  googleFormUrl: 'https://forms.google.com/',
  gelombang: [
    {
      nama: 'Gelombang 1 · Jalur Afirmasi & Perpindahan Tugas',
      jadwal: '2 – 14 Juni 2026',
      status: 'Terjadwal',
      catatan: 'Verifikasi dokumen dilakukan di ruang panitia pukul 08.00 – 13.00 WIB.',
    },
    {
      nama: 'Gelombang 2 · Jalur Zonasi / Domisili',
      jadwal: '16 – 28 Juni 2026',
      status: 'Terjadwal',
      catatan: 'Diprioritaskan bagi calon siswa berusia 7 tahun atau minimal 6 tahun per 1 Juli.',
    },
    {
      nama: 'Pengumuman & Daftar Ulang Siswa Diterima',
      jadwal: '1 – 5 Juli 2026',
      status: 'Tahap Akhir',
      catatan: 'Pengumuman ditempel di papan sekolah dan diinformasikan melalui WhatsApp.',
    },
  ],
  syaratBerkas: [
    'Fotokopi Akta Kelahiran calon siswa (2 lembar) serta menunjukkan asli.',
    'Fotokopi Kartu Keluarga (KK) terbaru yang diterbitkan minimal 1 tahun sebelum pendaftaran.',
    'Fotokopi KTP kedua orang tua atau wali calon peserta didik.',
    'Pas foto berwarna ukuran 3x4 sebanyak 2 lembar (latar belakang merah).',
    'Fotokopi Surat Keterangan Lulus TK/RA (jika ada, tidak bersifat wajib).',
    'Fotokopi Kartu KIP/PKH/KKS (khusus pendaftar Jalur Afirmasi).',
  ],
};
