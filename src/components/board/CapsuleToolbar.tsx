'use client';

import React from 'react';
import { 
  Search, LayoutGrid, Sparkles, CopyPlus, Crosshair, Plus, Minus, Moon, Sun 
} from 'lucide-react';
import { sound } from '@/lib/sound';

interface CapsuleToolbarProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSearchOpen: () => void;
  onBrowseOccupied: () => void;
  onGoldenBoxes: () => void;
  onSelectMultiple: () => void;
  onCenterTarget: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function CapsuleToolbar({
  zoom,
  onZoomIn,
  onZoomOut,
  onSearchOpen,
  onBrowseOccupied,
  onGoldenBoxes,
  onSelectMultiple,
  onCenterTarget,
  theme,
  onToggleTheme,
}: CapsuleToolbarProps) {
  const isDark = theme === 'dark';

  return (
    <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
      <div className={`p-1.5 rounded-full flex flex-col items-center gap-1 shadow-2xl backdrop-blur-xl border transition-colors ${
        isDark 
          ? 'bg-[#121c2e]/90 border-white/10 text-white' 
          : 'bg-white/95 border-slate-300 text-slate-800 shadow-slate-400/30'
      }`}>
        {/* Search */}
        <button
          onClick={() => {
            sound.playClick();
            onSearchOpen();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isDark ? 'hover:bg-white/10 text-gray-300 hover:text-white' : 'hover:bg-slate-200/70 text-slate-800'
          }`}
          title="Search by box # or keyword (/)"
        >
          <Search className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* 4 Squares: Browse Occupied */}
        <button
          onClick={() => {
            sound.playClick();
            onBrowseOccupied();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isDark ? 'hover:bg-white/10 text-gray-300 hover:text-white' : 'hover:bg-slate-200/70 text-slate-800'
          }`}
          title="Browse Occupied Boxes"
        >
          <LayoutGrid className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Golden Sparkle */}
        <button
          onClick={() => {
            sound.playClick();
            onGoldenBoxes();
          }}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
          title="Golden Squares"
        >
          <div className="w-6 h-6 rounded-lg bg-amber-400 flex items-center justify-center text-black shadow-md font-bold">
            <Sparkles className="w-4 h-4 fill-black" />
          </div>
        </button>

        {/* Multiple Select */}
        <button
          onClick={() => {
            sound.playClick();
            onSelectMultiple();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isDark ? 'hover:bg-white/10 text-gray-300 hover:text-white' : 'hover:bg-slate-200/70 text-slate-800'
          }`}
          title="Select multiple squares"
        >
          <CopyPlus className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Center Target */}
        <button
          onClick={() => {
            sound.playClick();
            onCenterTarget();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isDark ? 'hover:bg-white/10 text-gray-300 hover:text-white' : 'hover:bg-slate-200/70 text-slate-800'
          }`}
          title="Center on my box / reset"
        >
          <Crosshair className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Divider */}
        <div className={`w-6 h-[1.5px] my-1 ${isDark ? 'bg-white/15' : 'bg-slate-300'}`} />

        {/* Zoom In */}
        <button
          onClick={() => {
            sound.playClick();
            onZoomIn();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isDark ? 'hover:bg-white/10 text-gray-300 hover:text-white' : 'hover:bg-slate-200/70 text-slate-800'
          }`}
          title="Zoom in (+)"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Zoom Out */}
        <button
          onClick={() => {
            sound.playClick();
            onZoomOut();
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            isDark ? 'hover:bg-white/10 text-gray-300 hover:text-white' : 'hover:bg-slate-200/70 text-slate-800'
          }`}
          title="Zoom out (-)"
        >
          <Minus className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Zoom Percentage */}
        <span className={`text-[11px] font-mono font-bold py-1 ${isDark ? 'text-gray-300' : 'text-slate-900 font-extrabold'}`}>
          {(zoom * 100).toFixed(1)}%
        </span>

        {/* Theme Toggle Pill Capsule */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleTheme();
          }}
          className={`w-8 h-12 rounded-full mt-1 border flex flex-col items-center justify-center transition-all overflow-hidden ${
            isDark 
              ? 'bg-slate-800 border-cyan-400/50 text-cyan-400' 
              : 'bg-amber-100 border-amber-300 text-amber-600 shadow-sm'
          }`}
          title="Toggle Day/Night Theme"
        >
          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 fill-amber-500" />}
        </button>
      </div>
    </div>
  );
}
