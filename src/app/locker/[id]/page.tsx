'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { lockerStore } from '@/lib/store';
import { LockerData } from '@/types';
import { formatLockerNumber, formatDate } from '@/lib/utils';
import { sound } from '@/lib/sound';
import { 
  Share2, ExternalLink, ArrowLeft, Check, BookOpen, Clock, Zap
} from 'lucide-react';

export default function PublicLockerPage() {
  const params = useParams();
  const rawId = params?.id as string;
  const lockerId = parseInt(rawId, 10);

  const [locker, setLocker] = useState<LockerData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isNaN(lockerId) && lockerId >= 1 && lockerId <= 10000) {
      const data = lockerStore.getLocker(lockerId);
      setLocker(data);
    }
  }, [lockerId]);

  if (isNaN(lockerId) || lockerId < 1 || lockerId > 10000) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4 text-white">
        <h1 className="text-2xl font-mono font-bold">Box Not Found</h1>
        <p className="text-xs text-gray-400">Locker Earth contains exactly 10,000 boxes (#0001 to #10000).</p>
        <Link href="/" className="cyber-button-primary inline-flex px-5 py-2.5 rounded-xl text-xs font-bold">
          Return to Board
        </Link>
      </div>
    );
  }

  if (!locker) {
    return (
      <main className="min-h-screen bg-[#07080c] py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="max-w-xl mx-auto space-y-4 animate-pulse">
          <div className="h-6 bg-slate-800 rounded-xl w-32" />
          <div className="p-8 rounded-3xl border border-slate-800 bg-slate-900/50 h-64 flex items-center justify-center">
            <span className="text-xs font-mono text-sky-400">Loading Box #{rawId}...</span>
          </div>
        </div>
      </main>
    );
  }

  const isClaimed = locker.status === 'claimed';
  const isFounder = locker.number >= 1 && locker.number <= 4;

  const handleCopyLink = () => {
    sound.playClick();
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <main className="min-h-screen bg-[#07080c] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-white">
      <div className="max-w-md mx-auto space-y-5">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={() => sound.playClick()}
            className="flex items-center gap-2 text-xs font-mono text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Board</span>
          </Link>

          <button
            onClick={handleCopyLink}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono flex items-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-sky-400" />}
            <span>{copied ? 'Copied' : 'Share Box'}</span>
          </button>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-6 border border-slate-700/80 bg-[#121c2e]/90 space-y-4 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-mono font-black text-sky-400">
                {formatLockerNumber(locker.number)}
              </span>
              {isFounder && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  ✨ Founder
                </span>
              )}
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
              isClaimed ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {isClaimed ? 'Occupied Box' : 'Available · $0.50'}
            </span>
          </div>

          {locker.ownerAvatar ? (
            <div className="relative w-full h-56 rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-xl group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={locker.ownerAvatar} alt={locker.title || ''} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-mono text-white/90">
                <span className="font-bold">{locker.ownerName || 'Aryan Dadheech'}</span>
                <span className="bg-black/50 px-2 py-0.5 rounded-md text-[11px] backdrop-blur-sm">Permanent Grid</span>
              </div>
            </div>
          ) : (
            <div className="w-full h-32 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-4xl text-sky-400">
              {formatLockerNumber(locker.number)}
            </div>
          )}

          <div className="space-y-1.5 text-center bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60">
            <h1 className="text-lg font-bold">{locker.title || `Box ${formatLockerNumber(locker.number)}`}</h1>
            <p className="text-sm text-gray-200 leading-relaxed font-sans">
              {locker.message || 'Founder\'s space on the eternal board.'}
            </p>
            {locker.externalLink && (
              <div className="pt-1">
                <a
                  href={locker.externalLink.startsWith('http') ? locker.externalLink : `https://${locker.externalLink}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono text-sky-400 hover:underline inline-flex items-center gap-1.5"
                >
                  <span>Visit {locker.externalLink.replace(/^https?:\/\//, '')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* 📘 System Design Interview Handbook Space 📘 */}
          <div className="rounded-2xl p-4 bg-slate-900/90 border border-sky-500/30 space-y-3 text-left font-sans">
            <div className="flex items-center justify-between font-mono text-xs border-b border-slate-800 pb-2">
              <span className="font-bold text-sky-400 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> System Design Handbook
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                Top Company Q&amp;A
              </span>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              Curated high-frequency System Design interview questions &amp; complete architecture solutions asked by top tech companies and FAANG.
            </p>

            <div className="space-y-2 font-mono text-xs">
              <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60 flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold text-white block text-[11px]">Real-World Architecture Blueprints</span>
                  <span className="text-[10px] text-gray-400">URL Shortener, Distributed Cache, Rate Limiter, News Feed &amp; Video Transcoding.</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold text-white block text-[11px]">Core Trade-offs &amp; Cheat-sheets</span>
                  <span className="text-[10px] text-gray-400">CAP theorem, Sharding, Consistent Hashing, Replication &amp; Message Queues.</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-sky-950/40 border border-dashed border-sky-500/40 text-center font-mono text-xs text-sky-300">
              <span className="block font-bold">📄 Handbook Loading Space</span>
              <span className="text-[10px] text-gray-400 block pt-0.5">Ready for solid questions &amp; answers content</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-gray-400 font-mono">
            <span>Owner: <b className="text-white">{locker.ownerName || 'Aryan Dadheech'}</b></span>
            <span>{locker.claimedAt ? formatDate(locker.claimedAt) : 'Permanent'}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
