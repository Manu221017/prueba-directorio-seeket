'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import PublicServiceCard from './PublicServiceCard';
import { PublicServiceEntry } from '@/lib/types';
import { ChevronDown, ChevronUp, Play, Volume2, VolumeX, Heart } from 'lucide-react';

interface VideoFeedProps {
  services: PublicServiceEntry[];
  onViewStrategy: (service: PublicServiceEntry) => void;
  onViewProfile?: (profileId: string) => void;
  suppressBackgroundPlayback?: boolean;
  resultsKey?: string;
  isFavorite?: (profileId: string) => boolean;
  onToggleFavorite?: (profileId: string) => void;
}

const SCROLL_DEBOUNCE_MS = 320;

function shouldUseGesturePaging() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
}

function canPreloadNeighborVideos() {
  if (typeof navigator === 'undefined') return false;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g') return false;
  return true;
}

export default function VideoFeed({
  services,
  onViewStrategy,
  onViewProfile,
  suppressBackgroundPlayback = false,
  resultsKey,
  isFavorite,
  onToggleFavorite,
}: VideoFeedProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [videoMuted, setVideoMuted] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const bgVideoRef = useRef<HTMLVideoElement>(null);
  const mutedSnapshotRef = useRef(true);
  const indexRef = useRef(0);
  const lastScrollTimeRef = useRef(0);

  indexRef.current = currentIndex;

  useEffect(() => {
    setCurrentIndex(0);
    indexRef.current = 0;
  }, [resultsKey]);

  const currentService = services[currentIndex];

  useEffect(() => {
    const v = bgVideoRef.current;
    if (!v) return;
    if (suppressBackgroundPlayback) {
      mutedSnapshotRef.current = videoMuted;
      void v.pause();
      v.muted = true;
      setVideoMuted(true);
    } else {
      setVideoMuted(mutedSnapshotRef.current);
      void v.play().catch(() => {});
    }
  }, [suppressBackgroundPlayback, videoMuted]);

  useEffect(() => {
    if (services.length > 0 && currentIndex >= services.length) {
      setCurrentIndex(Math.max(0, services.length - 1));
    }
  }, [services.length, currentIndex]);

  const goNext = useCallback(() => {
    if (indexRef.current < services.length - 1) {
      setDirection(1);
      setCurrentIndex(prev => prev + 1);
      lastScrollTimeRef.current = Date.now();
    }
  }, [services.length]);

  const goPrev = useCallback(() => {
    if (indexRef.current > 0) {
      setDirection(-1);
      setCurrentIndex(prev => prev - 1);
      lastScrollTimeRef.current = Date.now();
    }
  }, []);

  const handleViewStrategy = useCallback(() => {
    if (currentService) onViewStrategy(currentService);
  }, [currentService, onViewStrategy]);

  const handleViewProfile = useCallback(() => {
    if (currentService?.profile_id) onViewProfile?.(currentService.profile_id);
  }, [currentService, onViewProfile]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let startY = 0;
    let touchHandled = false;

    const handleWheel = (e: WheelEvent) => {
      if (!shouldUseGesturePaging()) return;
      e.preventDefault();
      const now = Date.now();
      if (now - lastScrollTimeRef.current < SCROLL_DEBOUNCE_MS) return;

      const i = indexRef.current;
      if (e.deltaY > 0 && i < services.length - 1) {
        goNext();
      } else if (e.deltaY < 0 && i > 0) {
        goPrev();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!shouldUseGesturePaging()) return;
      startY = e.touches[0].clientY;
      touchHandled = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!shouldUseGesturePaging() || touchHandled) return;
      e.preventDefault();

      const currentY = e.touches[0].clientY;
      const diff = startY - currentY;
      const i = indexRef.current;

      if (Math.abs(diff) > 50) {
        touchHandled = true;
        if (diff > 0 && i < services.length - 1) {
          goNext();
        } else if (diff < 0 && i > 0) {
          goPrev();
        }
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('touchstart', handleTouchStart);
    container.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
    };
  }, [services.length, goNext, goPrev]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev]);

  if (!currentService) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-white/50">No hay proveedores que coincidan</p>
      </div>
    );
  }

  const slideVariants = {
    next: {
      initial: { opacity: 0, y: 80, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -80, scale: 0.98 },
    },
    prev: {
      initial: { opacity: 0, y: -80, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: 80, scale: 0.98 },
    },
  };

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const reducedMotion = useReducedMotion();
  const v = reducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : direction === 1
      ? slideVariants.next
      : slideVariants.prev;
  const spring = reducedMotion
    ? { duration: 0.15 }
    : { type: 'spring' as const, stiffness: 400, damping: 32 };
  const progressLabel = `${currentIndex + 1}`.padStart(2, '0');
  const totalLabel = `${services.length}`.padStart(2, '0');

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const neighborVideos = useMemo(() => {
    if (!canPreloadNeighborVideos()) return [];
    const urls: string[] = [];
    for (const i of [currentIndex - 1, currentIndex + 1]) {
      const s = services[i];
      if (s?.video_portfolio) urls.push(s.video_portfolio);
    }
    return urls;
  }, [services, currentIndex]);

  const currentIsFavorite = currentService ? (isFavorite?.(currentService.profile_id) ?? false) : false;

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      {neighborVideos.map((url) => (
        <video key={url} src={url} muted preload="auto" className="hidden" aria-hidden />
      ))}
      <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2 rounded-lg border border-white/[0.12] bg-black/[0.36] px-2.5 py-1.5 backdrop-blur-xl sm:left-4 sm:top-4">
        <span className="brand-display text-sm leading-none text-seeket-orange">{progressLabel}</span>
        <span className="h-3 w-px bg-white/[0.18]" aria-hidden />
        <span className="brand-display text-sm leading-none text-white/[0.55]">{totalLabel}</span>
      </div>
      <div
        className="pointer-events-none absolute right-3 top-3 z-20 hidden items-center gap-1.5 rounded-lg border border-white/[0.1] bg-black/[0.32] px-2.5 py-1.5 backdrop-blur-xl lg:flex"
        aria-hidden
      >
        <kbd className="rounded border border-white/[0.14] bg-white/[0.08] px-1.5 py-0.5 font-sans text-[10px] font-semibold leading-none text-white/70">
          ↑
        </kbd>
        <kbd className="rounded border border-white/[0.14] bg-white/[0.08] px-1.5 py-0.5 font-sans text-[10px] font-semibold leading-none text-white/70">
          ↓
        </kbd>
        <span className="text-[10px] font-medium text-white/45">navegar</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentIndex}
          initial={v.initial}
          animate={v.animate}
          exit={v.exit}
          transition={spring}
          className="custom-scrollbar absolute inset-0 flex flex-col items-center gap-3 overflow-y-auto px-3 pb-16 pt-12 sm:px-5 md:flex-row md:items-center md:justify-center md:gap-4 md:overflow-y-auto md:pb-14 md:pt-12 lg:gap-6 lg:px-8"
        >
          <div className="relative aspect-[4/5] w-full max-w-[16.5rem] shrink-0 overflow-hidden rounded-lg border border-white/[0.16] bg-black/50 shadow-[0_22px_70px_rgba(0,0,0,0.48)] sm:max-w-[20rem] md:h-full md:w-auto md:max-w-none md:aspect-[9/16] md:max-h-[min(38rem,calc(100svh-9.5rem))] lg:max-h-[42rem]">
            {currentService.video_portfolio ? (
              <>
                <video
                  ref={bgVideoRef}
                  src={currentService.video_portfolio}
                  className="h-full w-full object-cover"
                  autoPlay
                  loop
                  muted={videoMuted}
                  playsInline
                />
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setVideoMuted(m => !m); }}
                  aria-label={videoMuted ? 'Activar sonido' : 'Silenciar'}
                  className="absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
                >
                  {videoMuted
                    ? <VolumeX className="h-4 w-4" />
                    : <Volume2 className="h-4 w-4" />
                  }
                </button>
              </>
            ) : (
              <div className="video-simulate relative flex h-full w-full items-center justify-center">
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.02)_38%,rgba(0,0,0,0.72)_100%)]" />
                <div className="relative z-10 flex h-full w-full flex-col justify-between p-4 sm:p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase text-white/[0.58]">SEEKET / Perfil</p>
                    <div className="mt-2 h-px w-10 bg-seeket-orange/70" />
                  </div>
                  <div>
                    <p className="brand-display line-clamp-3 text-[clamp(2.1rem,11vw,3.75rem)] leading-[0.92] text-white drop-shadow-lg">
                      {currentService.display_name ?? 'Proveedor'}
                    </p>
                    <p className="brand-serif mt-3 line-clamp-2 text-lg italic leading-tight text-seeket-orange drop-shadow">
                      {currentService.macro_category_name ?? 'Marketing digital'}
                    </p>
                  </div>
                  <div className="flex w-max max-w-full items-center gap-2 rounded-lg border border-white/[0.16] bg-black/[0.48] px-3 py-2 backdrop-blur-sm">
                    <Play className="h-4 w-4 fill-white text-white" />
                    <span className="truncate text-xs font-medium text-white/90">Video pendiente</span>
                  </div>
                </div>
              </div>
            )}
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(currentService.profile_id)}
                aria-pressed={currentIsFavorite}
                aria-label={
                  currentIsFavorite
                    ? `Quitar ${currentService.display_name ?? 'perfil'} de favoritos`
                    : `Guardar ${currentService.display_name ?? 'perfil'} en favoritos`
                }
                className={`absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-sm transition-colors ${
                  currentIsFavorite
                    ? 'border-seeket-red-vibrant/60 bg-seeket-red-vibrant/[0.22] text-seeket-red-vibrant'
                    : 'border-white/20 bg-black/55 text-white hover:bg-black/75'
                }`}
              >
                <Heart className={`h-4 w-4 ${currentIsFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          <div className="w-full max-w-[29rem] shrink-0 md:h-full md:w-auto md:max-w-none md:aspect-[9/16] md:max-h-[min(38rem,calc(100svh-9.5rem))] lg:max-h-[42rem]">
            <PublicServiceCard
              service={currentService}
              onOpen={handleViewStrategy}
              onOpenProfile={handleViewProfile}
            />
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-2 border-t border-white/[0.08] bg-black/[0.34] px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl sm:gap-3">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentIndex === 0}
          title="Anterior (flecha arriba)"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.06] text-white transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-35"
          aria-label="Perfil anterior"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
        <div className="flex max-w-[55%] items-center justify-center overflow-hidden" aria-label="Progreso del feed">
          {services.map((service, index) => (
            <button
              key={service.service_id}
              type="button"
              onClick={() => {
                if (index === indexRef.current) return;
                setDirection(index > indexRef.current ? 1 : -1);
                setCurrentIndex(index);
                lastScrollTimeRef.current = Date.now();
              }}
              disabled={index === currentIndex}
              aria-label={`Ir al perfil ${index + 1} de ${services.length}`}
              aria-current={index === currentIndex ? 'true' : undefined}
              className="group flex h-11 min-w-11 items-center justify-center disabled:cursor-default"
            >
              <span
                aria-hidden
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? 'w-8 bg-gradient-to-r from-seeket-red-vibrant to-seeket-orange'
                    : 'w-1.5 bg-white/30 group-hover:bg-white/55'
                }`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={goNext}
          disabled={currentIndex === services.length - 1}
          title="Siguiente (flecha abajo)"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.06] text-white transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-35"
          aria-label="Perfil siguiente"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
