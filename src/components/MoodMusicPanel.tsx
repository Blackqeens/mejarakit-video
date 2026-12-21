import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  ListMusic,
  Music,
  Sparkles,
  UploadCloud,
  Wand2,
} from 'lucide-react';
import { AUDIO_PRESETS, MUSIC_REFERENCES, PRESET_LIST } from '../data/presets';
import type { AudioPreset, PresetId, SceneAsset } from '../types';
import { AssetItem } from './AssetItem';

interface MoodMusicPanelProps {
  preset: AudioPreset;
  detectedPresetId: PresetId;
  matchedKeywords: string[];
  globalBgms: SceneAsset[];
  onPresetChange: (presetId: PresetId) => void;
  onApplyPresetToEmpty: () => void;
  onAddBgmFiles: (files: FileList) => void;
  onUpdateAsset: (id: string, patch: Partial<Pick<SceneAsset, 'kind' | 'label'>>) => void;
  onMoveAsset: (id: string, direction: 'up' | 'down') => void;
  onDeleteAsset: (id: string) => void;
}

export function MoodMusicPanel({
  preset,
  detectedPresetId,
  matchedKeywords,
  globalBgms,
  onPresetChange,
  onApplyPresetToEmpty,
  onAddBgmFiles,
  onUpdateAsset,
  onMoveAsset,
  onDeleteAsset,
}: MoodMusicPanelProps) {
  const bgmInputRef = useRef<HTMLInputElement | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [bgmDragging, setBgmDragging] = useState(false);

  const detectedPreset = AUDIO_PRESETS[detectedPresetId];

  const moodButtons = [
    { id: 'intro', label: 'BGM Intro', text: preset.searchKeywords.intro },
    { id: 'main', label: 'BGM Narasi Utama', text: preset.searchKeywords.main },
    { id: 'outro', label: 'BGM Penutup', text: preset.searchKeywords.outro },
    { id: 'sfx', label: 'SFX Transisi', text: preset.searchKeywords.sfx },
  ];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      {/* Auto-Detected Mood Recommendation Banner */}
      <div className="themed-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2
              className="flex items-center gap-1.5 text-sm font-extrabold"
              style={{ color: 'var(--accent)' }}
            >
              <Music className="h-4 w-4" />
              Audio &amp; Mood Preset (Mengikuti Isi Naskah Anda)
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              Preset otomatis disesuaikan dengan topik naskah `.md` / scene Anda, dan tetap bisa diganti manual.
            </p>
          </div>

          <button
            type="button"
            onClick={onApplyPresetToEmpty}
            className="themed-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Terapkan ke Scene Kosong
          </button>
        </div>

        <div
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            Saran otomatis dari naskah: <strong>{detectedPreset.name}</strong>
            {matchedKeywords.length > 0 && (
              <span className="font-normal opacity-85">
                (kata terdeteksi: {matchedKeywords.join(', ')})
              </span>
            )}
          </span>
          {preset.id !== detectedPresetId && (
            <button
              type="button"
              onClick={() => onPresetChange(detectedPresetId)}
              className="themed-card rounded-md px-2 py-0.5 text-[11px] font-bold"
            >
              Pakai Saran Ini
            </button>
          )}
        </div>

        <select
          aria-label="Pilih Audio & Mood Preset"
          value={preset.id}
          onChange={(e) => onPresetChange(e.target.value as PresetId)}
          className="themed-sub w-full rounded-xl px-3 py-2.5 text-xs font-bold outline-none"
        >
          {PRESET_LIST.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} — {item.genre} ({item.bpm})
            </option>
          ))}
        </select>

        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <span
            className="rounded-lg px-2.5 py-1"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Genre: {preset.genre}
          </span>
          <span className="themed-sub rounded-lg px-2.5 py-1">Tempo: {preset.bpm}</span>
          <span
            className="rounded-lg px-2.5 py-1"
            style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
          >
            Volume BGM saat VO: {preset.ducking}
          </span>
          <span className="themed-sub rounded-lg px-2.5 py-1">Transisi: {preset.transition}</span>
          <span className="themed-sub rounded-lg px-2.5 py-1">Pace: {preset.pace}</span>
        </div>
      </div>

      {/* 4 Mood Search Keywords + 8 Free Music Sources */}
      <div className="themed-card rounded-2xl p-4 sm:p-5">
        <h3 className="mb-1 text-sm font-extrabold" style={{ color: 'var(--accent)' }}>
          Kata Kunci Lagu Sesuai Mood + 8 Situs Musik &amp; SFX Gratis
        </h3>
        <p className="mb-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          Video biasanya butuh lebih dari 1 lagu (Intro, Narasi Utama, Penutup). Klik <b>Cari Langsung</b> atau <b>Salin</b> kata kunci di bawah:
        </p>

        <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {moodButtons.map((mb) => {
            const pixabaySearch = `https://pixabay.com/music/search/${encodeURIComponent(mb.text)}/`;
            return (
              <div key={mb.id} className="themed-sub flex flex-col justify-between gap-2 rounded-xl p-2.5">
                <div>
                  <div className="text-xs font-extrabold">{mb.label}</div>
                  <div className="truncate font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {mb.text}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <a
                    href={pixabaySearch}
                    target="_blank"
                    rel="noreferrer"
                    className="themed-btn-primary inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold"
                  >
                    Cari di Pixabay Music
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(mb.id, mb.text)}
                    className="themed-card inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold"
                  >
                    {copiedKey === mb.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedKey === mb.id ? 'Disalin!' : 'Salin Kata Kunci'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {MUSIC_REFERENCES.map((ref) => (
            <a
              key={ref.name}
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="themed-sub flex flex-col justify-between rounded-xl p-2.5 transition hover:brightness-95"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                  {ref.name}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
              </div>
              <span className="mt-0.5 text-[10px] font-bold" style={{ color: 'var(--gold)' }}>
                {ref.tag}
              </span>
              <span className="mt-1 text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                {ref.note}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Koleksi Multi-BGM Proyek */}
      <div className="themed-card rounded-2xl p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
            <ListMusic className="h-4 w-4" style={{ color: 'var(--gold)' }} />
            Koleksi Multi-BGM &amp; SFX Proyek ({globalBgms.length} file)
          </h3>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Lagu yang sudah Anda unduh bisa langsung di-drop di sini (otomatis dinamai <code>00_bgm_01_...</code>)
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
            if (e.dataTransfer.files?.length) onAddBgmFiles(e.dataTransfer.files);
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
          className="themed-sub cursor-pointer rounded-xl border-dashed p-3 text-center text-xs font-semibold transition"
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
                onAddBgmFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <span className="inline-flex items-center gap-1.5">
            <UploadCloud className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            Drop beberapa file musik BGM / SFX di sini, atau{' '}
            <span className="underline" style={{ color: 'var(--accent)' }}>
              pilih file audio
            </span>
          </span>
        </div>

        {globalBgms.length > 0 && (
          <div className="mt-2.5 space-y-2">
            {globalBgms.map((asset, idx) => (
              <AssetItem
                key={asset.id}
                asset={asset}
                totalInScene={globalBgms.length}
                canMoveUp={idx > 0}
                canMoveDown={idx < globalBgms.length - 1}
                onUpdate={onUpdateAsset}
                onMove={onMoveAsset}
                onDelete={onDeleteAsset}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
