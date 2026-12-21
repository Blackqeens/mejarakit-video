import { useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  Mic,
  Search,
  UploadCloud,
  Volume2,
} from 'lucide-react';
import type {
  AudioPreset,
  SceneAsset,
  SceneBlock,
  SceneChecklist,
  VideoFormat,
} from '../types';
import { estimateVoDuration } from '../utils/markdownParser';
import { AssetItem } from './AssetItem';

interface SceneCardProps {
  scene: SceneBlock;
  format: VideoFormat;
  preset: AudioPreset;
  assets: SceneAsset[];
  checklist: SceneChecklist;
  onToggleCheck: (sceneIndex: number, key: keyof SceneChecklist) => void;
  onAddFiles: (sceneIndex: number, files: FileList, defaultLabel: string) => void;
  onUpdateAsset: (id: string, patch: Partial<Pick<SceneAsset, 'kind' | 'label'>>) => void;
  onMoveAsset: (sceneIndex: number, id: string, direction: 'up' | 'down') => void;
  onDeleteAsset: (id: string) => void;
}

export function SceneCard({
  scene,
  format,
  preset,
  assets,
  checklist,
  onToggleCheck,
  onAddFiles,
  onUpdateAsset,
  onMoveAsset,
  onDeleteAsset,
}: SceneCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedField, setCopiedField] = useState<'keyword' | 'vo' | null>(null);

  const voEstimate = estimateVoDuration(scene.vo, preset.paceWpm);
  const isAllChecked = checklist.visual && checklist.vo && checklist.audio;

  const orientationParam = format === 'short_9_16' ? 'portrait' : 'landscape';
  const encodedKw = encodeURIComponent(scene.keyword || scene.heading);
  const pexelsUrl = `https://www.pexels.com/search/videos/${encodedKw}/?orientation=${orientationParam}`;
  const pixabayUrl = `https://pixabay.com/videos/search/${encodedKw}/?orientation=${
    format === 'short_9_16' ? 'vertical' : 'horizontal'
  }`;

  const handleCopy = async (text: string, field: 'keyword' | 'vo') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(scene.index, e.dataTransfer.files, scene.defaultLabel);
    }
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(scene.index, e.target.files, scene.defaultLabel);
      e.target.value = '';
    }
  };

  return (
    <article
      className="themed-card rounded-2xl p-4 shadow-sm transition"
      style={isAllChecked ? { borderColor: 'var(--accent)' } : undefined}
    >
      {/* Header + Duration + Checklist */}
      <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="themed-btn-primary flex h-7 min-w-7 items-center justify-center rounded-lg px-2 font-mono text-xs font-extrabold">
            {String(scene.index).padStart(2, '0')}
          </span>
          <div>
            <h3 className="text-sm font-extrabold">{scene.heading}</h3>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Prefix ekspor:{' '}
              <code className="font-bold" style={{ color: 'var(--accent)' }}>
                {String(scene.index).padStart(2, '0')}
                {assets.length > 1 ? '[a,b,c]_' : '_'}
              </code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="themed-sub inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
            <Clock className="h-3 w-3" style={{ color: 'var(--accent)' }} />
            {scene.durasi || (voEstimate.seconds > 0 ? `~${voEstimate.seconds}s` : 'Durasi -')}
          </span>
        </div>
      </div>

      {/* Checklist Kesiapan per Scene */}
      <div className="mb-2.5 flex flex-wrap items-center gap-2 text-[11.5px] font-bold">
        <span style={{ color: 'var(--text-muted)' }}>Ceklis:</span>
        {(
          [
            { key: 'visual', label: 'Visual' },
            { key: 'vo', label: 'VO' },
            { key: 'audio', label: 'BGM/SFX' },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className="themed-sub inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-0.5 select-none"
          >
            <input
              type="checkbox"
              checked={checklist[item.key]}
              onChange={() => onToggleCheck(scene.index, item.key)}
              className="accent-teal-600"
            />
            <span className={checklist[item.key] ? 'line-through opacity-65' : ''}>{item.label}</span>
          </label>
        ))}
      </div>

      {/* Audio Badges */}
      <div className="mb-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
        <span
          className="rounded-md px-2 py-0.5"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          {scene.audio || `${preset.genre} • ${preset.bpm}`}
        </span>
        <span
          className="rounded-md px-2 py-0.5"
          style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
        >
          Ducking {preset.ducking}
        </span>
        {scene.sfx && <span className="themed-sub rounded-md px-2 py-0.5">SFX: {scene.sfx}</span>}
      </div>

      {/* Visual & VO Summary */}
      <div className="space-y-2 text-xs">
        <div className="themed-sub rounded-xl p-2.5">
          <div className="mb-0.5 flex items-center gap-1.5 font-bold" style={{ color: 'var(--accent)' }}>
            <Eye className="h-3.5 w-3.5" />
            Visual
          </div>
          <p className="leading-relaxed">
            {scene.visual || <span className="italic opacity-55">Belum ada deskripsi visual.</span>}
          </p>
        </div>

        <div className="themed-sub rounded-xl p-2.5">
          <div className="mb-0.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--gold)' }}>
              <Mic className="h-3.5 w-3.5" />
              Narasi VO
            </span>
            {voEstimate.words > 0 && (
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {voEstimate.words} kata • ~{voEstimate.seconds}s
              </span>
            )}
          </div>
          <p className="leading-relaxed">
            {scene.vo || <span className="italic opacity-55">Belum ada teks VO.</span>}
          </p>
        </div>
      </div>

      {/* 1-Click Search & Copy Actions */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <a
          href={pexelsUrl}
          target="_blank"
          rel="noreferrer"
          className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition hover:opacity-80"
        >
          <Search className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          Cari Pexels ({format === 'short_9_16' ? '9:16' : '16:9'})
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>

        <a
          href={pixabayUrl}
          target="_blank"
          rel="noreferrer"
          className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition hover:opacity-80"
        >
          <Search className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          Cari Pixabay
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>

        <button
          type="button"
          disabled={!scene.keyword}
          onClick={() => handleCopy(scene.keyword, 'keyword')}
          className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition hover:opacity-80 disabled:opacity-40"
        >
          {copiedField === 'keyword' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedField === 'keyword' ? 'Disalin!' : 'Salin Keyword'}
        </button>

        <button
          type="button"
          disabled={!scene.vo}
          onClick={() => handleCopy(scene.vo, 'vo')}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition hover:opacity-85 disabled:opacity-40"
          style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
        >
          {copiedField === 'vo' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedField === 'vo' ? 'VO Disalin!' : 'Salin Teks VO'}
        </button>
      </div>

      {/* Drag & Drop Asset Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className="themed-sub mt-2.5 cursor-pointer rounded-xl border-dashed p-2.5 text-center transition"
        style={isDragging ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : undefined}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="video/*,image/*,audio/*"
          className="hidden"
          onChange={handleFilePick}
        />
        <div className="flex items-center justify-center gap-2 text-xs font-semibold">
          <UploadCloud className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <span>
            Drop video / gambar / VO di sini, atau{' '}
            <span className="underline" style={{ color: 'var(--accent)' }}>
              pilih file
            </span>
          </span>
        </div>
        <p className="mt-0.5 text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
          Multi-file otomatis diberi urutan sub-klip ({String(scene.index).padStart(2, '0')}a_,{' '}
          {String(scene.index).padStart(2, '0')}b_)
        </p>
      </div>

      {/* Dropped Assets */}
      {assets.length > 0 && (
        <div className="mt-2 space-y-1.5">
          {assets.map((asset, idx) => (
            <AssetItem
              key={asset.id}
              asset={asset}
              totalInScene={assets.length}
              canMoveUp={idx > 0}
              canMoveDown={idx < assets.length - 1}
              onUpdate={onUpdateAsset}
              onMove={(id, dir) => onMoveAsset(scene.index, id, dir)}
              onDelete={onDeleteAsset}
            />
          ))}
        </div>
      )}

      {/* BGM Ducking Reminder */}
      <div
        className="mt-2.5 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
        style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
      >
        <Volume2 className="h-3.5 w-3.5 shrink-0" />
        <span>
          Pengingat audio: <strong>Turunkan BGM ke 10%-15% saat VO aktif</strong>
          {preset.ducking !== '10%–15%' ? ` (preset ini: ${preset.ducking})` : ''}.
        </span>
      </div>
    </article>
  );
}
