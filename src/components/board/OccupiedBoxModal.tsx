'use client';

import React, { useState } from 'react';
import { LockerData } from '@/types';
import { formatLockerNumber } from '@/lib/utils';
import { sound } from '@/lib/sound';
import { X, Heart, MessageCircle, Check, ExternalLink } from 'lucide-react';

interface OccupiedBoxModalProps {
  locker: LockerData | null;
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export function OccupiedBoxModal({ locker, isOpen, onClose, theme }: OccupiedBoxModalProps) {
  const [likes, setLikes] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !locker) return null;

  const isDark = theme === 'dark';

  const handleCopyLink = () => {
    sound.playClick();
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}/locker/${locker.number}`;
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLike = () => {
    sound.playClick();
    if (!hasLiked) {
      setLikes((l) => l + 1);
      setHasLiked(true);
    } else {
      setLikes((l) => Math.max(0, l - 1));
      setHasLiked(false);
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
        {/* Header */}
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-xl font-bold tracking-tight">
            Box {formatLockerNumber(locker.number)}
          </h2>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body (Exact replica of Image 4) */}
        <div className="space-y-4 pt-1">
          {/* Centered Image */}
          {locker.ownerAvatar ? (
            <div className="w-40 h-40 mx-auto rounded-xl overflow-hidden border border-slate-700 shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={locker.ownerAvatar} alt={locker.title || 'Box Image'} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-32 h-32 mx-auto rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-3xl font-mono font-bold text-sky-400">
              {formatLockerNumber(locker.number)}
            </div>
          )}

          {/* Note & Link */}
          <div className="text-left space-y-1">
            <p className="text-sm font-medium leading-relaxed">
              {locker.message || 'Hello 👋'}
            </p>

            {locker.externalLink && (
              <div>
                <a
                  href={locker.externalLink.startsWith('http') ? locker.externalLink : `https://${locker.externalLink}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-amber-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>{locker.externalLink.replace(/^https?:\/\//, '')}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            <div className="text-xs text-gray-400 font-mono pt-1">
              Box {formatLockerNumber(locker.number)}
            </div>
          </div>

          {/* Copy Public Link Button */}
          <button
            onClick={handleCopyLink}
            className={`w-full py-2.5 rounded-xl border text-xs font-semibold text-center transition-all flex items-center justify-center gap-2 ${
              isDark 
                ? 'border-slate-700 hover:bg-slate-800 text-gray-200' 
                : 'border-gray-300 hover:bg-gray-100 text-gray-800'
            }`}
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : null}
            <span>{copied ? 'Link Copied to Clipboard' : 'Copy public link'}</span>
          </button>

          {/* Reactions Footer: Heart & Comment */}
          <div className="flex items-center gap-6 pt-2 border-t border-slate-700/60 text-xs text-gray-400">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 transition-colors ${hasLiked ? 'text-rose-500 font-bold' : 'hover:text-white'}`}
            >
              <Heart className={`w-4 h-4 ${hasLiked ? 'fill-rose-500' : ''}`} />
              <span>{likes}</span>
            </button>

            <button
              onClick={() => alert('Comments enabled for verified box visitors.')}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>0</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
