'use client';

import { LockerData, LOCKER_COLORS, LockerColor } from '@/types';

const STORAGE_KEY = 'locker_earth_boxes_v4';

// 4 Reserved Founder Blocks (#1, #2, #3, #4)
const FOUNDER_PHOTO = '/founder.png';

function getInitialBoxes(): Record<number, Partial<LockerData>> {
  return {
    1: {
      status: 'claimed',
      ownerName: 'Founder',
      ownerAvatar: FOUNDER_PHOTO,
      title: 'Founder Box #0001',
      message: 'Founder\'s reserved block. Claim your $0.50 box today!',
      externalLink: 'https://lockerearth.com',
      claimedAt: '2026-01-01T00:00:00Z',
      isFeatured: true,
      color: 'gold',
    },
    2: {
      status: 'claimed',
      ownerName: 'Founder',
      ownerAvatar: FOUNDER_PHOTO,
      title: 'Founder Box #0002',
      message: 'Founder\'s reserved block. Claim your $0.50 box today!',
      externalLink: 'https://lockerearth.com',
      claimedAt: '2026-01-01T00:00:00Z',
      isFeatured: true,
      color: 'gold',
    },
    3: {
      status: 'claimed',
      ownerName: 'Founder',
      ownerAvatar: FOUNDER_PHOTO,
      title: 'Founder Box #0003',
      message: 'Founder\'s reserved block. Claim your $0.50 box today!',
      externalLink: 'https://lockerearth.com',
      claimedAt: '2026-01-01T00:00:00Z',
      isFeatured: true,
      color: 'gold',
    },
    4: {
      status: 'claimed',
      ownerName: 'Founder',
      ownerAvatar: FOUNDER_PHOTO,
      title: 'Founder Box #0004',
      message: 'Founder\'s reserved block. Claim your $0.50 box today!',
      externalLink: 'https://lockerearth.com',
      claimedAt: '2026-01-01T00:00:00Z',
      isFeatured: true,
      color: 'gold',
    },
  };
}

class LockerStore {
  private customLockers: Record<number, Partial<LockerData>> = {};
  private listeners: Array<() => void> = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.customLockers = JSON.parse(stored);
      } else {
        this.customLockers = getInitialBoxes();
        this.saveLockersToStorage();
      }
    } catch {
      this.customLockers = getInitialBoxes();
    }
  }

  private saveLockersToStorage() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.customLockers));
    } catch {
      // ignore
    }
    this.notify();
  }

  public subscribe(fn: () => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public getLocker(id: number): LockerData {
    const num = Math.max(1, Math.min(10000, Math.floor(id)));
    const districtId = Math.ceil(num / 1000);
    const custom = this.customLockers[num] || {};
    const defaultColor = LOCKER_COLORS[(num % LOCKER_COLORS.length)].id;

    return {
      id: num,
      number: num,
      districtId,
      status: (custom.status as 'available' | 'claimed') || 'available',
      ownerId: custom.ownerId || null,
      ownerName: custom.ownerName || null,
      ownerAvatar: custom.ownerAvatar || null,
      claimedAt: custom.claimedAt || null,
      color: (custom.color as LockerColor) || defaultColor,
      finish: 'metallic',
      title: custom.title || null,
      message: custom.message || null,
      externalLink: custom.externalLink || null,
      viewsCount: custom.viewsCount || (custom.status === 'claimed' ? 120 : 0),
      isFeatured: !!custom.isFeatured,
    };
  }

  public getAllClaimedLockers(): LockerData[] {
    const ids = Object.keys(this.customLockers).map(Number);
    return ids
      .filter((id) => this.customLockers[id]?.status === 'claimed')
      .map((id) => this.getLocker(id));
  }

  public getGlobalStats() {
    const claimed = Object.values(this.customLockers).filter((l) => l.status === 'claimed').length;
    const total = 10000;
    return {
      totalLockers: total,
      claimedLockers: claimed,
      availableLockers: total - claimed,
      reservedLockers: 0,
      percentClaimed: Number(((claimed / total) * 100).toFixed(2)),
      totalMemories: claimed,
    };
  }

  public claimLocker(
    lockerId: number,
    userId: string,
    ownerName: string,
    data?: Partial<LockerData>
  ): LockerData {
    this.customLockers[lockerId] = {
      ...this.customLockers[lockerId],
      status: 'claimed',
      ownerId: userId,
      ownerName: ownerName,
      claimedAt: new Date().toISOString(),
      title: data?.title || `Box #${lockerId.toString().padStart(4, '0')}`,
      message: data?.message || 'A fresh spot on Locker Earth.',
      ownerAvatar: data?.ownerAvatar || null,
      externalLink: data?.externalLink || null,
      color: data?.color || 'electric-blue',
    };

    this.saveLockersToStorage();
    return this.getLocker(lockerId);
  }

  public updateLockerCustomization(lockerId: number, data: Partial<LockerData>): LockerData {
    this.customLockers[lockerId] = {
      ...this.customLockers[lockerId],
      ...data,
    };
    this.saveLockersToStorage();
    return this.getLocker(lockerId);
  }
}

export const lockerStore = new LockerStore();
