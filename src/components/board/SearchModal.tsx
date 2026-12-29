'use client';

import React, { useState } from 'react';
import { X, Search } from 'lucide-react';
import { sound } from '@/lib/sound';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearchSubmit: (boxNum: number) => void;
  theme: 'dark' | 'light';
}

export function SearchModal({ isOpen, onClose, onSearchSubmit, theme }: SearchModalProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;
  const isDark = theme === 'dark';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.replace(/[^0-9]/g, '');
    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 1 && num <= 10000) {
      sound.playClick();
      onSearchSubmit(num);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className={`relative w-full max-w-sm rounded-2xl p-6 shadow-2xl border transition-colors ${
          isDark 
            ? 'bg-[#152033] border-slate-700 text-white' 
            : 'bg-white border-gray-200 text-slate-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-lg font-bold">Search Board</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter box number #1 - #10000..."
              autoFocus
              className={`w-full rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none border transition-colors ${
                isDark ? 'bg-slate-800 border-slate-700 text-white focus:border-sky-400' : 'bg-gray-50 border-gray-300 text-gray-900 focus:border-blue-500'
              }`}
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1d3557] hover:bg-[#1a4073] text-white text-xs font-bold transition-all"
          >
            Jump to Box
          </button>
        </form>
      </div>
    </div>
  );
}
