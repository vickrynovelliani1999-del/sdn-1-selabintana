import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, sanitizeDocId } from '../firebase';
import {
  DEFAULT_AGENDA,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_NEWS,
  DEFAULT_SCHOOL_PROFILE,
  DEFAULT_SHOWCASE,
  DEFAULT_SPMB,
  DEFAULT_STATS,
  DEFAULT_TEACHERS,
  normalizeImageUrl,
} from '../data/defaultData';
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

function clamp(val: string | undefined | null, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Admin belum login.');
  }
  return uid;
}

export async function saveSchoolProfile(profile: SchoolProfile): Promise<void> {
  const path = 'school_profile/main';
  try {
    const uid = requireUid();
    const payload = {
      nama: clamp(profile.nama, 120) || 'SDN 1 Selabintana',
      npsn: clamp(profile.npsn, 30) || '20202436',
      lokasiKicker: clamp(profile.lokasiKicker, 200) || '-',
      judulHero: clamp(profile.judulHero, 250) || '-',
      deskripsiHero: clamp(profile.deskripsiHero, 1000) || '-',
      fotoSekolah: clamp(normalizeImageUrl(profile.fotoSekolah), 1000),
      keteranganFotoSekolah: clamp(profile.keteranganFotoSekolah, 250),
      tahunPelajaranHero: clamp(profile.tahunPelajaranHero, 100) || 'Tahun Pelajaran 2026/2027',
      alamatSingkat: clamp(profile.alamatSingkat, 250) || '-',
      alamatLengkap: clamp(profile.alamatLengkap, 500) || '-',
      jamLayananSingkat: clamp(profile.jamLayananSingkat, 200) || '-',
      jamLayananLengkap: clamp(profile.jamLayananLengkap, 250) || '-',
      whatsappTampil: clamp(profile.whatsappTampil, 50) || '-',
      whatsappInternasional: clamp(profile.whatsappInternasional, 50) || '-',
      email: clamp(profile.email, 150) || '-',
      kepsekNama: clamp(profile.kepsekNama, 150) || '-',
      kepsekJabatan: clamp(profile.kepsekJabatan, 150) || '-',
      kepsekFoto: clamp(normalizeImageUrl(profile.kepsekFoto), 1000),
      kepsekKutipan: clamp(profile.kepsekKutipan, 600),
      kepsekSambutan: (profile.kepsekSambutan || [])
        .map((s) => clamp(s, 1000))
        .filter(Boolean)
        .slice(0, 20),
      visi: clamp(profile.visi, 1000) || '-',
      misi: (profile.misi || [])
        .map((s) => clamp(s, 1000))
        .filter(Boolean)
        .slice(0, 20),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };
    await setDoc(doc(db, 'school_profile', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSpmbConfig(spmb: SpmbConfig): Promise<void> {
  const path = 'spmb_config/main';
  try {
    const uid = requireUid();
    const payload = {
      tahunAjaran: clamp(spmb.tahunAjaran, 100) || 'Tahun Ajaran 2026/2027',
      status: spmb.status === 'Tutup' ? 'Tutup' : 'Buka',
      ringkasan: clamp(spmb.ringkasan, 1000) || '-',
      googleFormUrl: clamp(spmb.googleFormUrl, 1000),
      gelombang: (spmb.gelombang || []).slice(0, 10).map((w) => ({
        nama: clamp(w.nama, 150) || '-',
        jadwal: clamp(w.jadwal, 100) || '-',
        status: clamp(w.status, 60) || '-',
        catatan: clamp(w.catatan, 300),
      })),
      syaratBerkas: (spmb.syaratBerkas || [])
        .map((s) => clamp(s, 1000))
        .filter(Boolean)
        .slice(0, 30),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };
    await setDoc(doc(db, 'spmb_config', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStat(item: SchoolStat): Promise<void> {
  const id = sanitizeDocId(item.id, 'stat');
  const path = `school_stats/${id}`;
  try {
    const uid = requireUid();
    await setDoc(doc(db, 'school_stats', id), {
      angka: clamp(item.angka, 30) || '0',
      label: clamp(item.label, 100) || '-',
      keterangan: clamp(item.keterangan, 300),
      order: Number(item.order) || 1,
      visibility: item.visibility === 'draft' ? 'draft' : 'public',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteStat(id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'stat');
  const path = `school_stats/${safeId}`;
  try {
    requireUid();
    await deleteDoc(doc(db, 'school_stats', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTeacher(item: TeacherProfile): Promise<void> {
  const id = sanitizeDocId(item.id, 'guru');
  const path = `teachers/${id}`;
  try {
    const uid = requireUid();
    await setDoc(doc(db, 'teachers', id), {
      nama: clamp(item.nama, 150) || '-',
      jabatan: clamp(item.jabatan, 150) || '-',
      kategori: clamp(item.kategori, 60) || 'Guru Kelas',
      pendidikan: clamp(item.pendidikan, 100),
      bio: clamp(item.bio, 600),
      foto: clamp(normalizeImageUrl(item.foto), 1000),
      order: Number(item.order) || 1,
      visibility: item.visibility === 'draft' ? 'draft' : 'public',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTeacher(id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'guru');
  const path = `teachers/${safeId}`;
  try {
    requireUid();
    await deleteDoc(doc(db, 'teachers', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveShowcaseItem(item: ShowcaseItem): Promise<void> {
  const id = sanitizeDocId(item.id, 'showcase');
  const path = `showcase_items/${id}`;
  try {
    const uid = requireUid();
    await setDoc(doc(db, 'showcase_items', id), {
      jenis: item.jenis === 'ekskul' ? 'ekskul' : 'fasilitas',
      nama: clamp(item.nama, 150) || '-',
      deskripsi: clamp(item.deskripsi, 600) || '-',
      ikon: clamp(item.ikon, 60) || 'book-open',
      order: Number(item.order) || 1,
      visibility: item.visibility === 'draft' ? 'draft' : 'public',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteShowcaseItem(id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'showcase');
  const path = `showcase_items/${safeId}`;
  try {
    requireUid();
    await deleteDoc(doc(db, 'showcase_items', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveNewsArticle(item: NewsArticle): Promise<void> {
  const id = sanitizeDocId(item.id, 'berita');
  const path = `news/${id}`;
  try {
    const uid = requireUid();
    await setDoc(doc(db, 'news', id), {
      judul: clamp(item.judul, 250) || '-',
      kategori: clamp(item.kategori, 60) || 'Kegiatan',
      tanggal: clamp(item.tanggal, 60) || '-',
      penulis: clamp(item.penulis, 120) || 'Tim Humas Sekolah',
      gambar: clamp(normalizeImageUrl(item.gambar), 1000),
      ringkasan: clamp(item.ringkasan, 600) || '-',
      konten: (item.konten || [])
        .map((p) => clamp(p, 1000))
        .filter(Boolean)
        .slice(0, 30),
      order: Number(item.order) || 1,
      visibility: item.visibility === 'draft' ? 'draft' : 'public',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNewsArticle(id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'berita');
  const path = `news/${safeId}`;
  try {
    requireUid();
    await deleteDoc(doc(db, 'news', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAnnouncement(item: Announcement): Promise<void> {
  const id = sanitizeDocId(item.id, 'pengumuman');
  const path = `announcements/${id}`;
  try {
    const uid = requireUid();
    await setDoc(doc(db, 'announcements', id), {
      judul: clamp(item.judul, 250) || '-',
      tanggal: clamp(item.tanggal, 60) || '-',
      prioritas: item.prioritas === 'Penting' ? 'Penting' : 'Biasa',
      nomorSurat: clamp(item.nomorSurat, 100),
      ringkasan: clamp(item.ringkasan, 1000) || '-',
      lampiranUrl: clamp(item.lampiranUrl, 1000),
      lampiranLabel: clamp(item.lampiranLabel, 150),
      order: Number(item.order) || 1,
      visibility: item.visibility === 'draft' ? 'draft' : 'public',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'pengumuman');
  const path = `announcements/${safeId}`;
  try {
    requireUid();
    await deleteDoc(doc(db, 'announcements', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAgendaItem(item: AgendaItem): Promise<void> {
  const id = sanitizeDocId(item.id, 'agenda');
  const path = `agenda/${id}`;
  try {
    const uid = requireUid();
    await setDoc(doc(db, 'agenda', id), {
      tanggal: clamp(item.tanggal, 20) || '01',
      bulan: clamp(item.bulan, 40) || 'Jan 2027',
      namaKegiatan: clamp(item.namaKegiatan, 200) || '-',
      waktu: clamp(item.waktu, 100) || '-',
      tempat: clamp(item.tempat, 150) || '-',
      keterangan: clamp(item.keterangan, 600),
      order: Number(item.order) || 1,
      visibility: item.visibility === 'draft' ? 'draft' : 'public',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAgendaItem(id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'agenda');
  const path = `agenda/${safeId}`;
  try {
    requireUid();
    await deleteDoc(doc(db, 'agenda', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedAllDefaultsToFirestore(): Promise<void> {
  const path = 'batch_seed';
  try {
    const uid = requireUid();
    const batch = writeBatch(db);

    batch.set(doc(db, 'school_profile', 'main'), {
      ...DEFAULT_SCHOOL_PROFILE,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });

    batch.set(doc(db, 'spmb_config', 'main'), {
      ...DEFAULT_SPMB,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });

    DEFAULT_STATS.forEach((s) => {
      const { id, ...rest } = s;
      batch.set(doc(collection(db, 'school_stats'), id), {
        ...rest,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    });

    DEFAULT_TEACHERS.forEach((t) => {
      const { id, ...rest } = t;
      batch.set(doc(collection(db, 'teachers'), id), {
        ...rest,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    });

    DEFAULT_SHOWCASE.forEach((item) => {
      const { id, ...rest } = item;
      batch.set(doc(collection(db, 'showcase_items'), id), {
        ...rest,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    });

    DEFAULT_NEWS.forEach((n) => {
      const { id, ...rest } = n;
      batch.set(doc(collection(db, 'news'), id), {
        ...rest,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    });

    DEFAULT_ANNOUNCEMENTS.forEach((a) => {
      const { id, ...rest } = a;
      batch.set(doc(collection(db, 'announcements'), id), {
        ...rest,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    });

    DEFAULT_AGENDA.forEach((ag) => {
      const { id, ...rest } = ag;
      batch.set(doc(collection(db, 'agenda'), id), {
        ...rest,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
