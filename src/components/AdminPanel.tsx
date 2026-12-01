import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  LogIn,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  AgendaItem,
  Announcement,
  NewsArticle,
  SchoolProfile,
  SchoolStat,
  ShowcaseItem,
  SpmbConfig,
  SpmbWave,
  TeacherProfile,
} from '../types';
import {
  deleteAgendaItem,
  deleteAnnouncement,
  deleteNewsArticle,
  deleteShowcaseItem,
  deleteStat,
  deleteTeacher,
  saveAgendaItem,
  saveAnnouncement,
  saveNewsArticle,
  saveSchoolProfile,
  saveShowcaseItem,
  saveSpmbConfig,
  saveStat,
  saveTeacher,
  seedAllDefaultsToFirestore,
} from '../services/firestoreService';
import { SHOWCASE_ICON_OPTIONS } from './ShowcaseIcon';

type AdminTab =
  | 'profil'
  | 'statistik'
  | 'guru'
  | 'showcase'
  | 'berita'
  | 'pengumuman'
  | 'agenda'
  | 'spmb';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  hasFirestoreProfile: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  authError: string;
  profile: SchoolProfile;
  stats: SchoolStat[];
  teachers: TeacherProfile[];
  showcaseItems: ShowcaseItem[];
  news: NewsArticle[];
  announcements: Announcement[];
  agenda: AgendaItem[];
  spmb: SpmbConfig;
}

export function AdminPanel({
  isOpen,
  onClose,
  user,
  isAdmin,
  authLoading,
  hasFirestoreProfile,
  onSignIn,
  onSignOut,
  authError,
  profile,
  stats,
  teachers,
  showcaseItems,
  news,
  announcements,
  agenda,
  spmb,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('profil');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Profil form state
  const [profileForm, setProfileForm] = useState<SchoolProfile>(profile);
  const [sambutanText, setSambutanText] = useState(profile.kepsekSambutan.join('\n\n'));
  const [misiText, setMisiText] = useState(profile.misi.join('\n'));

  // SPMB form state
  const [spmbForm, setSpmbForm] = useState<SpmbConfig>(spmb);
  const [syaratText, setSyaratText] = useState(spmb.syaratBerkas.join('\n'));

  // Selected item editors
  const [statForm, setStatForm] = useState<SchoolStat | null>(null);
  const [teacherForm, setTeacherForm] = useState<TeacherProfile | null>(null);
  const [showcaseForm, setShowcaseForm] = useState<ShowcaseItem | null>(null);
  const [newsForm, setNewsForm] = useState<(NewsArticle & { kontenText: string }) | null>(null);
  const [announcementForm, setAnnouncementForm] = useState<Announcement | null>(null);
  const [agendaForm, setAgendaForm] = useState<AgendaItem | null>(null);

  useEffect(() => {
    setProfileForm(profile);
    setSambutanText(profile.kepsekSambutan.join('\n\n'));
    setMisiText(profile.misi.join('\n'));
  }, [profile]);

  useEffect(() => {
    setSpmbForm(spmb);
    setSyaratText(spmb.syaratBerkas.join('\n'));
  }, [spmb]);

  if (!isOpen) return null;

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((prev) => (prev?.text === text ? null : prev));
      }, 4000);
    }
  };

  const runAction = async (fn: () => Promise<void>, successMessage: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await fn();
      showToast('success', successMessage);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan perubahan.';
      showToast('error', msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(
      () =>
        saveSchoolProfile({
          ...profileForm,
          kepsekSambutan: sambutanText
            .split(/\n+/)
            .map((s) => s.trim())
            .filter(Boolean),
          misi: misiText
            .split(/\n+/)
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      'Profil sekolah, NPSN, dan halaman depan berhasil disimpan ke Firebase.'
    );
  };

  const handleSaveSpmb = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(
      () =>
        saveSpmbConfig({
          ...spmbForm,
          syaratBerkas: syaratText
            .split(/\n+/)
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      'Pengaturan SPMB / PPDB berhasil disimpan ke Firebase.'
    );
  };

  const handleSeedDefaults = async () => {
    await runAction(
      () => seedAllDefaultsToFirestore(),
      'Seluruh data awal sekolah berhasil disalin ke database Firebase. Sekarang Anda bebas mengedit bagian mana saja.'
    );
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'profil', label: 'Identitas & Hero' },
    { id: 'statistik', label: 'Statistik' },
    { id: 'guru', label: 'Guru & Tendik' },
    { id: 'showcase', label: 'Fasilitas & Ekskul' },
    { id: 'berita', label: 'Berita' },
    { id: 'pengumuman', label: 'Pengumuman' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'spmb', label: 'SPMB / PPDB' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panel Admin Website Sekolah"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink/60 backdrop-blur-[2px]"
    >
      <div className="bg-canvas border border-hairline rounded-xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-hairline bg-surface flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-forest text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-ink leading-tight">
                Panel Admin SDN 1 Selabintana
              </h2>
              <p className="text-xs text-muted">
                {user
                  ? `Masuk sebagai ${user.email}`
                  : 'Kelola isi website langsung dari browser tanpa spreadsheet'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-hairline bg-canvas text-xs font-semibold text-ink hover:bg-limestone transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel admin"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-hairline bg-canvas text-muted hover:text-ink hover:bg-limestone transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {authLoading ? (
            <div className="py-12 text-center text-sm text-muted">Memeriksa sesi login...</div>
          ) : !user ? (
            <div className="max-w-md mx-auto py-8 text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-forest-soft text-forest flex items-center justify-center mx-auto">
                <LogIn className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink mb-2">
                  Login Admin Sekolah
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  Masuk menggunakan akun Google admin sekolah yang terdaftar untuk mengubah NPSN, foto gedung, profil guru, berita, pengumuman, agenda, dan info SPMB secara langsung.
                </p>
              </div>
              {authError && (
                <div className="p-3 rounded-lg bg-ochre-soft border border-ochre/30 text-xs text-ochre text-left">
                  {authError}
                </div>
              )}
              <button
                type="button"
                onClick={onSignIn}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk dengan Akun Google Admin</span>
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto py-8 text-center space-y-4">
              <AlertCircle className="w-10 h-10 text-ochre mx-auto" />
              <h3 className="font-display text-xl font-semibold text-ink">
                Akses Edit Tidak Diizinkan
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Akun <strong>{user.email}</strong> tidak terdaftar sebagai Admin SDN 1 Selabintana. Silakan keluar dan masuk menggunakan akun Google admin resmi sekolah.
              </p>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Ganti Akun Google</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Seed banner when DB does not have school_profile/main yet */}
              {!hasFirestoreProfile && (
                <div className="p-4 rounded-xl bg-limestone border border-forest/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-ink">
                      Database Firebase masih kosong
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      Klik tombol di sebelah kanan untuk menyalin semua contoh data awal sekolah ke Firebase dalam 1 klik, lalu Anda tinggal mengeditnya.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSeedDefaults}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-forest text-white text-xs sm:text-sm font-semibold hover:bg-forest-hover disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <Database className="w-4 h-4" />
                    <span>Simpan Data Awal ke Firebase</span>
                  </button>
                </div>
              )}

              {/* Feedback Toast */}
              {feedback && (
                <div
                  className={`p-3.5 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
                    feedback.type === 'success'
                      ? 'bg-forest-soft border-forest/30 text-forest'
                      : 'bg-ochre-soft border-ochre/30 text-ochre'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* Tabs */}
              <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-surface border border-hairline">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setConfirmDeleteId(null);
                    }}
                    className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-canvas text-ink font-semibold shadow-sm'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: PROFIL & HERO */}
              {activeTab === 'profil' && (
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="p-4 rounded-lg bg-surface border border-hairline text-xs text-muted">
                    Untuk foto sekolah &amp; kepala sekolah, Anda bisa menempelkan link gambar langsung atau link berbagi Google Drive (pastikan akses file Drive diatur ke <em>Siapa saja yang memiliki link</em>).
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">Nama Sekolah</label>
                      <input
                        type="text"
                        required
                        value={profileForm.nama}
                        onChange={(e) => setProfileForm({ ...profileForm, nama: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">NPSN Sekolah</label>
                      <input
                        type="text"
                        required
                        value={profileForm.npsn}
                        onChange={(e) => setProfileForm({ ...profileForm, npsn: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Lokasi Kicker (sebelah NPSN)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.lokasiKicker}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, lokasiKicker: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Tahun Pelajaran (di bawah foto)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.tahunPelajaranHero}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, tahunPelajaranHero: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Judul Besar Halaman Depan
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.judulHero}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, judulHero: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Deskripsi Singkat Beranda
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={profileForm.deskripsiHero}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, deskripsiHero: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Link Foto Gedung Sekolah
                      </label>
                      <input
                        type="text"
                        value={profileForm.fotoSekolah}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, fotoSekolah: e.target.value })
                        }
                        placeholder="https://drive.google.com/file/d/.../view"
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Keterangan Foto Sekolah
                      </label>
                      <input
                        type="text"
                        value={profileForm.keteranganFotoSekolah}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            keteranganFotoSekolah: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                  </div>

                  <hr className="border-hairline" />
                  <h4 className="font-semibold text-sm text-ink">Kontak &amp; Layanan</h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Alamat Singkat (Hero)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.alamatSingkat}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, alamatSingkat: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">Email Resmi</label>
                      <input
                        type="email"
                        required
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Alamat Lengkap
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.alamatLengkap}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, alamatLengkap: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        WhatsApp Tampil (cth: 0812-2345-6789)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.whatsappTampil}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, whatsappTampil: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        WhatsApp Internasional (cth: 6281223456789)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.whatsappInternasional}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            whatsappInternasional: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Jam Layanan Singkat (Hero)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.jamLayananSingkat}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, jamLayananSingkat: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Jam Layanan Lengkap (Kontak)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.jamLayananLengkap}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, jamLayananLengkap: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                  </div>

                  <hr className="border-hairline" />
                  <h4 className="font-semibold text-sm text-ink">
                    Kepala Sekolah, Visi &amp; Misi
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Nama Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.kepsekNama}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, kepsekNama: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Jabatan Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.kepsekJabatan}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, kepsekJabatan: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Link Foto Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        value={profileForm.kepsekFoto}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, kepsekFoto: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Kutipan Kepala Sekolah
                      </label>
                      <textarea
                        rows={2}
                        value={profileForm.kepsekKutipan}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, kepsekKutipan: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Sambutan Kepala Sekolah (pisahkan paragraf dengan Enter)
                      </label>
                      <textarea
                        rows={4}
                        value={sambutanText}
                        onChange={(e) => setSambutanText(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">Visi Sekolah</label>
                      <textarea
                        rows={2}
                        required
                        value={profileForm.visi}
                        onChange={(e) => setProfileForm({ ...profileForm, visi: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Misi Sekolah (satu poin per baris)
                      </label>
                      <textarea
                        rows={4}
                        value={misiText}
                        onChange={(e) => setMisiText(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm text-ink"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      <span>{busy ? 'Menyimpan...' : 'Simpan Perubahan Profil'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: STATISTIK */}
              {activeTab === 'statistik' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">Kartu Statistik Beranda</h4>
                    <button
                      type="button"
                      onClick={() =>
                        setStatForm({
                          id: `stat-${Date.now()}`,
                          angka: '',
                          label: '',
                          keterangan: '',
                          order: stats.length + 1,
                          visibility: 'public',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-hover"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Statistik</span>
                    </button>
                  </div>

                  {statForm && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await runAction(() => saveStat(statForm), 'Statistik berhasil disimpan.');
                        setStatForm(null);
                      }}
                      className="p-4 rounded-xl bg-surface border border-hairline space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Angka (cth: 348 atau A)"
                          value={statForm.angka}
                          onChange={(e) => setStatForm({ ...statForm, angka: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Label (cth: Siswa Aktif)"
                          value={statForm.label}
                          onChange={(e) => setStatForm({ ...statForm, label: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Urutan"
                          value={statForm.order}
                          onChange={(e) =>
                            setStatForm({ ...statForm, order: Number(e.target.value) || 1 })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Keterangan singkat"
                        value={statForm.keterangan}
                        onChange={(e) => setStatForm({ ...statForm, keterangan: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setStatForm(null)}
                          className="px-3.5 py-2 rounded-lg border border-hairline text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-lg bg-forest text-white text-xs font-semibold"
                        >
                          Simpan
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-hairline border border-hairline rounded-xl">
                    {stats.map((s) => (
                      <div
                        key={s.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm text-ink">
                            {s.angka} — {s.label}
                          </p>
                          <p className="text-xs text-muted">{s.keterangan}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setStatForm(s)}
                            className="px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold hover:bg-surface"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === s.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                runAction(() => deleteStat(s.id), 'Statistik dihapus.')
                              }
                              className="px-3 py-1.5 rounded-lg bg-ochre text-white text-xs font-semibold"
                            >
                              Konfirmasi Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(s.id)}
                              className="p-1.5 rounded-lg border border-hairline text-muted hover:text-ochre"
                              aria-label="Hapus statistik"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: GURU & TENDIK */}
              {activeTab === 'guru' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">
                      Daftar Guru &amp; Tenaga Kependidikan
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        setTeacherForm({
                          id: `guru-${Date.now()}`,
                          nama: '',
                          jabatan: '',
                          kategori: 'Guru Kelas',
                          pendidikan: '',
                          bio: '',
                          foto: '',
                          order: teachers.length + 1,
                          visibility: 'public',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-hover"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Guru / Tendik</span>
                    </button>
                  </div>

                  {teacherForm && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await runAction(
                          () => saveTeacher(teacherForm),
                          'Data guru / tendik berhasil disimpan.'
                        );
                        setTeacherForm(null);
                      }}
                      className="p-4 rounded-xl bg-surface border border-hairline space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Nama lengkap & gelar"
                          value={teacherForm.nama}
                          onChange={(e) => setTeacherForm({ ...teacherForm, nama: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Jabatan / Mapel (cth: Guru Kelas I)"
                          value={teacherForm.jabatan}
                          onChange={(e) =>
                            setTeacherForm({ ...teacherForm, jabatan: e.target.value })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <select
                          value={teacherForm.kategori}
                          onChange={(e) =>
                            setTeacherForm({ ...teacherForm, kategori: e.target.value })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        >
                          <option value="Guru Kelas">Guru Kelas</option>
                          <option value="Guru Mapel">Guru Mapel</option>
                          <option value="Tendik">Tendik</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Pendidikan (cth: S1 PGSD)"
                          value={teacherForm.pendidikan}
                          onChange={(e) =>
                            setTeacherForm({ ...teacherForm, pendidikan: e.target.value })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Link Foto (Google Drive atau URL gambar)"
                          value={teacherForm.foto}
                          onChange={(e) => setTeacherForm({ ...teacherForm, foto: e.target.value })}
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <textarea
                          rows={2}
                          placeholder="Biodata singkat"
                          value={teacherForm.bio}
                          onChange={(e) => setTeacherForm({ ...teacherForm, bio: e.target.value })}
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <select
                          value={teacherForm.visibility}
                          onChange={(e) =>
                            setTeacherForm({
                              ...teacherForm,
                              visibility: e.target.value === 'draft' ? 'draft' : 'public',
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        >
                          <option value="public">Tampil di Website</option>
                          <option value="draft">Sembunyikan (Draft)</option>
                        </select>
                        <input
                          type="number"
                          placeholder="Urutan tampil"
                          value={teacherForm.order}
                          onChange={(e) =>
                            setTeacherForm({ ...teacherForm, order: Number(e.target.value) || 1 })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setTeacherForm(null)}
                          className="px-3.5 py-2 rounded-lg border border-hairline text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-lg bg-forest text-white text-xs font-semibold"
                        >
                          Simpan
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-hairline border border-hairline rounded-xl">
                    {teachers.map((t) => (
                      <div
                        key={t.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm text-ink">
                            {t.nama}{' '}
                            {t.visibility === 'draft' && (
                              <span className="text-xs text-ochre font-normal">(Draft)</span>
                            )}
                          </p>
                          <p className="text-xs text-muted">
                            {t.kategori} · {t.jabatan}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setTeacherForm(t)}
                            className="px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold hover:bg-surface"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === t.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                runAction(() => deleteTeacher(t.id), 'Data guru dihapus.')
                              }
                              className="px-3 py-1.5 rounded-lg bg-ochre text-white text-xs font-semibold"
                            >
                              Konfirmasi Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(t.id)}
                              className="p-1.5 rounded-lg border border-hairline text-muted hover:text-ochre"
                              aria-label="Hapus guru"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: FASILITAS & EKSKUL */}
              {activeTab === 'showcase' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">
                      Fasilitas Sekolah &amp; Ekstrakurikuler
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        setShowcaseForm({
                          id: `item-${Date.now()}`,
                          jenis: 'fasilitas',
                          nama: '',
                          deskripsi: '',
                          ikon: 'book-open',
                          order: showcaseItems.length + 1,
                          visibility: 'public',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-hover"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Item</span>
                    </button>
                  </div>

                  {showcaseForm && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await runAction(
                          () => saveShowcaseItem(showcaseForm),
                          'Item fasilitas/ekskul berhasil disimpan.'
                        );
                        setShowcaseForm(null);
                      }}
                      className="p-4 rounded-xl bg-surface border border-hairline space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={showcaseForm.jenis}
                          onChange={(e) =>
                            setShowcaseForm({
                              ...showcaseForm,
                              jenis: e.target.value === 'ekskul' ? 'ekskul' : 'fasilitas',
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        >
                          <option value="fasilitas">Fasilitas Sekolah</option>
                          <option value="ekskul">Ekstrakurikuler</option>
                        </select>
                        <input
                          type="text"
                          required
                          placeholder="Nama fasilitas / ekskul"
                          value={showcaseForm.nama}
                          onChange={(e) =>
                            setShowcaseForm({ ...showcaseForm, nama: e.target.value })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <select
                          value={showcaseForm.ikon}
                          onChange={(e) =>
                            setShowcaseForm({ ...showcaseForm, ikon: e.target.value })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        >
                          {SHOWCASE_ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              Ikon: {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        required
                        placeholder="Deskripsi singkat"
                        value={showcaseForm.deskripsi}
                        onChange={(e) =>
                          setShowcaseForm({ ...showcaseForm, deskripsi: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowcaseForm(null)}
                          className="px-3.5 py-2 rounded-lg border border-hairline text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-lg bg-forest text-white text-xs font-semibold"
                        >
                          Simpan
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-hairline border border-hairline rounded-xl">
                    {showcaseItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm text-ink">{item.nama}</p>
                          <p className="text-xs text-muted">
                            {item.jenis === 'fasilitas' ? 'Fasilitas' : 'Ekstrakurikuler'} ·{' '}
                            {item.deskripsi}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setShowcaseForm(item)}
                            className="px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold hover:bg-surface"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  () => deleteShowcaseItem(item.id),
                                  'Item berhasil dihapus.'
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-ochre text-white text-xs font-semibold"
                            >
                              Konfirmasi Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg border border-hairline text-muted hover:text-ochre"
                              aria-label="Hapus item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: BERITA */}
              {activeTab === 'berita' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">Daftar Berita Sekolah</h4>
                    <button
                      type="button"
                      onClick={() =>
                        setNewsForm({
                          id: `berita-${Date.now()}`,
                          judul: '',
                          kategori: 'Kegiatan',
                          tanggal: '',
                          penulis: 'Tim Humas Sekolah',
                          gambar: '',
                          ringkasan: '',
                          konten: [],
                          kontenText: '',
                          order: news.length + 1,
                          visibility: 'public',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-hover"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tulis Berita Baru</span>
                    </button>
                  </div>

                  {newsForm && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const { kontenText, ...rest } = newsForm;
                        await runAction(
                          () =>
                            saveNewsArticle({
                              ...rest,
                              konten: kontenText
                                .split(/\n+/)
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }),
                          'Berita berhasil disimpan.'
                        );
                        setNewsForm(null);
                      }}
                      className="p-4 rounded-xl bg-surface border border-hairline space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Judul Berita"
                          value={newsForm.judul}
                          onChange={(e) => setNewsForm({ ...newsForm, judul: e.target.value })}
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Kategori (cth: Kegiatan, Prestasi, Literasi)"
                          value={newsForm.kategori}
                          onChange={(e) => setNewsForm({ ...newsForm, kategori: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Tanggal (cth: 24 November 2026)"
                          value={newsForm.tanggal}
                          onChange={(e) => setNewsForm({ ...newsForm, tanggal: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Penulis"
                          value={newsForm.penulis}
                          onChange={(e) => setNewsForm({ ...newsForm, penulis: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <select
                          value={newsForm.visibility}
                          onChange={(e) =>
                            setNewsForm({
                              ...newsForm,
                              visibility: e.target.value === 'draft' ? 'draft' : 'public',
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        >
                          <option value="public">Tampil di Website</option>
                          <option value="draft">Sembunyikan (Draft)</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Link Foto Berita (Google Drive atau URL gambar)"
                          value={newsForm.gambar}
                          onChange={(e) => setNewsForm({ ...newsForm, gambar: e.target.value })}
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <textarea
                          rows={2}
                          required
                          placeholder="Ringkasan singkat (tampil di kartu berita)"
                          value={newsForm.ringkasan}
                          onChange={(e) => setNewsForm({ ...newsForm, ringkasan: e.target.value })}
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <textarea
                          rows={4}
                          placeholder="Isi lengkap berita (pisahkan paragraf dengan Enter)"
                          value={newsForm.kontenText}
                          onChange={(e) => setNewsForm({ ...newsForm, kontenText: e.target.value })}
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setNewsForm(null)}
                          className="px-3.5 py-2 rounded-lg border border-hairline text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-lg bg-forest text-white text-xs font-semibold"
                        >
                          Simpan Berita
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-hairline border border-hairline rounded-xl">
                    {news.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm text-ink">
                            {item.judul}{' '}
                            {item.visibility === 'draft' && (
                              <span className="text-xs text-ochre font-normal">(Draft)</span>
                            )}
                          </p>
                          <p className="text-xs text-muted">
                            {item.kategori} · {item.tanggal}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setNewsForm({ ...item, kontenText: item.konten.join('\n\n') })
                            }
                            className="px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold hover:bg-surface"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                runAction(() => deleteNewsArticle(item.id), 'Berita dihapus.')
                              }
                              className="px-3 py-1.5 rounded-lg bg-ochre text-white text-xs font-semibold"
                            >
                              Konfirmasi Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg border border-hairline text-muted hover:text-ochre"
                              aria-label="Hapus berita"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: PENGUMUMAN */}
              {activeTab === 'pengumuman' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">Papan Pengumuman Sekolah</h4>
                    <button
                      type="button"
                      onClick={() =>
                        setAnnouncementForm({
                          id: `peng-${Date.now()}`,
                          judul: '',
                          tanggal: '',
                          prioritas: 'Biasa',
                          nomorSurat: '',
                          ringkasan: '',
                          lampiranUrl: '',
                          lampiranLabel: '',
                          order: announcements.length + 1,
                          visibility: 'public',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-hover"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Pengumuman</span>
                    </button>
                  </div>

                  {announcementForm && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await runAction(
                          () => saveAnnouncement(announcementForm),
                          'Pengumuman berhasil disimpan.'
                        );
                        setAnnouncementForm(null);
                      }}
                      className="p-4 rounded-xl bg-surface border border-hairline space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Judul Pengumuman"
                          value={announcementForm.judul}
                          onChange={(e) =>
                            setAnnouncementForm({ ...announcementForm, judul: e.target.value })
                          }
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Tanggal (cth: 24 November 2026)"
                          value={announcementForm.tanggal}
                          onChange={(e) =>
                            setAnnouncementForm({ ...announcementForm, tanggal: e.target.value })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <select
                          value={announcementForm.prioritas}
                          onChange={(e) =>
                            setAnnouncementForm({
                              ...announcementForm,
                              prioritas: e.target.value === 'Penting' ? 'Penting' : 'Biasa',
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        >
                          <option value="Penting">Prioritas: Penting</option>
                          <option value="Biasa">Prioritas: Biasa</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Nomor Surat (opsional)"
                          value={announcementForm.nomorSurat}
                          onChange={(e) =>
                            setAnnouncementForm({
                              ...announcementForm,
                              nomorSurat: e.target.value,
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <select
                          value={announcementForm.visibility}
                          onChange={(e) =>
                            setAnnouncementForm({
                              ...announcementForm,
                              visibility: e.target.value === 'draft' ? 'draft' : 'public',
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        >
                          <option value="public">Tampil di Website</option>
                          <option value="draft">Sembunyikan (Draft)</option>
                        </select>
                        <textarea
                          rows={3}
                          required
                          placeholder="Isi ringkasan pengumuman"
                          value={announcementForm.ringkasan}
                          onChange={(e) =>
                            setAnnouncementForm({ ...announcementForm, ringkasan: e.target.value })
                          }
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Link Lampiran PDF / Drive (opsional, atau #spmb)"
                          value={announcementForm.lampiranUrl}
                          onChange={(e) =>
                            setAnnouncementForm({
                              ...announcementForm,
                              lampiranUrl: e.target.value,
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Label Tombol Lampiran (opsional)"
                          value={announcementForm.lampiranLabel}
                          onChange={(e) =>
                            setAnnouncementForm({
                              ...announcementForm,
                              lampiranLabel: e.target.value,
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAnnouncementForm(null)}
                          className="px-3.5 py-2 rounded-lg border border-hairline text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-lg bg-forest text-white text-xs font-semibold"
                        >
                          Simpan Pengumuman
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-hairline border border-hairline rounded-xl">
                    {announcements.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm text-ink">
                            [{item.prioritas}] {item.judul}
                          </p>
                          <p className="text-xs text-muted">
                            {item.tanggal} · No. {item.nomorSurat || '-'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setAnnouncementForm(item)}
                            className="px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold hover:bg-surface"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  () => deleteAnnouncement(item.id),
                                  'Pengumuman dihapus.'
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-ochre text-white text-xs font-semibold"
                            >
                              Konfirmasi Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg border border-hairline text-muted hover:text-ochre"
                              aria-label="Hapus pengumuman"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 7: AGENDA */}
              {activeTab === 'agenda' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">Agenda Kegiatan Sekolah</h4>
                    <button
                      type="button"
                      onClick={() =>
                        setAgendaForm({
                          id: `agenda-${Date.now()}`,
                          tanggal: '',
                          bulan: '',
                          namaKegiatan: '',
                          waktu: '',
                          tempat: '',
                          keterangan: '',
                          order: agenda.length + 1,
                          visibility: 'public',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-hover"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Agenda</span>
                    </button>
                  </div>

                  {agendaForm && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await runAction(() => saveAgendaItem(agendaForm), 'Agenda disimpan.');
                        setAgendaForm(null);
                      }}
                      className="p-4 rounded-xl bg-surface border border-hairline space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Tanggal angka (cth: 25)"
                          value={agendaForm.tanggal}
                          onChange={(e) =>
                            setAgendaForm({ ...agendaForm, tanggal: e.target.value })
                          }
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Bulan & Tahun (cth: Nov 2026)"
                          value={agendaForm.bulan}
                          onChange={(e) => setAgendaForm({ ...agendaForm, bulan: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Nama Kegiatan"
                          value={agendaForm.namaKegiatan}
                          onChange={(e) =>
                            setAgendaForm({ ...agendaForm, namaKegiatan: e.target.value })
                          }
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Waktu (cth: 07.30 – 11.30 WIB)"
                          value={agendaForm.waktu}
                          onChange={(e) => setAgendaForm({ ...agendaForm, waktu: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Tempat Kegiatan"
                          value={agendaForm.tempat}
                          onChange={(e) => setAgendaForm({ ...agendaForm, tempat: e.target.value })}
                          className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                        <textarea
                          rows={2}
                          placeholder="Keterangan singkat"
                          value={agendaForm.keterangan}
                          onChange={(e) =>
                            setAgendaForm({ ...agendaForm, keterangan: e.target.value })
                          }
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-hairline bg-canvas text-sm"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAgendaForm(null)}
                          className="px-3.5 py-2 rounded-lg border border-hairline text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-lg bg-forest text-white text-xs font-semibold"
                        >
                          Simpan Agenda
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-hairline border border-hairline rounded-xl">
                    {agenda.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm text-ink">
                            {item.tanggal} {item.bulan} — {item.namaKegiatan}
                          </p>
                          <p className="text-xs text-muted">
                            {item.waktu} · {item.tempat}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setAgendaForm(item)}
                            className="px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold hover:bg-surface"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() =>
                                runAction(() => deleteAgendaItem(item.id), 'Agenda dihapus.')
                              }
                              className="px-3 py-1.5 rounded-lg bg-ochre text-white text-xs font-semibold"
                            >
                              Konfirmasi Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg border border-hairline text-muted hover:text-ochre"
                              aria-label="Hapus agenda"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 8: SPMB / PPDB */}
              {activeTab === 'spmb' && (
                <form onSubmit={handleSaveSpmb} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Tahun Ajaran
                      </label>
                      <input
                        type="text"
                        required
                        value={spmbForm.tahunAjaran}
                        onChange={(e) =>
                          setSpmbForm({ ...spmbForm, tahunAjaran: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Status Pendaftaran
                      </label>
                      <select
                        value={spmbForm.status}
                        onChange={(e) =>
                          setSpmbForm({
                            ...spmbForm,
                            status: e.target.value === 'Tutup' ? 'Tutup' : 'Buka',
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm"
                      >
                        <option value="Buka">Buka (Pendaftaran Dibuka)</option>
                        <option value="Tutup">Tutup (Pendaftaran Ditutup)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Link Google Form Pendaftaran
                      </label>
                      <input
                        type="text"
                        value={spmbForm.googleFormUrl}
                        onChange={(e) =>
                          setSpmbForm({ ...spmbForm, googleFormUrl: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Ringkasan Informasi SPMB
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={spmbForm.ringkasan}
                        onChange={(e) => setSpmbForm({ ...spmbForm, ringkasan: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-ink">
                        Jadwal Gelombang &amp; Tahapan
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setSpmbForm({
                            ...spmbForm,
                            gelombang: [
                              ...spmbForm.gelombang,
                              { nama: '', jadwal: '', status: 'Terjadwal', catatan: '' },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-forest hover:underline"
                      >
                        + Tambah Gelombang
                      </button>
                    </div>
                    {spmbForm.gelombang.map((wave: SpmbWave, idx: number) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg bg-surface border border-hairline space-y-2"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Nama Gelombang"
                            value={wave.nama}
                            onChange={(e) => {
                              const next = [...spmbForm.gelombang];
                              next[idx] = { ...wave, nama: e.target.value };
                              setSpmbForm({ ...spmbForm, gelombang: next });
                            }}
                            className="px-3 py-1.5 rounded border border-hairline bg-canvas text-xs sm:text-sm"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Jadwal (cth: 2 – 14 Juni 2026)"
                            value={wave.jadwal}
                            onChange={(e) => {
                              const next = [...spmbForm.gelombang];
                              next[idx] = { ...wave, jadwal: e.target.value };
                              setSpmbForm({ ...spmbForm, gelombang: next });
                            }}
                            className="px-3 py-1.5 rounded border border-hairline bg-canvas text-xs sm:text-sm"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              required
                              placeholder="Status"
                              value={wave.status}
                              onChange={(e) => {
                                const next = [...spmbForm.gelombang];
                                next[idx] = { ...wave, status: e.target.value };
                                setSpmbForm({ ...spmbForm, gelombang: next });
                              }}
                              className="flex-1 px-3 py-1.5 rounded border border-hairline bg-canvas text-xs sm:text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = spmbForm.gelombang.filter((_, i) => i !== idx);
                                setSpmbForm({ ...spmbForm, gelombang: next });
                              }}
                              className="p-1.5 rounded border border-hairline text-muted hover:text-ochre"
                              aria-label="Hapus gelombang"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <input
                          type="text"
                          placeholder="Catatan singkat"
                          value={wave.catatan}
                          onChange={(e) => {
                            const next = [...spmbForm.gelombang];
                            next[idx] = { ...wave, catatan: e.target.value };
                            setSpmbForm({ ...spmbForm, gelombang: next });
                          }}
                          className="w-full px-3 py-1.5 rounded border border-hairline bg-canvas text-xs sm:text-sm"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Persyaratan Berkas (satu syarat per baris)
                    </label>
                    <textarea
                      rows={5}
                      value={syaratText}
                      onChange={(e) => setSyaratText(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-hairline bg-surface text-sm"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      <span>{busy ? 'Menyimpan...' : 'Simpan Pengaturan SPMB'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
