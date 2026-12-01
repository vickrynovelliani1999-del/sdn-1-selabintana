/**
 * Payload-First Security TDD specification for Firestore Security Rules.
 * Verifies that all "Dirty Dozen" adversarial payloads violate rule invariants
 * and maps each test case to the exact rule guard enforcing PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  payload?: Record<string, unknown>;
  authContext: {
    signedIn: boolean;
    uid?: string;
    email?: string;
    emailVerified?: boolean;
  };
  expectedOutcome: 'PERMISSION_DENIED';
  enforcingGuard: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated profile overwrite',
    collectionPath: '/school_profile/main',
    operation: 'update',
    payload: { npsn: '99999999' },
    authContext: { signedIn: false },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'isAdmin() requires request.auth != null',
  },
  {
    id: 2,
    name: 'Non-admin authenticated write to news',
    collectionPath: '/news/berita-1',
    operation: 'create',
    payload: { judul: 'Fake News', visibility: 'public' },
    authContext: {
      signedIn: true,
      uid: 'attacker-uid',
      email: 'attacker@example.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'isAdmin() rejects non-bootstrapped, non-admins UID',
  },
  {
    id: 3,
    name: 'Email spoofing with email_verified=false',
    collectionPath: '/school_profile/main',
    operation: 'update',
    payload: { judulHero: 'Hacked' },
    authContext: {
      signedIn: true,
      uid: 'spoof-uid',
      email: 'vickrynovelliani1999@gmail.com',
      emailVerified: false,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Shadow ghost field injection on announcement',
    collectionPath: '/announcements/peng-1',
    operation: 'create',
    payload: { judul: 'Test', ghostField: true },
    authContext: {
      signedIn: true,
      uid: 'admin-uid',
      email: 'vickrynovelliani1999@gmail.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'isValidAnnouncement() enforces keys().hasOnly([...])',
  },
  {
    id: 5,
    name: 'Identity spoofing in updatedBy field',
    collectionPath: '/teachers/guru-1',
    operation: 'create',
    payload: { nama: 'Guru', updatedBy: 'victim-uid' },
    authContext: {
      signedIn: true,
      uid: 'admin-uid',
      email: 'vickrynovelliani1999@gmail.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'data.updatedBy == request.auth.uid',
  },
  {
    id: 6,
    name: 'Client-forged updatedAt timestamp',
    collectionPath: '/agenda/agenda-1',
    operation: 'create',
    payload: { namaKegiatan: 'Event', updatedAt: '2020-01-01T00:00:00Z' },
    authContext: {
      signedIn: true,
      uid: 'admin-uid',
      email: 'vickrynovelliani1999@gmail.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'data.updatedAt == request.time',
  },
  {
    id: 7,
    name: 'Oversized string Denial-of-Wallet payload',
    collectionPath: '/news/berita-long',
    operation: 'create',
    payload: { judul: 'A'.repeat(5000) },
    authContext: {
      signedIn: true,
      uid: 'admin-uid',
      email: 'vickrynovelliani1999@gmail.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'data.judul.size() >= 1 && data.judul.size() <= 250',
  },
  {
    id: 8,
    name: 'Invalid document ID characters',
    collectionPath: '/news/bad$id!',
    operation: 'create',
    authContext: {
      signedIn: true,
      uid: 'admin-uid',
      email: 'vickrynovelliani1999@gmail.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: "isValidId(newsId) matches '^[a-zA-Z0-9_\\\\-]+$'",
  },
  {
    id: 9,
    name: 'Invalid enum value on SPMB status',
    collectionPath: '/spmb_config/main',
    operation: 'update',
    payload: { status: 'GratisSelamanya' },
    authContext: {
      signedIn: true,
      uid: 'admin-uid',
      email: 'vickrynovelliani1999@gmail.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: "data.status in ['Buka', 'Tutup']",
  },
  {
    id: 10,
    name: 'Public user attempting unfiltered list scraping of draft items',
    collectionPath: '/news',
    operation: 'list',
    authContext: { signedIn: false },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: "allow list checks resource.data.visibility == 'public' || isBootstrappedAdmin()",
  },
  {
    id: 11,
    name: 'Self-assigned admin privilege escalation',
    collectionPath: '/admins/attacker-uid',
    operation: 'create',
    payload: { uid: 'attacker-uid', role: 'admin' },
    authContext: {
      signedIn: true,
      uid: 'attacker-uid',
      email: 'attacker@example.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'Only isBootstrappedAdmin() can write /admins/{adminId}',
  },
  {
    id: 12,
    name: 'Unauthorized read of admin directory PII',
    collectionPath: '/admins/admin-1',
    operation: 'get',
    authContext: {
      signedIn: true,
      uid: 'visitor-uid',
      email: 'visitor@example.com',
      emailVerified: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGuard: 'allow get requires request.auth.uid == adminId || isBootstrappedAdmin()',
  },
];
