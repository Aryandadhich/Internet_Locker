export type LockerColor =
  | 'electric-blue'
  | 'neon-purple'
  | 'emerald-green'
  | 'sunset-orange'
  | 'rose-pink'
  | 'gold'
  | 'cyan'
  | 'crimson-red';

export interface LockerColorOption {
  id: LockerColor;
  name: string;
  hex: string;
  glow: string;
  borderHex: string;
}

export const LOCKER_COLORS: LockerColorOption[] = [
  { id: 'electric-blue', name: 'Electric Blue', hex: '#00f0ff', glow: 'rgba(0, 240, 255, 0.6)', borderHex: '#00c4d1' },
  { id: 'neon-purple', name: 'Neon Purple', hex: '#b026ff', glow: 'rgba(176, 38, 255, 0.6)', borderHex: '#8e1ecc' },
  { id: 'emerald-green', name: 'Emerald Green', hex: '#10b981', glow: 'rgba(16, 185, 129, 0.6)', borderHex: '#059669' },
  { id: 'sunset-orange', name: 'Sunset Orange', hex: '#f97316', glow: 'rgba(249, 115, 22, 0.6)', borderHex: '#ea580c' },
  { id: 'rose-pink', name: 'Rose Pink', hex: '#ff007f', glow: 'rgba(255, 0, 127, 0.6)', borderHex: '#db006d' },
  { id: 'gold', name: 'Cyber Gold', hex: '#f59e0b', glow: 'rgba(245, 158, 11, 0.6)', borderHex: '#d97706' },
  { id: 'cyan', name: 'Pure Cyan', hex: '#00e5ff', glow: 'rgba(0, 229, 255, 0.6)', borderHex: '#00b8cc' },
  { id: 'crimson-red', name: 'Crimson Red', hex: '#ef4444', glow: 'rgba(239, 68, 68, 0.6)', borderHex: '#dc2626' },
];

export interface LockerData {
  id: number;
  number: number;
  districtId: number;
  status: 'available' | 'claimed';
  ownerId?: string | null;
  ownerName?: string | null;
  ownerAvatar?: string | null;
  claimedAt?: string | null;
  color: LockerColor;
  finish?: string;
  title?: string | null;
  message?: string | null;
  externalLink?: string | null;
  viewsCount?: number;
  isFeatured?: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  role: 'user' | 'admin';
}

export interface GlobalStats {
  totalLockers: number;
  claimedLockers: number;
  availableLockers: number;
  reservedLockers: number;
  percentClaimed: number;
  totalMemories: number;
}
