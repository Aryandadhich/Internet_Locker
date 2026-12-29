'use client';

import React from 'react';
import { X, Sparkles, Box, CheckCircle2, Shield, Heart } from 'lucide-react';
import { sound } from '@/lib/sound';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowItWorksModal({ isOpen, onClose }: HowItWorksModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-lg glass-panel-glow rounded-3xl p-6 sm:p-8 text-white border border-cyber-blue/30 overflow-hidden max-h-[88vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-white hover:bg-surface-hover"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-cyber-blue/20 border border-cyber-blue/50 text-cyber-blue flex items-center justify-center mx-auto mb-2 shadow-glow-blue">
            <Box className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-mono font-bold text-white">How Locker Earth Works</h2>
          <p className="text-xs text-gray-400 mt-1 font-sans">
            Earth has land. The internet has lockers.
          </p>
        </div>

        <div className="overflow-y-auto pr-1 space-y-4 text-xs text-gray-300 font-sans leading-relaxed">
          <div className="p-4 rounded-2xl bg-surface-muted border border-surface-border space-y-1">
            <h4 className="font-bold text-cyber-blue font-mono text-sm">1. Explore the Board</h4>
            <p>
              The board contains <b>10,000 uniquely numbered boxes</b> (from #0001 to #10000). Drag to pan around, use the mouse wheel or zoom buttons (+/−) to zoom in and out, or click <b>Random</b> to discover occupied boxes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-muted border border-surface-border space-y-1">
            <h4 className="font-bold text-emerald-400 font-mono text-sm">2. Claim Your Space for $0.50</h4>
            <p>
              Tap any available box and click <b>Claim Box</b>. Regular boxes are $0.50. You pay once and own/edit your box for the lifetime of the platform. No recurring subscriptions or gas fees.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-muted border border-surface-border space-y-1">
            <h4 className="font-bold text-cyber-purple font-mono text-sm">3. Add Content & Share</h4>
            <p>
              Add an image or avatar, write a note (up to 220 characters), add a website link, and pick an accent color. Every box has a unique shareable link (e.g. <code>/locker/786</code>).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0a0d14] border border-surface-border text-[11px] text-gray-400 font-mono">
            ★ What this is: A fun, creative digital ownership & billboard space on the web. Not an NFT, crypto token, or investment.
          </div>
        </div>

        <div className="pt-4 border-t border-surface-border/60 mt-4 text-center">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-full cyber-button-primary py-2.5 rounded-xl text-xs font-bold"
          >
            Start Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
