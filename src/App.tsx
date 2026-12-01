import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FilePenLine,
  FileSearch,
  Image as ImageIcon,
  Info,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Newspaper,
  Paperclip,
  School,
  Search,
  Send,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './firebase';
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
} from './data/defaultData';
import {
  AgendaItem,
  Announcement,
  NewsArticle,
  SchoolProfile,
  SchoolStat,
  ShowcaseItem,
  SpmbConfig,
  TeacherProfile,
} from './types';
import { ShowcaseIcon } from './components/ShowcaseIcon';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  // Firebase auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Live Firestore data (with local defaults until populated)
  const [hasFirestoreProfile, setHasFirestoreProfile] = useState(false);
  const [profile, setProfile] = useState<SchoolProfile>(DEFAULT_SCHOOL_PROFILE);
  const [stats, setStats] = useState<SchoolStat[]>(DEFAULT_STATS);
  const [teachers, setTeachers] = useState<TeacherProfile[]>(DEFAULT_TEACHERS);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseItem[]>(DEFAULT_SHOWCASE);
  const [news, setNews] = useState<NewsArticle[]>(DEFAULT_NEWS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(DEFAULT_ANNOUNCEMENTS);
  const [agenda, setAgenda] = useState<AgendaItem[]>(DEFAULT_AGENDA);
  const [spmb, setSpmb] = useState<SpmbConfig>(DEFAULT_SPMB);

  // Public UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTeacherCategory, setActiveTeacherCategory] = useState('Semua');
  const [activeProfileTab, setActiveProfileTab] = useState<'fasilitas' | 'ekskul'>('fasilitas');
  const [activeNewsCategory, setActiveNewsCategory] = useState('Semua');
  const [newsSearchQuery, setNewsSearchQuery] = useState('');

  // Modals
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [selectedAttachment, setSelectedAttachment] = useState<Announcement | null>(null);
  const [spmbModalOpen, setSpmbModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  // Broken image tracking
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [waCopied, setWaCopied] = useState(false);

  // SPMB form state
  const [spmbChildName, setSpmbChildName] = useState('');
  const [spmbBirthDate, setSpmbBirthDate] = useState('');
  const [spmbPathway, setSpmbPathway] = useState('Zonasi / Domisili');
  const [spmbParentName, setSpmbParentName] = useState('');
  const [spmbParentWa, setSpmbParentWa] = useState('');
  const [spmbAddress, setSpmbAddress] = useState('');
  const [spmbWaUrl, setSpmbWaUrl] = useState('');

  if (fatalError) {
    throw fatalError;
  }

  // Test Firestore connection once on mount
  useEffect(() => {
    void testConnection();
  }, []);

  // Auth listener & admin verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError('');
      if (!currentUser) {
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }

      if (
        currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
      ) {
        setIsAdmin(true);
        setAuthLoading(false);
        return;
      }

      if (currentUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });

    return () => unsub();
  }, []);

  // Real-time Firestore listeners
  const isBootstrappedAdminUser = Boolean(
    user?.emailVerified &&
      user?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );

  useEffect(() => {
    const unsubProfile = onSnapshot(
      doc(db, 'school_profile', 'main'),
      (snap) => {
        if (snap.exists()) {
          setHasFirestoreProfile(true);
          const data = snap.data() as Partial<SchoolProfile>;
          setProfile({
            ...DEFAULT_SCHOOL_PROFILE,
            ...data,
            fotoSekolah: normalizeImageUrl(data.fotoSekolah || DEFAULT_SCHOOL_PROFILE.fotoSekolah),
            kepsekFoto: normalizeImageUrl(data.kepsekFoto || DEFAULT_SCHOOL_PROFILE.kepsekFoto),
            kepsekSambutan: Array.isArray(data.kepsekSambutan)
              ? data.kepsekSambutan
              : DEFAULT_SCHOOL_PROFILE.kepsekSambutan,
            misi: Array.isArray(data.misi) ? data.misi : DEFAULT_SCHOOL_PROFILE.misi,
          });
          setBrokenImages((prev) => ({ ...prev, hero: false, kepsek: false }));
        } else {
          setHasFirestoreProfile(false);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'school_profile/main');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const unsubSpmb = onSnapshot(
      doc(db, 'spmb_config', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SpmbConfig>;
          setSpmb({
            ...DEFAULT_SPMB,
            ...data,
            gelombang: Array.isArray(data.gelombang) ? data.gelombang : DEFAULT_SPMB.gelombang,
            syaratBerkas: Array.isArray(data.syaratBerkas)
              ? data.syaratBerkas
              : DEFAULT_SPMB.syaratBerkas,
          });
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'spmb_config/main');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const makeCollectionQuery = (colName: string) =>
      isBootstrappedAdminUser
        ? collection(db, colName)
        : query(collection(db, colName), where('visibility', '==', 'public'));

    const unsubStats = onSnapshot(
      makeCollectionQuery('school_stats'),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolStat, 'id'>) }))
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setStats(items);
        } else if (hasFirestoreProfile) {
          setStats([]);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'school_stats');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const unsubTeachers = onSnapshot(
      makeCollectionQuery('teachers'),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => {
              const raw = d.data() as Omit<TeacherProfile, 'id'>;
              return {
                id: d.id,
                ...raw,
                foto: normalizeImageUrl(raw.foto),
              };
            })
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setTeachers(items);
        } else if (hasFirestoreProfile) {
          setTeachers([]);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'teachers');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const unsubShowcase = onSnapshot(
      makeCollectionQuery('showcase_items'),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ShowcaseItem, 'id'>) }))
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setShowcaseItems(items);
        } else if (hasFirestoreProfile) {
          setShowcaseItems([]);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'showcase_items');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const unsubNews = onSnapshot(
      makeCollectionQuery('news'),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => {
              const raw = d.data() as Omit<NewsArticle, 'id'>;
              return {
                id: d.id,
                ...raw,
                gambar: normalizeImageUrl(raw.gambar),
                konten: Array.isArray(raw.konten) ? raw.konten : [],
              };
            })
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setNews(items);
        } else if (hasFirestoreProfile) {
          setNews([]);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'news');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const unsubAnnouncements = onSnapshot(
      makeCollectionQuery('announcements'),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Announcement, 'id'>) }))
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setAnnouncements(items);
        } else if (hasFirestoreProfile) {
          setAnnouncements([]);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'announcements');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    const unsubAgenda = onSnapshot(
      makeCollectionQuery('agenda'),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<AgendaItem, 'id'>) }))
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setAgenda(items);
        } else if (hasFirestoreProfile) {
          setAgenda([]);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'agenda');
        } catch (err) {
          setFatalError(err as Error);
        }
      }
    );

    return () => {
      unsubProfile();
      unsubSpmb();
      unsubStats();
      unsubTeachers();
      unsubShowcase();
      unsubNews();
      unsubAnnouncements();
      unsubAgenda();
    };
  }, [isBootstrappedAdminUser, hasFirestoreProfile]);

  // Escape key closes modals & mobile drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedNews(null);
        setSelectedAttachment(null);
        setSpmbModalOpen(false);
        setAdminModalOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Public filtered views (exclude draft items from public sections)
  const publicStats = useMemo(
    () => stats.filter((s) => s.visibility !== 'draft'),
    [stats]
  );

  const publicTeachers = useMemo(
    () => teachers.filter((t) => t.visibility !== 'draft'),
    [teachers]
  );

  const teacherCategories = useMemo(
    () => ['Semua', ...new Set(publicTeachers.map((t) => t.kategori))],
    [publicTeachers]
  );

  const filteredTeachers = useMemo(
    () =>
      publicTeachers.filter(
        (t) => activeTeacherCategory === 'Semua' || t.kategori === activeTeacherCategory
      ),
    [publicTeachers, activeTeacherCategory]
  );

  const publicShowcase = useMemo(
    () =>
      showcaseItems.filter(
        (item) => item.visibility !== 'draft' && item.jenis === activeProfileTab
      ),
    [showcaseItems, activeProfileTab]
  );

  const publicNews = useMemo(
    () => news.filter((n) => n.visibility !== 'draft'),
    [news]
  );

  const newsCategories = useMemo(
    () => ['Semua', ...new Set(publicNews.map((n) => n.kategori))],
    [publicNews]
  );

  const filteredNews = useMemo(() => {
    const q = newsSearchQuery.trim().toLowerCase();
    return publicNews.filter((item) => {
      const matchesCat = activeNewsCategory === 'Semua' || item.kategori === activeNewsCategory;
      const matchesSearch =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        item.ringkasan.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [publicNews, activeNewsCategory, newsSearchQuery]);

  const publicAnnouncements = useMemo(
    () => announcements.filter((a) => a.visibility !== 'draft'),
    [announcements]
  );

  const publicAgenda = useMemo(
    () => agenda.filter((a) => a.visibility !== 'draft'),
    [agenda]
  );

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      setAuthError(msg);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleCopyWa = async () => {
    try {
      await navigator.clipboard.writeText(profile.whatsappTampil);
      setWaCopied(true);
      setTimeout(() => setWaCopied(false), 2000);
    } catch {
      setWaCopied(false);
    }
  };

  const handleSpmbSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = [
      `*PENDAFTARAN SPMB ${profile.nama.toUpperCase()} (${spmb.tahunAjaran})*`,
      `Nama Calon Siswa: ${spmbChildName.trim()}`,
      `Tanggal Lahir: ${spmbBirthDate}`,
      `Jalur Pendaftaran: ${spmbPathway}`,
      `Nama Orang Tua/Wali: ${spmbParentName.trim()}`,
      `Nomor WA Aktif: ${spmbParentWa.trim()}`,
      `Alamat Domisili: ${spmbAddress.trim()}`,
      '',
      'Mohon informasi tahapan verifikasi berkas selanjutnya. Terima kasih.',
    ].join('\n');

    setSpmbWaUrl(
      `https://wa.me/${profile.whatsappInternasional}?text=${encodeURIComponent(message)}`
    );
  };

  const handleOpenAttachment = (item: Announcement) => {
    if (item.lampiranUrl && item.lampiranUrl.startsWith('#')) {
      const target = document.querySelector(item.lampiranUrl);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setSelectedAttachment(item);
  };

  const contactWaHref = `https://wa.me/${profile.whatsappInternasional}?text=${encodeURIComponent(
    `Assalamu'alaikum, saya ingin menanyakan informasi layanan sekolah ${profile.nama}.`
  )}`;

  const spmbWaHref = `https://wa.me/${profile.whatsappInternasional}?text=${encodeURIComponent(
    `Assalamu'alaikum Panitia SPMB ${profile.nama}, saya ingin bertanya mengenai pendaftaran siswa baru ${spmb.tahunAjaran}.`
  )}`;

  return (
    <div className="bg-canvas text-ink selection:bg-forest/15 selection:text-forest min-h-screen">
      {/* 1. NAVBAR */}
      <header
        id="navbar"
        className="sticky top-0 z-40 h-16 bg-canvas/95 backdrop-blur-md border-b border-hairline"
      >
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <a
            href="#beranda"
            className="flex items-center gap-2.5 text-ink hover:text-forest transition-colors whitespace-nowrap shrink-0"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-forest"
            >
              <rect width="32" height="32" rx="8" fill="#0284C7" />
              <path
                d="M9 12.5C9 11.6716 9.67157 11 10.5 11H15.5V22H10.5C9.67157 22 9 21.3284 9 20.5V12.5Z"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              <path
                d="M23 12.5C23 11.6716 22.3284 11 21.5 11H16.5V22H21.5C22.3284 22 23 21.3284 23 20.5V12.5Z"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              <path d="M16 8V11" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="font-display font-semibold text-lg tracking-tight whitespace-nowrap">
              {profile.nama}
            </span>
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted"
          >
            <a href="#beranda" className="nav-link hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Beranda
            </a>
            <a href="#profil" className="nav-link hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Profil
            </a>
            <a
              href="#berita-pengumuman"
              className="nav-link hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              Berita &amp; Pengumuman
            </a>
            <a href="#agenda" className="nav-link hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Agenda
            </a>
            <a href="#kontak" className="nav-link hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Kontak
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-hairline bg-surface text-ink text-xs sm:text-sm font-semibold hover:bg-limestone transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-forest" />
              <span>{isAdmin ? 'Panel Admin' : 'Admin'}</span>
            </button>

            <a
              href="#spmb"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors whitespace-nowrap shrink-0"
            >
              <span>SPMB / PPDB</span>
            </a>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-hairline bg-surface text-ink hover:bg-limestone transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute inset-x-0 top-16 bg-canvas border-b border-hairline shadow-lg px-4 py-4">
            <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
              {[
                { href: '#beranda', label: 'Beranda' },
                { href: '#profil', label: 'Profil Sekolah' },
                { href: '#berita-pengumuman', label: 'Berita & Pengumuman' },
                { href: '#agenda', label: 'Agenda Kegiatan' },
                { href: '#spmb', label: 'Layanan SPMB / PPDB' },
                { href: '#kontak', label: 'Kontak' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-3 rounded-lg text-sm font-medium text-ink hover:bg-limestone transition-colors"
                >
                  {link.label}
                </a>
              ))}

              <div className="pt-3 mt-2 border-t border-hairline flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAdminModalOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-hairline bg-surface text-ink text-sm font-semibold hover:bg-limestone transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-forest" />
                  <span>{isAdmin ? 'Buka Panel Admin' : 'Login Admin Sekolah'}</span>
                </button>
                <a
                  href="#spmb"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors"
                >
                  <span>Informasi SPMB / PPDB</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 2. BERANDA: HERO & STATISTIK */}
        <section
          id="beranda"
          className="pt-10 pb-14 lg:pt-14 lg:pb-20 border-b border-hairline bg-gradient-to-b from-[#EAF4FF] via-[#F4F9FF] to-white"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p
                  id="hero-kicker"
                  className="text-xs sm:text-sm font-medium text-muted tracking-wide mb-3 tabular-nums"
                >
                  NPSN {profile.npsn}, {profile.lokasiKicker}
                </p>

                <h1
                  id="hero-title"
                  className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.15] tracking-tight text-ink mb-5"
                >
                  {profile.judulHero}
                </h1>

                <p
                  id="hero-desc"
                  className="text-base sm:text-[17px] text-muted leading-relaxed mb-8 max-w-xl"
                >
                  {profile.deskripsiHero}
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <a
                    href="#spmb"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Daftar SPMB / PPDB</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#profil"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-hairline bg-white text-ink text-sm font-semibold hover:bg-surface transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Jelajahi Profil Sekolah</span>
                  </a>
                </div>

                <div className="mt-8 pt-6 border-t border-hairline flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-muted">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-forest shrink-0" />
                    <span>{profile.alamatSingkat}</span>
                  </span>
                  <span className="inline-flex items-center gap-2 tabular-nums">
                    <Clock className="w-4 h-4 text-forest shrink-0" />
                    <span>{profile.jamLayananSingkat}</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <figure className="h-full flex flex-col">
                  <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] rounded-xl overflow-hidden border border-hairline bg-limestone">
                    {!brokenImages.hero && profile.fotoSekolah ? (
                      <img
                        id="hero-photo"
                        src={profile.fotoSekolah}
                        alt={`Lingkungan gedung sekolah ${profile.nama}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={() => setBrokenImages((prev) => ({ ...prev, hero: true }))}
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-limestone to-forest-soft text-forest">
                        <School className="w-10 h-10 mb-2" />
                        <p className="font-display font-semibold text-base">
                          Kampus {profile.nama}
                        </p>
                        <p className="text-xs text-muted mt-1">
                          Kawasan Pendidikan Asri Kaki Gunung Gede
                        </p>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-2.5 text-xs text-muted flex items-center justify-between gap-4">
                    <span>{profile.keteranganFotoSekolah}</span>
                    <span className="tabular-nums">{profile.tahunPelajaranHero}</span>
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Pita Statistik Sekolah */}
            <div
              className="mt-10 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4"
              aria-label="Statistik singkat sekolah"
            >
              {publicStats.map((stat) => (
                <div
                  key={stat.id}
                  className="p-5 sm:p-6 rounded-xl bg-canvas border border-hairline shadow-xs"
                >
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-forest tabular-nums leading-none">
                    {stat.angka}
                  </p>
                  <p className="text-sm font-semibold text-ink mt-2.5">{stat.label}</p>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{stat.keterangan}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. PROFIL SEKOLAH */}
        <section id="profil" className="py-14 lg:py-20 bg-canvas border-b border-hairline">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 lg:mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-2">
                Profil Sekolah
              </p>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-ink tracking-tight">
                Mengenal Lebih Dekat {profile.nama}
              </h2>
            </div>

            {/* Sambutan Kepala Sekolah */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-12 lg:pb-16 border-b border-hairline">
              <div className="lg:col-span-4">
                <figure>
                  <div className="aspect-square rounded-xl overflow-hidden border border-hairline bg-limestone relative">
                    {!brokenImages.kepsek && profile.kepsekFoto ? (
                      <img
                        src={profile.kepsekFoto}
                        alt={`Foto ${profile.kepsekNama}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={() => setBrokenImages((prev) => ({ ...prev, kepsek: true }))}
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-limestone text-forest">
                        <UserRound className="w-12 h-12 mb-2" />
                        <p className="text-sm font-semibold">Kepala Sekolah</p>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-3">
                    <p className="font-semibold text-sm text-ink">{profile.kepsekNama}</p>
                    <p className="text-xs text-muted mt-0.5">{profile.kepsekJabatan}</p>
                  </figcaption>
                </figure>
              </div>

              <div className="lg:col-span-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-3">
                  Sambutan Kepala Sekolah
                </p>
                <blockquote className="py-4 border-y border-hairline mb-5">
                  <p className="font-display text-xl sm:text-2xl font-medium text-ink leading-snug italic">
                    {profile.kepsekKutipan}
                  </p>
                </blockquote>
                <div className="space-y-3 text-[15px] sm:text-base text-muted leading-relaxed max-w-prose">
                  {profile.kepsekSambutan.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>

            {/* Visi & Misi */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 py-12 lg:py-16 border-b border-hairline">
              <div className="lg:col-span-5">
                <div className="p-6 sm:p-8 rounded-xl bg-surface border border-hairline h-full flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-3">
                      Visi Sekolah
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-semibold text-ink leading-snug">
                      {profile.visi}
                    </p>
                  </div>
                  <p className="mt-6 pt-4 border-t border-hairline text-xs text-muted tabular-nums">
                    Kurikulum Merdeka · Sekolah Ramah Anak · Adiwiyata
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-4">
                  Misi Sekolah
                </p>
                <ol className="divide-y divide-hairline border-y border-hairline">
                  {profile.misi.map((item, idx) => (
                    <li key={idx} className="py-3.5 flex items-start gap-4">
                      <span className="text-xs font-semibold text-forest tabular-nums pt-1 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="text-sm sm:text-[15px] text-ink leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Profil Guru & Tenaga Kependidikan */}
            <div id="profil-guru" className="py-12 lg:py-16 border-b border-hairline">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-2">
                    Tenaga Pendidik
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                    Profil Guru &amp; Tenaga Kependidikan
                  </h3>
                  <p className="text-sm text-muted mt-1">
                    Pendidik ramah, berdedikasi, dan mendampingi tumbuh kembang siswa setiap hari.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Filter kategori guru"
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface border border-hairline self-start sm:self-auto"
                >
                  {teacherCategories.map((cat) => {
                    const isActive = cat === activeTeacherCategory;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveTeacherCategory(cat)}
                        className={`px-3.5 py-2 min-h-[36px] rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-canvas text-ink font-semibold shadow-sm'
                            : 'text-muted font-medium hover:text-ink'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTeachers.map((teacher) => {
                  const imgKey = `teacher-${teacher.id}`;
                  return (
                    <article
                      key={teacher.id}
                      className="rounded-xl bg-surface border border-hairline overflow-hidden flex flex-col"
                    >
                      <div className="aspect-square w-full overflow-hidden bg-limestone border-b border-hairline relative">
                        {!brokenImages[imgKey] && teacher.foto ? (
                          <img
                            src={teacher.foto}
                            alt={`Foto ${teacher.nama}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))
                            }
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-limestone text-forest">
                            <UserRound className="w-10 h-10 mb-1.5" />
                            <span className="text-xs font-medium">{teacher.kategori}</span>
                          </div>
                        )}
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted mb-1.5">
                            <span className="font-semibold text-forest">{teacher.kategori}</span>
                            {teacher.pendidikan && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{teacher.pendidikan}</span>
                              </>
                            )}
                          </div>
                          <h4 className="font-semibold text-base text-ink leading-snug">
                            {teacher.nama}
                          </h4>
                          <p
                            className={`text-xs font-medium text-forest mt-0.5 ${
                              teacher.bio ? 'mb-2.5' : ''
                            }`}
                          >
                            {teacher.jabatan}
                          </p>
                          {teacher.bio && (
                            <p className="text-sm text-muted leading-relaxed">{teacher.bio}</p>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Fasilitas & Ekstrakurikuler */}
            <div className="pt-12 lg:pt-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-2">
                    Lingkungan Belajar
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                    Fasilitas &amp; Ekstrakurikuler Siswa
                  </h3>
                </div>

                <div
                  role="tablist"
                  aria-label="Pilihan fasilitas dan ekstrakurikuler"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-hairline self-start sm:self-auto"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeProfileTab === 'fasilitas'}
                    onClick={() => setActiveProfileTab('fasilitas')}
                    className={`px-4 py-2 min-h-[40px] rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                      activeProfileTab === 'fasilitas'
                        ? 'font-semibold bg-canvas text-ink shadow-sm'
                        : 'font-medium text-muted hover:text-ink'
                    }`}
                  >
                    Fasilitas Sekolah
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeProfileTab === 'ekskul'}
                    onClick={() => setActiveProfileTab('ekskul')}
                    className={`px-4 py-2 min-h-[40px] rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                      activeProfileTab === 'ekskul'
                        ? 'font-semibold bg-canvas text-ink shadow-sm'
                        : 'font-medium text-muted hover:text-ink'
                    }`}
                  >
                    Ekstrakurikuler
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {publicShowcase.map((item) => (
                  <article
                    key={item.id}
                    className="p-5 sm:p-6 rounded-xl bg-surface border border-hairline flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-canvas border border-hairline flex items-center justify-center text-forest mb-4">
                        <ShowcaseIcon name={item.ikon} className="w-5 h-5" />
                      </div>
                      <h4 className="font-semibold text-base text-ink mb-2">{item.nama}</h4>
                      <p className="text-sm text-muted leading-relaxed">{item.deskripsi}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. BERITA & PENGUMUMAN */}
        <section id="berita-pengumuman" className="py-14 lg:py-20 bg-surface border-b border-hairline">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-2">
                  Kabar Sekolah
                </p>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-ink tracking-tight">
                  Berita &amp; Pengumuman Resmi
                </h2>
              </div>

              <div className="w-full lg:w-80">
                <label htmlFor="news-search" className="sr-only">
                  Cari berita sekolah
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="news-search"
                    type="search"
                    value={newsSearchQuery}
                    onChange={(e) => setNewsSearchQuery(e.target.value)}
                    placeholder="Cari judul atau topik berita..."
                    className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-canvas text-sm text-ink placeholder:text-muted/70 focus:border-forest"
                  />
                </div>
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter kategori berita"
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-limestone border border-hairline mb-8 w-fit max-w-full"
            >
              {newsCategories.map((cat) => {
                const isActive = cat === activeNewsCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveNewsCategory(cat)}
                    className={`px-3.5 py-2 min-h-[36px] rounded-md text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-canvas text-ink font-semibold shadow-sm'
                        : 'text-muted font-medium hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {filteredNews.length === 0 ? (
              <div className="py-12 px-6 text-center rounded-xl border border-hairline bg-canvas mt-4">
                <FileSearch className="w-8 h-8 text-muted mx-auto mb-3" />
                <p className="font-semibold text-base text-ink">Berita tidak ditemukan</p>
                <p className="text-sm text-muted mt-1 mb-4">
                  Coba ubah kata kunci pencarian atau pilih kategori berita lainnya.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveNewsCategory('Semua');
                    setNewsSearchQuery('');
                  }}
                  className="px-4 py-2 min-h-[40px] rounded-lg border border-hairline bg-canvas text-sm font-semibold text-ink hover:bg-limestone transition-colors"
                >
                  Tampilkan Semua Berita
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNews.map((item) => {
                  const imgKey = `news-${item.id}`;
                  return (
                    <article
                      key={item.id}
                      className="group rounded-xl border border-hairline bg-canvas overflow-hidden flex flex-col hover:border-forest/40 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedNews(item)}
                        className="text-left flex flex-col flex-1 w-full focus-visible:outline-none"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-limestone border-b border-hairline relative">
                          {!brokenImages[imgKey] && item.gambar ? (
                            <img
                              src={item.gambar}
                              alt={item.judul}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                              onError={() =>
                                setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))
                              }
                            />
                          ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-limestone text-forest">
                              <ImageIcon className="w-8 h-8 mb-1.5" />
                              <span className="text-xs font-medium">{item.kategori}</span>
                            </div>
                          )}
                        </div>

                        <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted mb-2.5 tabular-nums">
                              <span className="font-semibold text-forest">{item.kategori}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.tanggal}</span>
                            </div>

                            <h3 className="font-display text-lg sm:text-xl font-semibold text-ink leading-snug group-hover:text-forest transition-colors mb-2.5">
                              {item.judul}
                            </h3>

                            <p className="text-sm text-muted leading-relaxed line-clamp-3">
                              {item.ringkasan}
                            </p>
                          </div>

                          <div className="mt-5 pt-4 border-t border-hairline flex items-center justify-between text-xs sm:text-sm font-semibold text-forest">
                            <span>Baca selengkapnya</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pengumuman Sekolah */}
            <div className="mt-14 pt-12 border-t border-hairline">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-1.5">
                    Papan Informasi
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                    Pengumuman Sekolah
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-muted">
                  Informasi resmi untuk orang tua dan peserta didik
                </p>
              </div>

              <div className="rounded-xl border border-hairline bg-canvas divide-y divide-hairline">
                {publicAnnouncements.map((item) => {
                  const isImportant = item.prioritas.toLowerCase() === 'penting';
                  const hasAttachment = Boolean(item.lampiranUrl);
                  return (
                    <div
                      key={item.id}
                      className="p-5 sm:px-6 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isImportant ? 'text-ochre' : 'text-muted'
                            }`}
                          >
                            {isImportant ? (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            ) : (
                              <Info className="w-3.5 h-3.5" />
                            )}
                            <span>Prioritas: {item.prioritas}</span>
                          </span>
                          <span aria-hidden="true" className="text-muted">
                            ·
                          </span>
                          <span className="text-muted">{item.tanggal}</span>
                          <span aria-hidden="true" className="text-muted">
                            ·
                          </span>
                          <span className="text-muted">No. {item.nomorSurat || '-'}</span>
                        </div>
                        <h4 className="font-semibold text-base text-ink">{item.judul}</h4>
                        <p className="text-sm text-muted leading-relaxed">{item.ringkasan}</p>
                      </div>

                      <div className="shrink-0 flex items-center">
                        {hasAttachment ? (
                          <button
                            type="button"
                            onClick={() => handleOpenAttachment(item)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-hairline bg-surface text-xs sm:text-sm font-semibold text-ink hover:bg-limestone transition-colors whitespace-nowrap shrink-0"
                          >
                            <Paperclip className="w-4 h-4 text-forest" />
                            <span>Lihat Lampiran</span>
                          </button>
                        ) : (
                          <span className="text-xs text-muted">Tanpa lampiran</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. AGENDA KEGIATAN */}
        <section id="agenda" className="py-14 lg:py-20 bg-canvas border-b border-hairline">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-2">
                  Kalender Sekolah
                </p>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-ink tracking-tight">
                  Agenda Kegiatan Mendatang
                </h2>
              </div>
              <p className="text-sm text-muted tabular-nums">{profile.tahunPelajaranHero}</p>
            </div>

            <div className="rounded-xl border border-hairline bg-surface divide-y divide-hairline overflow-hidden">
              {publicAgenda.map((item) => (
                <div
                  key={item.id}
                  className="p-5 sm:px-6 sm:py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                >
                  <div className="md:col-span-2 flex md:flex-col items-baseline md:items-start gap-2 md:gap-0">
                    <span className="font-display text-2xl sm:text-3xl font-semibold text-forest tabular-nums leading-none">
                      {item.tanggal}
                    </span>
                    <span className="text-xs font-medium text-muted tabular-nums mt-1">
                      {item.bulan}
                    </span>
                  </div>

                  <div className="md:col-span-6">
                    <h3 className="font-semibold text-base text-ink">{item.namaKegiatan}</h3>
                    <p className="text-sm text-muted mt-1 leading-relaxed">{item.keterangan}</p>
                  </div>

                  <div className="md:col-span-4 flex flex-col gap-1 text-xs sm:text-sm text-muted md:text-right">
                    <span className="inline-flex md:justify-end items-center gap-1.5 font-medium text-ink">
                      <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
                      <span>{item.tempat}</span>
                    </span>
                    <span className="inline-flex md:justify-end items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-muted shrink-0" />
                      <span>{item.waktu}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. LAYANAN SPMB / PPDB */}
        <section id="spmb" className="py-14 lg:py-20 bg-surface border-b border-hairline">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-hairline bg-canvas p-6 sm:p-8 lg:p-10 mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-hairline">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium mb-3">
                    <span className="text-forest font-semibold uppercase tracking-wider">
                      Layanan SPMB / PPDB
                    </span>
                    <span aria-hidden="true" className="text-muted">
                      ·
                    </span>
                    <span className="text-muted tabular-nums">{spmb.tahunAjaran}</span>
                    <span aria-hidden="true" className="text-muted">
                      ·
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        spmb.status.toLowerCase() === 'buka' ? 'text-forest' : 'text-ochre'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        Status:{' '}
                        {spmb.status.toLowerCase() === 'buka'
                          ? 'Pendaftaran Dibuka'
                          : 'Pendaftaran Ditutup'}
                      </span>
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-ink tracking-tight mb-3">
                    Penerimaan Murid Baru {profile.nama}
                  </h2>
                  <p className="text-sm sm:text-base text-muted leading-relaxed">{spmb.ringkasan}</p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSpmbWaUrl('');
                      setSpmbModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors whitespace-nowrap shrink-0"
                  >
                    <FilePenLine className="w-4 h-4" />
                    <span>Formulir Pendaftaran</span>
                  </button>
                  <a
                    href={spmbWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-hairline bg-surface text-ink text-sm font-semibold hover:bg-limestone transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4 text-forest" />
                    <span>Chat WhatsApp Panitia</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
                <div className="lg:col-span-7">
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-ink mb-4">
                    Jadwal Gelombang &amp; Tahapan
                  </h3>
                  <div className="space-y-3">
                    {spmb.gelombang.map((wave, idx) => (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 rounded-xl bg-surface border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm sm:text-base text-ink">{wave.nama}</p>
                          <p className="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
                            {wave.catatan}
                          </p>
                        </div>
                        <div className="sm:text-right shrink-0">
                          <p className="text-sm font-semibold text-forest tabular-nums">
                            {wave.jadwal}
                          </p>
                          <p className="text-xs text-muted mt-0.5">{wave.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-ink mb-4">
                    Persyaratan Berkas
                  </h3>
                  <ul className="p-5 sm:p-6 rounded-xl bg-surface border border-hairline space-y-3 text-sm text-ink">
                    {spmb.syaratBerkas.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="text-xs font-semibold text-forest tabular-nums pt-0.5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="text-sm text-ink leading-relaxed">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. KONTAK */}
        <section id="kontak" className="py-14 lg:py-20 bg-canvas">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-forest mb-2">
                  Layanan Publik
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mb-4">
                  Hubungi Tata Usaha &amp; Informasi Sekolah
                </h2>
                <p className="text-sm sm:text-base text-muted leading-relaxed mb-6">
                  Orang tua, wali murid, maupun masyarakat dapat menghubungi layanan tata usaha sekolah pada jam operasional untuk keperluan administrasi, mutasi siswa, atau konsultasi SPMB.
                </p>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={contactWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Sekolah</span>
                  </a>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-hairline bg-canvas text-ink text-sm font-semibold hover:bg-limestone transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-4 h-4 text-forest" />
                    <span>Kirim Email</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <dl className="rounded-xl border border-hairline bg-surface divide-y divide-hairline">
                  <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Alamat Lengkap
                    </dt>
                    <dd className="text-sm font-medium text-ink sm:text-right max-w-md">
                      {profile.alamatLengkap}
                    </dd>
                  </div>
                  <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                      NPSN / Status Sekolah
                    </dt>
                    <dd className="text-sm font-medium text-ink tabular-nums">
                      {profile.npsn} · Sekolah Dasar Negeri
                    </dd>
                  </div>
                  <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                      WhatsApp Resmi
                    </dt>
                    <dd className="flex items-center gap-3">
                      <span className="text-sm font-medium text-ink tabular-nums">
                        {profile.whatsappTampil}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyWa}
                        className="px-2.5 py-1 rounded border border-hairline bg-canvas text-xs font-medium text-muted hover:text-ink transition-colors"
                      >
                        {waCopied ? 'Tersalin' : 'Salin'}
                      </button>
                    </dd>
                  </div>
                  <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Email Resmi
                    </dt>
                    <dd className="text-sm font-medium text-ink">{profile.email}</dd>
                  </div>
                  <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Jam Layanan Tata Usaha
                    </dt>
                    <dd className="text-sm font-medium text-ink tabular-nums sm:text-right">
                      {profile.jamLayananLengkap}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. FOOTER */}
      <footer className="bg-surface border-t border-hairline py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-hairline">
            <div>
              <p className="font-display font-semibold text-lg text-ink">{profile.nama}</p>
              <p className="text-xs sm:text-sm text-muted mt-1">{profile.alamatLengkap}</p>
            </div>

            <nav
              aria-label="Navigasi footer"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted"
            >
              <a href="#beranda" className="hover:text-ink transition-colors whitespace-nowrap">
                Beranda
              </a>
              <a href="#profil" className="hover:text-ink transition-colors whitespace-nowrap">
                Profil
              </a>
              <a
                href="#berita-pengumuman"
                className="hover:text-ink transition-colors whitespace-nowrap"
              >
                Berita
              </a>
              <a href="#agenda" className="hover:text-ink transition-colors whitespace-nowrap">
                Agenda
              </a>
              <a href="#spmb" className="hover:text-ink transition-colors whitespace-nowrap">
                SPMB / PPDB
              </a>
              <a href="#kontak" className="hover:text-ink transition-colors whitespace-nowrap">
                Kontak
              </a>
              <button
                type="button"
                onClick={() => setAdminModalOpen(true)}
                className="hover:text-forest font-medium transition-colors whitespace-nowrap"
              >
                {isAdmin ? 'Panel Admin' : 'Login Admin'}
              </button>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted">
            <p>
              &copy; {new Date().getFullYear()} {profile.nama}. Hak cipta dilindungi.
            </p>
            <p className="tabular-nums">
              NPSN {profile.npsn} · Portal Informasi Publik Sekolah Dasar
            </p>
          </div>
        </div>
      </footer>

      {/* MODAL 1: BACA BERITA */}
      {selectedNews && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-news-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedNews(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/55 backdrop-blur-[2px]"
        >
          <div className="bg-canvas border border-hairline rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 bg-canvas/95 backdrop-blur border-b border-hairline">
              <p className="text-xs font-medium text-muted">
                {selectedNews.kategori} · {selectedNews.tanggal}
              </p>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label="Tutup berita"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-hairline text-muted hover:text-ink hover:bg-limestone transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              <div className="aspect-[4/3] sm:aspect-[16/9] rounded-lg overflow-hidden border border-hairline bg-limestone mb-5 relative">
                {!brokenImages[`modal-${selectedNews.id}`] && selectedNews.gambar ? (
                  <img
                    src={selectedNews.gambar}
                    alt={selectedNews.judul}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [`modal-${selectedNews.id}`]: true }))
                    }
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-limestone text-forest">
                    <Newspaper className="w-10 h-10 mb-2" />
                    <p className="text-sm font-medium">Dokumentasi Berita Sekolah</p>
                  </div>
                )}
              </div>

              <h3
                id="modal-news-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-ink leading-snug mb-3"
              >
                {selectedNews.judul}
              </h3>
              <p className="text-xs text-muted mb-5 pb-4 border-b border-hairline">
                Ditulis oleh {selectedNews.penulis}
              </p>

              <div className="space-y-4 text-[15px] sm:text-base text-muted leading-relaxed">
                {(selectedNews.konten.length > 0
                  ? selectedNews.konten
                  : [selectedNews.ringkasan]
                ).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: LAMPIRAN PENGUMUMAN */}
      {selectedAttachment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-att-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedAttachment(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/55 backdrop-blur-[2px]"
        >
          <div className="bg-canvas border border-hairline rounded-xl max-w-lg w-full shadow-xl overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-hairline">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Lampiran Pengumuman
              </p>
              <button
                type="button"
                onClick={() => setSelectedAttachment(null)}
                aria-label="Tutup lampiran"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-hairline text-muted hover:text-ink hover:bg-limestone transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 sm:p-6">
              <h3 id="modal-att-title" className="font-display text-xl font-semibold text-ink mb-2">
                {selectedAttachment.judul}
              </h3>
              <p className="text-xs text-muted mb-4 tabular-nums">
                {selectedAttachment.tanggal} · Nomor Surat {selectedAttachment.nomorSurat || '-'}
              </p>
              <p className="text-sm text-muted leading-relaxed mb-6">
                {selectedAttachment.ringkasan}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={selectedAttachment.lampiranUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{selectedAttachment.lampiranLabel || 'Buka Dokumen'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedAttachment(null)}
                  className="px-4 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-surface text-sm font-semibold text-ink hover:bg-limestone transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: FORMULIR PRA-PENDAFTARAN SPMB */}
      {spmbModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-spmb-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSpmbModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/55 backdrop-blur-[2px]"
        >
          <div className="bg-canvas border border-hairline rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-hairline">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                  SPMB / PPDB Online
                </p>
                <h3 id="modal-spmb-title" className="font-display text-lg font-semibold text-ink">
                  Formulir Pra-Pendaftaran Calon Siswa
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSpmbModalOpen(false)}
                aria-label="Tutup formulir pendaftaran"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-hairline text-muted hover:text-ink hover:bg-limestone transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSpmbSubmit} className="p-5 sm:p-6 space-y-4">
              <div>
                <label
                  htmlFor="spmb-child-name"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Nama Lengkap Calon Siswa
                </label>
                <input
                  id="spmb-child-name"
                  type="text"
                  required
                  value={spmbChildName}
                  onChange={(e) => setSpmbChildName(e.target.value)}
                  placeholder="Contoh: Muhammad Rizky Pratama"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-surface text-sm text-ink"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="spmb-birth-date"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Tanggal Lahir
                  </label>
                  <input
                    id="spmb-birth-date"
                    type="date"
                    required
                    value={spmbBirthDate}
                    onChange={(e) => setSpmbBirthDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-surface text-sm text-ink tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="spmb-pathway"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Jalur Pendaftaran
                  </label>
                  <select
                    id="spmb-pathway"
                    value={spmbPathway}
                    onChange={(e) => setSpmbPathway(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-surface text-sm text-ink"
                  >
                    <option value="Zonasi / Domisili">Zonasi / Domisili</option>
                    <option value="Afirmasi (KIP/PKH)">Afirmasi (KIP/PKH)</option>
                    <option value="Perpindahan Tugas Orang Tua">Perpindahan Tugas Orang Tua</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="spmb-parent-name"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Nama Orang Tua / Wali
                </label>
                <input
                  id="spmb-parent-name"
                  type="text"
                  required
                  value={spmbParentName}
                  onChange={(e) => setSpmbParentName(e.target.value)}
                  placeholder="Contoh: Ibu Rina Marlina"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-surface text-sm text-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="spmb-parent-wa"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Nomor WhatsApp Aktif
                </label>
                <input
                  id="spmb-parent-wa"
                  type="tel"
                  required
                  value={spmbParentWa}
                  onChange={(e) => setSpmbParentWa(e.target.value)}
                  placeholder="Contoh: 081298765432"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-surface text-sm text-ink tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="spmb-address"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Alamat Domisili Saat Ini
                </label>
                <textarea
                  id="spmb-address"
                  rows={2}
                  required
                  value={spmbAddress}
                  onChange={(e) => setSpmbAddress(e.target.value)}
                  placeholder="Kampung/Jalan, RT/RW, Desa, Kecamatan"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-hairline bg-surface text-sm text-ink"
                />
              </div>

              {spmbWaUrl && (
                <div className="p-3.5 rounded-lg bg-forest-soft border border-forest/20 text-xs text-forest leading-relaxed">
                  <p className="font-semibold text-forest mb-1">Data pendaftaran siap dikirim.</p>
                  <p className="text-ink mb-2.5">
                    Silakan klik tautan di bawah ini untuk membuka WhatsApp Panitia SPMB dengan pesan yang sudah terisi otomatis:
                  </p>
                  <a
                    href={spmbWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-forest text-white font-semibold hover:bg-forest-hover transition-colors"
                  >
                    <span>Lanjutkan ke WhatsApp Panitia</span>
                  </a>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim via WhatsApp Panitia</span>
                </button>
                <a
                  href={spmb.googleFormUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-hairline bg-canvas text-ink text-sm font-semibold hover:bg-limestone transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Google Form</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: PANEL ADMIN FIREBASE */}
      <AdminPanel
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        hasFirestoreProfile={hasFirestoreProfile}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        authError={authError}
        profile={profile}
        stats={stats}
        teachers={teachers}
        showcaseItems={showcaseItems}
        news={news}
        announcements={announcements}
        agenda={agenda}
        spmb={spmb}
      />
    </div>
  );
}
