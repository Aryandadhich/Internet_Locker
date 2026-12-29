'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ModernBoard } from '@/components/board/ModernBoard';
import { CapsuleToolbar } from '@/components/board/CapsuleToolbar';
import { ClaimBoxModal } from '@/components/board/ClaimBoxModal';
import { OccupiedBoxModal } from '@/components/board/OccupiedBoxModal';
import { SearchModal } from '@/components/board/SearchModal';
import { OccupiedDrawer } from '@/components/board/OccupiedDrawer';
import { HowItWorksModal } from '@/components/board/HowItWorksModal';
import { LockerData } from '@/types';
import { lockerStore } from '@/lib/store';
import { sound } from '@/lib/sound';

export default function OneBuckBoardLockerEarthPage() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [zoom, setZoom] = useState<number>(0.587); // 58.7% default zoom as in screenshots
  const [selectedLocker, setSelectedLocker] = useState<LockerData | null>(null);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [isOccupiedModalOpen, setIsOccupiedModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isOccupiedDrawerOpen, setIsOccupiedDrawerOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [targetLockerNumber, setTargetLockerNumber] = useState<number | null>(42);

  // Sync theme
  const toggleTheme = () => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectBox = (locker: LockerData) => {
    setSelectedLocker(locker);
    if (locker.status === 'claimed') {
      setIsOccupiedModalOpen(true);
    } else {
      setIsClaimModalOpen(true);
    }
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(3))));
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(0.1, Number((z - 0.15).toFixed(3))));
  };

  const handleGoldenBoxes = () => {
    sound.playClick();
    // Jump to special box #777
    setTargetLockerNumber(777);
    const lk = lockerStore.getLocker(777);
    handleSelectBox(lk);
  };

  const handleCenterTarget = () => {
    sound.playClick();
    setTargetLockerNumber(1);
    setZoom(0.587);
  };

  const handleSearchJump = (num: number) => {
    setTargetLockerNumber(num);
    const lk = lockerStore.getLocker(num);
    handleSelectBox(lk);
  };

  return (
    <main className={`relative w-full h-screen overflow-hidden select-none ${
      theme === 'dark' ? 'bg-[#0b1122] text-white' : 'bg-[#dbeafe] text-slate-900'
    }`}>
      {/* Interactive Pan & Zoom Board Grid (10,000 Boxes) */}
      <ModernBoard
        onSelectLocker={handleSelectBox}
        targetLockerNumber={targetLockerNumber}
        theme={theme}
        zoom={zoom}
        setZoom={setZoom}
      />

      {/* Floating Vertical Capsule Toolbar on Left (Exact replica of Image 1, 2, 3, 4) */}
      <CapsuleToolbar
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onSearchOpen={() => setIsSearchOpen(true)}
        onBrowseOccupied={() => setIsOccupiedDrawerOpen(true)}
        onGoldenBoxes={handleGoldenBoxes}
        onSelectMultiple={() => {
          alert('Tap opposite corners on the board to select a block of squares.');
        }}
        onCenterTarget={handleCenterTarget}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Subtle Bottom Right Legal Links (Exact replica of Image 1 & 3) */}
      <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2">
        <div className={`px-3 py-1 rounded-full text-xs font-mono font-medium shadow-md backdrop-blur-md border ${
          theme === 'dark' ? 'bg-slate-900/80 border-slate-700 text-gray-300' : 'bg-white/80 border-gray-200 text-gray-700'
        }`}>
          <Link href="/terms" className="hover:underline mr-2">Terms</Link>
          <Link href="/privacy" className="hover:underline">Privacy</Link>
        </div>
      </div>

      {/* Claim Available Box Modal (Exact replica of Image 2) */}
      <ClaimBoxModal
        locker={selectedLocker}
        isOpen={isClaimModalOpen}
        onClose={() => setIsClaimModalOpen(false)}
        onClaimed={() => {
          // Refresh
        }}
        theme={theme}
      />

      {/* Occupied Box View Modal (Exact replica of Image 4) */}
      <OccupiedBoxModal
        locker={selectedLocker}
        isOpen={isOccupiedModalOpen}
        onClose={() => setIsOccupiedModalOpen(false)}
        theme={theme}
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSearchSubmit={handleSearchJump}
        theme={theme}
      />

      {/* Occupied Boxes Drawer */}
      <OccupiedDrawer
        isOpen={isOccupiedDrawerOpen}
        onClose={() => setIsOccupiedDrawerOpen(false)}
        onSelectBox={handleSelectBox}
        theme={theme}
      />

      {/* How It Works Guide Modal */}
      <HowItWorksModal
        isOpen={isHowItWorksOpen}
        onClose={() => setIsHowItWorksOpen(false)}
      />
    </main>
  );
}
