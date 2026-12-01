import {
  BookMarked,
  BookOpen,
  Compass,
  HeartPulse,
  Home,
  Library,
  Microscope,
  Music,
  PenTool,
  Sprout,
  Sun,
  Trophy,
} from 'lucide-react';

export function ShowcaseIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'book-open':
      return <BookOpen className={className} />;
    case 'library':
      return <Library className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'sprout':
      return <Sprout className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'pen-tool':
      return <PenTool className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'book-marked':
      return <BookMarked className={className} />;
    case 'microscope':
      return <Microscope className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export const SHOWCASE_ICON_OPTIONS = [
  { value: 'book-open', label: 'Buku / Kelas' },
  { value: 'library', label: 'Perpustakaan' },
  { value: 'sun', label: 'Lapangan / Outdoor' },
  { value: 'heart-pulse', label: 'UKS / Kesehatan' },
  { value: 'home', label: 'Mushola / Gedung' },
  { value: 'sprout', label: 'Kebun / Adiwiyata' },
  { value: 'compass', label: 'Pramuka' },
  { value: 'pen-tool', label: 'Literasi / Mading' },
  { value: 'music', label: 'Seni & Musik' },
  { value: 'trophy', label: 'Olahraga / Prestasi' },
  { value: 'book-marked', label: 'Tahfidz / BTQ' },
  { value: 'microscope', label: 'Sains / Lab' },
];
