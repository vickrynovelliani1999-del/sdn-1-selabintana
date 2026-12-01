export type Visibility = 'public' | 'draft';

export interface SchoolProfile {
  nama: string;
  npsn: string;
  lokasiKicker: string;
  judulHero: string;
  deskripsiHero: string;
  fotoSekolah: string;
  keteranganFotoSekolah: string;
  tahunPelajaranHero: string;
  alamatSingkat: string;
  alamatLengkap: string;
  jamLayananSingkat: string;
  jamLayananLengkap: string;
  whatsappTampil: string;
  whatsappInternasional: string;
  email: string;
  kepsekNama: string;
  kepsekJabatan: string;
  kepsekFoto: string;
  kepsekKutipan: string;
  kepsekSambutan: string[];
  visi: string;
  misi: string[];
}

export interface SchoolStat {
  id: string;
  angka: string;
  label: string;
  keterangan: string;
  order: number;
  visibility: Visibility;
}

export interface TeacherProfile {
  id: string;
  nama: string;
  jabatan: string;
  kategori: string;
  pendidikan: string;
  bio: string;
  foto: string;
  order: number;
  visibility: Visibility;
}

export interface ShowcaseItem {
  id: string;
  jenis: 'fasilitas' | 'ekskul';
  nama: string;
  deskripsi: string;
  ikon: string;
  order: number;
  visibility: Visibility;
}

export interface NewsArticle {
  id: string;
  judul: string;
  kategori: string;
  tanggal: string;
  penulis: string;
  gambar: string;
  ringkasan: string;
  konten: string[];
  order: number;
  visibility: Visibility;
}

export interface Announcement {
  id: string;
  judul: string;
  tanggal: string;
  prioritas: 'Penting' | 'Biasa';
  nomorSurat: string;
  ringkasan: string;
  lampiranUrl: string;
  lampiranLabel: string;
  order: number;
  visibility: Visibility;
}

export interface AgendaItem {
  id: string;
  tanggal: string;
  bulan: string;
  namaKegiatan: string;
  waktu: string;
  tempat: string;
  keterangan: string;
  order: number;
  visibility: Visibility;
}

export interface SpmbWave {
  nama: string;
  jadwal: string;
  status: string;
  catatan: string;
}

export interface SpmbConfig {
  tahunAjaran: string;
  status: 'Buka' | 'Tutup';
  ringkasan: string;
  googleFormUrl: string;
  gelombang: SpmbWave[];
  syaratBerkas: string[];
}
