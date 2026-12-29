import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLockerNumber(num: number): string {
  return `#${num.toString().padStart(4, '0')}`;
}

export function formatCurrency(amountCents: number = 50): string {
  return `$${(amountCents / 100).toFixed(2)}`;
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function getDistrictForLocker(lockerNumber: number): number {
  if (lockerNumber < 1) return 1;
  if (lockerNumber > 10000) return 10;
  return Math.ceil(lockerNumber / 1000);
}
