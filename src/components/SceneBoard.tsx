import { useRef, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, Layers, ListMusic, Sparkles, UploadCloud } from 'lucide-react';
import type {
  AudioPreset,
  SceneAsset,
  SceneBlock,
  SceneChecklist,
  TargetDuration,
  VideoFormat,
} from '../types';
import {
  estimateVoDuration,
  formatSecondsHuman,
  generateYoutubeChapters,
} from '../utils/markdownParser';
import { AssetItem } from './AssetItem';
import { SceneCard } from './SceneCard';

interface SceneBoardProps {
  scenes: SceneBlock[];
  format: VideoFormat;
  targetDuration?: TargetDuration;
  preset: AudioPreset;
  assets: SceneAsset[];
  checklists: Record<number, SceneChecklist>;
  onToggleCheck: (sceneIndex: number, key: keyof SceneChecklist) => void;
  onLoadSample: () => void;
  onAddFiles: (sceneIndex: number, files: FileList, defaultLabel: string) => void;
  onUpdateAsset: (id: string, patch: Partial<Pick<SceneAsset, 'kind' | 'label'>>) => void;
  onMoveAsset: (sceneIndex: number, id: string, direction: 'up' | 'down') => void;
  onDeleteAsset: (id: string) => void;
}

const DEFAULT_CHECK: SceneChecklist = { visual: false, vo: false, audio: false };

export function SceneBoard({
  scenes,
  format,
  targetDuration,
  preset,
  assets,
  checklists,
  onToggleCheck,
  onLoadSample,
  onAddFiles,
  onUpdateAsset,
  onMoveAsset,
  onDeleteAsset,
}: SceneBoardProps) {
  const bgmInputRef = useRef<HTMLInputElement | null>(null);
  const [copiedAction, setCopiedAction] = useState<'chapters' | 'allvo' | null>(null);
  const [bgmDragging, setBgmDragging] = useState(false);

  const globalBgms = assets
    .filter((a) => a.sceneIndex === 0)
    .sort((a, b) => a.order - b.order);

  // Auto-evaluate readiness from uploaded files OR manual checklist
  const sceneReadiness = scenes.map((s) => {
    const sAssets = assets.filter((a) => a.sceneIndex === s.index);
    const manual = checklists[s.index] ?? DEFAULT_CHECK;
    const hasVisual = sAssets.some((a) => a.kind === 'vid' || a.kind === 'img') || manual.visual;
    const hasVo = sAssets.some((a) => a.kind === 'vo') || manual.vo;
    const hasAudio =
      sAssets.some((a) => a.kind === 'bgm' || a.kind === 'sfx') ||
      globalBgms.length > 0 ||
      manual.audio;
    const missing: string[] = [];
    if (!hasVisual) missing.push('Visual');
    if (!hasVo) missing.push('VO');
    if (!hasAudio) missing.push('BGM/SFX');
    return { scene: s, hasVisual, hasVo, hasAudio, missing };
  });
  const missingScenes = sceneReadiness.filter((r) => r.missing.length > 0);

  const totalDeclaredSeconds = scenes.reduce((sum, s) => sum + s.durationSeconds, 0);
  const totalVo = scenes.reduce(
    (acc, s) => {
      const est = estimateVoDuration(s.vo, preset.paceWpm);
      return { words: acc.words + est.words, seconds: acc.seconds + est.seconds };
    },
    { words: 0, seconds: 0 },
  );

  const effectiveDuration = totalDeclaredSeconds > 0 ? totalDeclaredSeconds : totalVo.seconds;
  const targetLabel =
    targetDuration === 'short_60_90'
      ? '60–90d'
      : targetDuration === 'medium_3_10'
        ? '3–10 mnt'
        : targetDuration === 'long_15_30'
          ? '15–30 mnt'
          : format === 'short_9_16'
            ? '60–90d'
            : '15–30 mnt';

  const handleCopyChapters = async () => {
    const text = generateYoutubeChapters(scenes, preset.paceWpm);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAction('chapters');
      setTimeout(() => setCopiedAction(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyAllVo = async () => {
    const text = scenes
      .filter((s) => s.vo.trim())
      .map((s) => `[${s.heading}]\n${s.vo.trim()}`)
      .join('\n\n');
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAction('allvo');
      setTimeout(() => setCopiedAction(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="themed-card flex flex-col gap-3.5 rounded-2xl p-4 sm:p-5 lg:h-[calc(100vh-195px)] lg:overflow-y-auto">
      {/* Top Summary & Quick Copy Bar */}
      <div className="themed-sub flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Layers className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-xs font-extrabold tracking-wide uppercase">
            Papan Bahan ({scenes.length} Scene)
          </h2>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Est. {formatSecondsHuman(effectiveDuration)} (target {targetLabel})
          </span>
          <span className="themed-card rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
            {totalVo.words} kata VO
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={scenes.length === 0}
            onClick={handleCopyChapters}
            className="themed-card inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition hover:opacity-80 disabled:opacity-40"
            title="Salin daftar timestamp 00:00 untuk deskripsi YouTube"
          >
            {copiedAction === 'chapters' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copiedAction === 'chapters' ? 'Chapter Disalin!' : 'Salin Chapter YT'}
          </button>

          <button
            type="button"
            disabled={totalVo.words === 0}
            onClick={handleCopyAllVo}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition hover:opacity-85 disabled:opacity-40"
            style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
          >
            {copiedAction === 'allvo' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copiedAction === 'allvo' ? 'Semua VO Disalin!' : 'Salin Semua VO'}
          </button>
        </div>
      </div>

      {/* Review Kesiapan Semua File */}
      {scenes.length > 0 && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-xs"
          style={
            missingScenes.length === 0
              ? { background: 'var(--accent-soft)', color: 'var(--accent)' }
              : { background: 'var(--gold-soft)', color: 'var(--gold)' }
          }
        >
          {missingScenes.length === 0 ? (
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Semua file untuk {scenes.length} scene sudah lengkap dan siap diekspor ke Langkah 5!</span>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Review File: {scenes.length - missingScenes.length}/{scenes.length} scene lengkap (ceklis otomatis mengikuti file yang sudah diunggah):
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] font-semibold">
                {missingScenes.map((m) => (
                  <span key={m.scene.index} className="themed-card rounded-md px-2 py-0.5">
                    Scene {String(m.scene.index).padStart(2, '0')} kurang: <b>{m.missing.join(', ')}</b>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Koleksi Multi-BGM & SFX Proyek */}
      <div className="themed-sub rounded-xl p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ListMusic className="h-4 w-4" style={{ color: 'var(--gold)' }} />
            <h3 className="text-xs font-extrabold">
              Koleksi Multi-BGM &amp; SFX Proyek ({globalBgms.length} file)
            </h3>
          </div>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Taruh beberapa lagu BGM di sini (Intro, Isi, Penutup) — ikut diekspor berurutan `00_bgm_...`
          </span>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setBgmDragging(true);
          }}
          onDragLeave={() => setBgmDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setBgmDragging(false);
            if (e.dataTransfer.files?.length) {
              onAddFiles(0, e.dataTransfer.files, 'bgm');
            }
          }}
          onClick={() => bgmInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              bgmInputRef.current?.click();
            }
          }}
          className="themed-card cursor-pointer rounded-lg border-dashed p-2 text-center text-xs font-semibold transition"
          style={bgmDragging ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : undefined}
        >
          <input
            ref={bgmInputRef}
            type="file"
            multiple
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                onAddFiles(0, e.target.files, 'bgm');
                e.target.value = '';
              }
            }}
          />
          <span className="inline-flex items-center gap-1.5">
            <UploadCloud className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            Drop 1 atau lebih file musik BGM / SFX di sini, atau{' '}
            <span className="underline" style={{ color: 'var(--accent)' }}>
              pilih audio
            </span>
          </span>
        </div>

        {globalBgms.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {globalBgms.map((asset, idx) => (
              <AssetItem
                key={asset.id}
                asset={asset}
                totalInScene={globalBgms.length}
                canMoveUp={idx > 0}
                canMoveDown={idx < globalBgms.length - 1}
                onUpdate={onUpdateAsset}
                onMove={(id, dir) => onMoveAsset(0, id, dir)}
                onDelete={onDeleteAsset}
              />
            ))}
          </div>
        )}
      </div>

      {/* Scene Cards */}
      {scenes.length === 0 ? (
        <div className="themed-sub flex flex-1 flex-col items-center justify-center rounded-2xl border-dashed p-8 text-center">
          <Layers className="mb-2 h-9 w-9 opacity-40" />
          <h3 className="text-sm font-bold">Belum ada scene yang dibuat</h3>
          <p className="mt-1 max-w-sm text-xs" style={{ color: 'var(--text-muted)' }}>
            Tambahkan scene di kolom kiri atau klik tombol di bawah untuk memuat contoh siap pakai.
          </p>
          <button
            type="button"
            onClick={onLoadSample}
            className="themed-btn-primary mt-3 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Muat Contoh Siap Pakai
          </button>
        </div>
      ) : (
        <div className="space-y-3 pb-4">
          {scenes.map((scene) => {
            const sceneAssets = assets
              .filter((a) => a.sceneIndex === scene.index)
              .sort((a, b) => a.order - b.order);

            const autoChecklist: SceneChecklist = {
              visual:
                sceneAssets.some((a) => a.kind === 'vid' || a.kind === 'img') ||
                Boolean(checklists[scene.index]?.visual),
              vo:
                sceneAssets.some((a) => a.kind === 'vo') ||
                Boolean(checklists[scene.index]?.vo),
              audio:
                sceneAssets.some((a) => a.kind === 'bgm' || a.kind === 'sfx') ||
                globalBgms.length > 0 ||
                Boolean(checklists[scene.index]?.audio),
            };

            return (
              <SceneCard
                key={`${scene.index}-${scene.heading}`}
                scene={scene}
                format={format}
                preset={preset}
                assets={sceneAssets}
                checklist={autoChecklist || DEFAULT_CHECK}
                onToggleCheck={onToggleCheck}
                onAddFiles={onAddFiles}
                onUpdateAsset={onUpdateAsset}
                onMoveAsset={onMoveAsset}
                onDeleteAsset={onDeleteAsset}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
