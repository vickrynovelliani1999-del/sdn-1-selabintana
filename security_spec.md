# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied (`allow read, write: if false;`).
2. **Admin-Only Mutations**: Only verified admin users (`isAdmin()` requiring `request.auth.token.email_verified == true` and either the bootstrapped admin email `vickrynovelliani1999@gmail.com` or an existing `/admins/{uid}` record) can create, update, or delete any content document.
3. **Immutable Audit Ownership & Server Timestamps**: Every write must set `updatedBy == request.auth.uid` (or `createdBy == request.auth.uid` for `/admins`) and `updatedAt == request.time` (`createdAt == request.time`).
4. **Strict Schema Enforcement (`hasAll` + `hasOnly`)**: No shadow/ghost fields allowed. Every string has explicit `.size()` bounds; every array has explicit `.size()` bounds and element type checks.
5. **Path ID Hardening**: All document IDs are validated with `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Singleton documents (`school_profile/main`, `spmb_config/main`) restrict ID to `'main'` and disable `list`.
6. **Zero-Lookup `allow list` Enforcement**: Public list queries strictly require `resource.data.visibility == 'public'` (only bootstrapped verified admin can list `draft` items), with zero `get()` or `exists()` calls inside `allow list`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous client attempts `setDoc` on `school_profile/main` -> DENIED.
2. **Non-Admin Signed-In Write**: Random Google user (`other@gmail.com`, verified) attempts `updateDoc` on `news/news-1` -> DENIED.
3. **Unverified Admin Email Spoof**: Token with `email: "vickrynovelliani1999@gmail.com"` and `email_verified: false` attempts write -> DENIED.
4. **Shadow/Ghost Field Injection**: Admin sends valid `NewsArticle` plus `{ isFeaturedHacker: true }` -> DENIED (`hasOnly` check).
5. **UID Spoofing in `updatedBy`**: Admin sends `updatedBy: "someone-else-uid"` instead of `request.auth.uid` -> DENIED.
6. **Client-Forged Timestamp**: Admin sends `updatedAt: new Date("2020-01-01")` instead of `serverTimestamp()` (`request.time`) -> DENIED.
7. **Oversized String Attack (DoW)**: Admin sends `judul` with 5,000 characters on `news` -> DENIED (`size() <= 250`).
8. **Malformed Document ID Injection**: Write to `/news/../../admins/hacker` or 200-char ID -> DENIED (`isValidId`).
9. **Wrong Enum Value**: `Announcement` with `prioritas: "Darurat"` instead of `'Penting' | 'Biasa'` -> DENIED.
10. **Non-Admin Draft Scraping (`list`)**: Unauthenticated or non-admin user queries `news` without `where('visibility', '==', 'public')` -> DENIED (`allow list` requires `resource.data.visibility == 'public'`).
11. **Self-Assigned Admin Escalation**: Non-admin user attempts `setDoc` on `/admins/{theirUid}` with `{ role: 'admin' }` -> DENIED.
12. **PII / Admin Directory Scraping**: Unauthenticated or non-admin user attempts `get` or `list` on `/admins` -> DENIED.
