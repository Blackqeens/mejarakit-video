import { useEffect, useRef, useState } from 'react';
import {
  FlipHorizontal2,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  X,
} from 'lucide-react';
import type { SceneBlock } from '../types';

interface TeleprompterModalProps {
  open: boolean;
  scenes: SceneBlock[];
  onClose: () => void;
}

export function TeleprompterModal({ open, scenes, onClose }: TeleprompterModalProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<'vo' | 'cue'>('vo');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(28); // px per second
  const [fontSize, setFontSize] = useState(32);
  const [mirrored, setMirrored] = useState(false);

  useEffect(() => {
    if (!open) {
      setPlaying(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !playing) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const el = scrollRef.current;
      if (el) {
        el.scrollTop += speed * dt;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
          setPlaying(false);
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, playing, speed]);

  if (!open) return null;

  const resetScroll = () => {
    setPlaying(false);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0b1117]/95 text-slate-100 backdrop-blur-sm">
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0f172a] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-700 bg-[#121212] p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setMode('vo');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'vo' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ScrollText className="h-3.5 w-3.5" />
              Teleprompter (Detail Produk / Edukasi)
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setMode('cue');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'cue' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
              Cue Card Poin (Podcast / Live)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {mode === 'vo' && (
            <>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Jeda' : 'Mulai Scroll'}
              </button>

              <button
                type="button"
                onClick={resetScroll}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 font-bold text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ulang
              </button>

              <label className="flex items-center gap-2 font-semibold text-slate-300">
                <span>Kecepatan</span>
                <input
                  type="range"
                  min={12}
                  max={80}
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-20 accent-emerald-400"
                />
              </label>

              <label className="flex items-center gap-2 font-semibold text-slate-300">
                <span>Huruf</span>
                <input
                  type="range"
                  min={22}
                  max={52}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-20 accent-emerald-400"
                />
              </label>

              <button
                type="button"
                onClick={() => setMirrored((m) => !m)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-bold transition ${
                  mirrored
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
                title="Balik teks horizontal untuk kaca teleprompter fisik"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                Cermin
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
            aria-label="Tutup teleprompter"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Guide line near camera lens */}
      {mode === 'vo' && (
        <div className="border-b border-emerald-500/30 bg-emerald-500/10 py-1 text-center text-[11px] font-semibold text-emerald-300">
          ▲ Arahkan mata dekat lensa kamera di atas — baca teks pada kolom sempit di tengah agar tetap terlihat natural ▲
        </div>
      )}

      {/* Scrollable Content */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-10"
        style={{ transform: mode === 'vo' && mirrored ? 'scaleX(-1)' : undefined }}
      >
        {scenes.length === 0 ? (
          <p className="text-center text-sm text-slate-400">
            Belum ada naskah scene. Tulis naskah di Langkah 1 terlebih dahulu.
          </p>
        ) : mode === 'vo' ? (
          <div className="mx-auto max-w-xl space-y-10 pb-[55vh] text-center">
            {scenes.map((s) => (
              <div key={s.index} className="space-y-2">
                <div className="text-xs font-extrabold tracking-wider text-emerald-400 uppercase">
                  Scene {String(s.index).padStart(2, '0')} — {s.heading}
                </div>
                <p
                  className="font-semibold leading-relaxed text-slate-100"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {s.vo || '(Belum ada teks VO di scene ini)'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-4">
            <p className="text-center text-xs text-slate-400">
              Mode Cue Card: Gunakan poin-poin di bawah sebagai patokan topik agar obrolan Podcast / Live tetap natural dan mengalir.
            </p>
            {scenes.map((s) => (
              <div
                key={s.index}
                className="rounded-2xl border border-slate-700 bg-[#0f172a] p-5"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-emerald-400">
                    {String(s.index).padStart(2, '0')}. {s.heading}
                  </span>
                  <span className="rounded-full bg-slate-800 px-3 py-0.5 text-xs font-bold text-amber-300">
                    {s.durasi || '-'}
                  </span>
                </div>
                {s.visual && (
                  <p className="mb-1.5 text-sm text-slate-300">
                    <strong className="text-slate-100">Aksi / Visual:</strong> {s.visual}
                  </p>
                )}
                {s.vo && (
                  <p className="text-base font-medium leading-relaxed text-slate-100">
                    <strong className="text-amber-300">Poin Bicara:</strong> {s.vo}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
