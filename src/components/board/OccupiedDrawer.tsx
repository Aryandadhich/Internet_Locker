'use client';

import React from 'react';
import { LockerData } from '@/types';
import { lockerStore } from '@/lib/store';
import { formatLockerNumber } from '@/lib/utils';
import { sound } from '@/lib/sound';
import { X, Sparkles } from 'lucide-react';

interface OccupiedDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBox: (locker: LockerData) => void;
  theme: 'dark' | 'light';
}

export function OccupiedDrawer({ isOpen, onClose, onSelectBox, theme }: OccupiedDrawerProps) {
  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const claimedList = lockerStore.getAllClaimedLockers();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className={`relative w-full max-w-md rounded-2xl p-6 shadow-2xl border max-h-[85vh] flex flex-col transition-colors ${
          isDark 
            ? 'bg-[#152033] border-slate-700 text-white' 
            : 'bg-white border-gray-200 text-slate-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
          <div>
            <h2 className="text-lg font-bold">Occupied Boxes</h2>
            <p className="text-xs text-gray-400">{claimedList.length} of 10,000 claimed</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto pr-1 py-4 space-y-2.5 flex-1">
          {claimedList.map((lk) => (
            <button
              key={lk.id}
              onClick={() => {
                sound.playClick();
                onSelectBox(lk);
                onClose();
              }}
              className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition-all ${
                isDark ? 'bg-slate-800/80 border-slate-700 hover:border-sky-400' : 'bg-gray-50 border-gray-200 hover:border-blue-500'
              }`}
            >
              <div className="flex items-center gap-3">
                {lk.ownerAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lk.ownerAvatar} alt="" className="w-10 h-10 rounded-lg object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-sky-900 text-sky-400 font-bold font-mono text-xs flex items-center justify-center">
                    {formatLockerNumber(lk.number)}
                  </div>
                )}
                <div>
                  <span className="font-bold text-xs block">{lk.title || `Box ${formatLockerNumber(lk.number)}`}</span>
                  <span className="text-[11px] text-gray-400 line-clamp-1">{lk.message || 'No note'}</span>
                </div>
              </div>

              <span className="text-xs font-mono font-bold text-sky-400">
                {formatLockerNumber(lk.number)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
