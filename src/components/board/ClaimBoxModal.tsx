'use client';

import React, { useState, useEffect } from 'react';
import { LockerData } from '@/types';
import { formatLockerNumber } from '@/lib/utils';
import { sound } from '@/lib/sound';
import { X, Image as ImageIcon, Link as LinkIcon, ShieldCheck, CreditCard, ArrowLeft, Loader2 } from 'lucide-react';

interface ClaimBoxModalProps {
  locker: LockerData | null;
  isOpen: boolean;
  onClose: () => void;
  onClaimed: () => void;
  theme: 'dark' | 'light';
}

const MAX_BOXES_PER_USER = 2;

export function ClaimBoxModal({ locker, isOpen, onClose, theme }: ClaimBoxModalProps) {
  const [step, setStep] = useState<'customize' | 'checkout'>('customize');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [myBoxes, setMyBoxes] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem('my_user_claimed_boxes_v4') || '[]');
        setMyBoxes(stored);
      } catch {
        setMyBoxes([]);
      }
    }
  }, [isOpen]);

  if (!isOpen || !locker) return null;

  const isDark = theme === 'dark';
  const hasReachedLimit = myBoxes.length >= MAX_BOXES_PER_USER;

  const handleProceedToCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasReachedLimit) {
      alert(`Limit Reached: You have already claimed ${myBoxes.length} boxes. Maximum limit is 2 boxes per user.`);
      return;
    }
    sound.playClick();
    setStep('checkout');
  };

  const handleStripeCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boxNumber: locker.number,
          ownerName: 'Explorer',
          message: note.trim() || 'A fresh spot on the board.',
          ownerAvatar: imageUrl.trim() || '',
          externalLink: linkUrl.trim() || '',
        }),
      });

      const data = await res.json();

      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }

      setErrorMessage(data.error || 'Please add your STRIPE_SECRET_KEY in .env.local to enable real payments.');
    } catch {
      setErrorMessage('Stripe API ready. Connect your STRIPE_SECRET_KEY in .env.local.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert('File size must be under 1 MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-100">
      <div 
        className={`relative w-full max-w-sm rounded-3xl p-6 shadow-2xl border transition-colors ${
          isDark 
            ? 'bg-[#121c2e] border-slate-700 text-white' 
            : 'bg-white border-gray-200 text-slate-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Step 1: Customization Form */}
        {step === 'customize' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-xl font-bold tracking-tight font-mono">
                  Box {formatLockerNumber(locker.number)}
                </h2>
                <span className="text-[11px] text-sky-400 font-mono">
                  {hasReachedLimit 
                    ? `🚫 Max limit reached (${myBoxes.length}/2 boxes)` 
                    : `✨ $0.50 USD · (${myBoxes.length}/2 claimed)`}
                </span>
              </div>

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

            {hasReachedLimit && (
              <div className="p-3 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-mono space-y-1">
                <span className="font-bold block">🚫 Limit Reached (Max 2 Boxes)</span>
                <span className="text-[11px] text-gray-300 block">
                  You already own {myBoxes.length} boxes (#{myBoxes.map(id => formatLockerNumber(id)).join(', #')}). Each user is allowed up to 2 boxes.
                </span>
              </div>
            )}

            <form onSubmit={handleProceedToCheckout} className="space-y-3 pt-1">
              {/* Dashed Add image box */}
              <label className={`w-full h-24 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${
                imageUrl ? 'border-sky-500' : (isDark ? 'border-slate-600 hover:border-sky-400 bg-slate-800/50' : 'border-gray-300 hover:border-blue-500 bg-gray-50')
              }`}>
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt="Uploaded" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <span className={`text-sm font-bold block ${isDark ? 'text-white' : 'text-gray-800'}`}>Add image</span>
                      <span className="text-xs text-gray-400">Under 1 MB</span>
                    </div>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>

              {/* Paste Image URL toggle */}
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="text-[11px] text-sky-400 hover:underline"
                >
                  {showUrlInput ? 'Hide URL input' : 'Paste image URL instead'}
                </button>
              </div>

              {showUrlInput && (
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className={`w-full rounded-xl px-3.5 py-2 text-xs outline-none border transition-colors ${
                    isDark ? 'bg-slate-800/80 border-slate-700 text-white focus:border-sky-400' : 'bg-gray-50 border-gray-300 text-gray-900 focus:border-blue-500'
                  }`}
                />
              )}

              {/* Add a link */}
              <div className="relative">
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="Add a link (optional)"
                  className={`w-full rounded-xl pl-9 pr-3.5 py-2.5 text-xs outline-none border transition-colors ${
                    isDark ? 'bg-slate-800/80 border-slate-700 text-white placeholder-gray-400 focus:border-sky-400' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                  }`}
                />
                <LinkIcon className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>

              {/* Write a note */}
              <div className="space-y-1">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Write a note..."
                  maxLength={220}
                  rows={3}
                  className={`w-full rounded-xl p-3 text-xs outline-none border resize-none transition-colors ${
                    isDark ? 'bg-slate-800/80 border-slate-700 text-white placeholder-gray-400 focus:border-sky-400' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                  }`}
                />
                <div className="text-right text-[11px] text-gray-400 font-mono">
                  {note.length} / 220 characters
                </div>
              </div>

              {/* Proceed CTA */}
              <button
                type="submit"
                disabled={hasReachedLimit}
                className={`w-full py-3 rounded-2xl text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
                  hasReachedLimit 
                    ? 'bg-slate-800 text-gray-500 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white active:scale-[0.99] cursor-pointer'
                }`}
              >
                <span>Proceed to Payment · $0.50</span>
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Real Stripe Checkout Redirect Screen */}
        {step === 'checkout' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setStep('customize')}
                  className="p-1 rounded-lg text-gray-400 hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h3 className="text-sm font-bold font-mono text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Stripe Checkout
                </h3>
              </div>
              <span className="text-xs font-mono text-sky-400 font-bold">Box {formatLockerNumber(locker.number)}</span>
            </div>

            {/* Order Summary */}
            <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">1x Permanent Box Square</span>
                <span className="text-[10px] text-gray-400">Box {formatLockerNumber(locker.number)} · Cyberspace Grid</span>
              </div>
              <div className="text-right">
                <span className="text-base font-black text-emerald-400 font-mono">$0.50</span>
                <span className="text-[10px] text-gray-400 block font-mono">USD</span>
              </div>
            </div>

            {/* Payment Method Badges */}
            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-xs font-mono text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-sky-400 font-bold">
                <CreditCard className="w-4 h-4" />
                <span>Credit / Debit Card, Apple Pay, Google Pay</span>
              </div>
              <p className="text-[11px] text-gray-400">
                You will be redirected to official Stripe Checkout for 256-bit encrypted secure payment.
              </p>
            </div>

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-200 text-[11px] font-mono">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleStripeCheckout} className="space-y-2.5 font-mono text-xs">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 active:scale-[0.99] text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting Stripe...</span>
                  </>
                ) : (
                  <span>Pay $0.50 USD via Stripe</span>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
