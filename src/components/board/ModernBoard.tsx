'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LockerData } from '@/types';
import { lockerStore } from '@/lib/store';
import { sound } from '@/lib/sound';

interface ModernBoardProps {
  onSelectLocker: (locker: LockerData) => void;
  targetLockerNumber: number | null;
  theme: 'dark' | 'light';
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
}

const TOTAL_LOCKERS = 10000;
const COLS = 100; // 100x100 grid = 10,000 boxes
const CELL_SIZE = 52; // px per box cell

export function ModernBoard({
  onSelectLocker,
  targetLockerNumber,
  theme,
  zoom,
  setZoom,
}: ModernBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredBox, setHoveredBox] = useState<number | null>(null);

  const panRef = useRef(pan);
  panRef.current = pan;

  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const didMoveRef = useRef(false);

  // High-speed cached assets & animation frame id
  const imageCache = useRef<Map<string, HTMLImageElement>>(new Map());
  const rafId = useRef<number | null>(null);
  const glowPhase = useRef<number>(0);

  // Center on locker
  const centerOnLocker = useCallback((lockerNum: number) => {
    if (!containerRef.current) return;
    const clamped = Math.max(1, Math.min(TOTAL_LOCKERS, lockerNum));
    const idx = clamped - 1;
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);

    const cellX = col * CELL_SIZE + CELL_SIZE / 2;
    const cellY = row * CELL_SIZE + CELL_SIZE / 2;

    const rect = containerRef.current.getBoundingClientRect();
    const newPanX = rect.width / 2 - cellX * zoomRef.current;
    const newPanY = rect.height / 2 - cellY * zoomRef.current;

    setPan({ x: newPanX, y: newPanY });
  }, []);

  // Initial load center
  useEffect(() => {
    const target = targetLockerNumber || 1;
    centerOnLocker(target);
  }, [centerOnLocker, targetLockerNumber]);

  // Pre-load images
  useEffect(() => {
    const claimed = lockerStore.getAllClaimedLockers();
    claimed.forEach((lk) => {
      const imgUrl = lk.ownerAvatar;
      if (imgUrl && !imageCache.current.has(imgUrl)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = imgUrl;
        img.onload = () => {
          imageCache.current.set(imgUrl, img);
          scheduleRender();
        };
      }
    });
  }, []);

  // Blistering Fast Infinite Grid Canvas Renderer (Never Disappears at any zoom or direction)
  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Fast background clear
    ctx.fillStyle = theme === 'dark' ? '#0b1122' : '#dbeafe';
    ctx.fillRect(0, 0, width, height);

    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Infinite Viewport Bounds (seamless in all directions, no cutoff)
    const viewLeft = Math.floor(-pan.x / zoom / CELL_SIZE) - 2;
    const viewRight = Math.ceil((width - pan.x) / zoom / CELL_SIZE) + 2;
    const viewTop = Math.floor(-pan.y / zoom / CELL_SIZE) - 2;
    const viewBottom = Math.ceil((height - pan.y) / zoom / CELL_SIZE) + 2;

    const isDark = theme === 'dark';
    const showPrice = zoom >= 0.28;
    const showMicroDot = zoom < 0.28 && zoom >= 0.08;

    glowPhase.current = (glowPhase.current + 0.04) % (Math.PI * 2);
    const pulseGlow = Math.sin(glowPhase.current) * 0.3 + 0.7;

    for (let r = viewTop; r <= viewBottom; r++) {
      for (let c = viewLeft; c <= viewRight; c++) {
        const x = c * CELL_SIZE;
        const y = r * CELL_SIZE;

        // Wrap coordinates seamlessly across infinite grid
        const wrappedC = ((c % COLS) + COLS) % COLS;
        const wrappedR = ((r % COLS) + COLS) % COLS;
        const boxNum = wrappedR * COLS + wrappedC + 1;

        const isOriginBlock = r >= 0 && r < COLS && c >= 0 && c < COLS;
        const isFounderBox = isOriginBlock && boxNum >= 1 && boxNum <= 4;
        const isHovered = hoveredBox === boxNum && isOriginBlock;
        const data = isOriginBlock ? lockerStore.getLocker(boxNum) : null;
        const isClaimed = data ? data.status === 'claimed' : false;

        if (isClaimed && data) {
          // Occupied Box Image or Graphic
          if (data.ownerAvatar && imageCache.current.has(data.ownerAvatar)) {
            const img = imageCache.current.get(data.ownerAvatar);
            if (img) {
              ctx.drawImage(img, x, y, CELL_SIZE, CELL_SIZE);
            }
          } else {
            ctx.fillStyle = isDark ? '#1e293b' : '#bfdbfe';
            ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);

            ctx.fillStyle = '#00f0ff';
            ctx.font = 'bold 14px -apple-system, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(data.ownerName ? data.ownerName.charAt(0).toUpperCase() : '★', x + CELL_SIZE / 2, y + CELL_SIZE / 2);
          }

          // Founder Pulse Glow Border
          if (isFounderBox) {
            ctx.strokeStyle = `rgba(251, 191, 36, ${pulseGlow})`;
            ctx.lineWidth = 2.5;
            ctx.strokeRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
          }
        } else {
          // Unoccupied Box
          const isGreenTile = (wrappedR + wrappedC) % 3 === 0;
          if (isDark) {
            ctx.fillStyle = isHovered ? '#1e293b' : (isGreenTile ? '#111b2b' : '#0e1726');
          } else {
            ctx.fillStyle = isHovered ? '#bbf7d0' : (isGreenTile ? '#c4e3cb' : '#bfdbfe');
          }
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);

          // Fast $0.50 label or Micro Dot
          if (showPrice) {
            ctx.fillStyle = isDark ? (isHovered ? '#38bdf8' : '#334155') : (isHovered ? '#0f766e' : '#2563eb');
            ctx.font = 'bold 11px -apple-system, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('$0.50', x + CELL_SIZE / 2, y + CELL_SIZE / 2);
          } else if (showMicroDot) {
            ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(37, 99, 235, 0.4)';
            ctx.beginPath();
            ctx.arc(x + CELL_SIZE / 2, y + CELL_SIZE / 2, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Cell Border
        ctx.strokeStyle = isHovered 
          ? '#38bdf8' 
          : (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.4)');
        ctx.lineWidth = isHovered ? 2 : 1;
        ctx.strokeRect(x, y, CELL_SIZE, CELL_SIZE);
      }
    }

    ctx.restore();
  }, [pan, zoom, hoveredBox, theme]);

  const scheduleRender = useCallback(() => {
    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(drawFrame);
  }, [drawFrame]);

  useEffect(() => {
    scheduleRender();
    const unsub = lockerStore.subscribe(() => {
      scheduleRender();
    });
    return () => {
      unsub();
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [scheduleRender]);

  // High-Performance Pointer Listeners
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    didMoveRef.current = false;
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingRef.current) {
      const newX = e.clientX - dragStartRef.current.x;
      const newY = e.clientY - dragStartRef.current.y;
      if (Math.hypot(newX - pan.x, newY - pan.y) > 4) {
        didMoveRef.current = true;
      }
      setPan({ x: newX, y: newY });
      return;
    }

    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - pan.x;
    const mouseY = e.clientY - rect.top - pan.y;

    const col = Math.floor(mouseX / zoom / CELL_SIZE);
    const row = Math.floor(mouseY / zoom / CELL_SIZE);

    const wrappedC = ((col % COLS) + COLS) % COLS;
    const wrappedR = ((row % COLS) + COLS) % COLS;
    const num = wrappedR * COLS + wrappedC + 1;
    setHoveredBox(num);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleClick = (e: React.MouseEvent) => {
    if (didMoveRef.current) return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - pan.x;
    const mouseY = e.clientY - rect.top - pan.y;

    const col = Math.floor(mouseX / zoom / CELL_SIZE);
    const row = Math.floor(mouseY / zoom / CELL_SIZE);

    const wrappedC = ((col % COLS) + COLS) % COLS;
    const wrappedR = ((row % COLS) + COLS) % COLS;
    const num = wrappedR * COLS + wrappedC + 1;

    sound.playClick();
    const data = lockerStore.getLocker(num);
    onSelectLocker(data);
  };

  // Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.002;
    const newZoom = Math.max(0.08, Math.min(2.5, zoom + delta));

    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const panFactor = (newZoom - zoom) / zoom;
    const newPanX = pan.x - (mouseX - pan.x) * panFactor;
    const newPanY = pan.y - (mouseY - pan.y) * panFactor;

    setZoom(newZoom);
    setPan({ x: newPanX, y: newPanY });
  };

  // Native Mobile Touch Gestures with Zero Latency
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchDistRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    didMoveRef.current = false;
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y,
      };
    } else if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchDistRef.current = dist;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    didMoveRef.current = true;
    if (e.touches.length === 1 && touchStartRef.current) {
      setPan({
        x: e.touches[0].clientX - touchStartRef.current.x,
        y: e.touches[0].clientY - touchStartRef.current.y,
      });
    } else if (e.touches.length === 2 && touchDistRef.current) {
      const newDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const factor = newDist / touchDistRef.current;
      setZoom((z) => Math.max(0.08, Math.min(2.5, z * factor)));
      touchDistRef.current = newDist;
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
      style={{ touchAction: 'none' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
    </div>
  );
}
