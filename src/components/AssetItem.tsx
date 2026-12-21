import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Film, Image as ImageIcon, Music, Trash2 } from 'lucide-react';
import type { AssetKind, SceneAsset } from '../types';
import { buildAssetFilename } from '../utils/exporter';

interface AssetItemProps {
  asset: SceneAsset;
  totalInScene: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onUpdate: (id: string, patch: Partial<Pick<SceneAsset, 'kind' | 'label'>>) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onDelete: (id: string) => void;
}

const KIND_OPTIONS: { value: AssetKind; label: string }[] = [
  { value: 'vid', label: 'vid' },
  { value: 'img', label: 'img' },
  { value: 'vo', label: 'vo' },
  { value: 'bgm', label: 'bgm' },
  { value: 'sfx', label: 'sfx' },
];

export function AssetItem({
  asset,
  totalInScene,
  canMoveUp,
  canMoveDown,
  onUpdate,
  onMove,
  onDelete,
}: AssetItemProps) {
  const [objectUrl, setObjectUrl] = useState<string>('');

  useEffect(() => {
    const url = URL.createObjectURL(asset.blob);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [asset.blob]);

  const exportName = buildAssetFilename(asset, totalInScene);
  const isImage = asset.mimeType.startsWith('image/') || asset.kind === 'img';
  const isVideo = asset.mimeType.startsWith('video/') || asset.kind === 'vid';
  const isAudio =
    asset.mimeType.startsWith('audio/') ||
    asset.kind === 'vo' ||
    asset.kind === 'bgm' ||
    asset.kind === 'sfx';

  return (
    <div className="themed-sub flex flex-col gap-2 rounded-lg p-2 sm:flex-row sm:items-center">
      {/* Thumbnail / Media Preview */}
      <div className="shrink-0">
        {isImage && objectUrl ? (
          <img
            src={objectUrl}
            alt={asset.originalName}
            className="h-12 w-12 rounded-md border object-cover"
            style={{ borderColor: 'var(--border-col)' }}
          />
        ) : isVideo && objectUrl ? (
          <video
            src={objectUrl}
            muted
            playsInline
            preload="metadata"
            className="h-12 w-12 rounded-md border bg-black object-cover"
            style={{ borderColor: 'var(--border-col)' }}
          />
        ) : isAudio && objectUrl ? (
          <div className="themed-card flex h-11 w-full items-center gap-1.5 rounded-md px-2 sm:w-44">
            <Music className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--gold)' }} />
            <audio controls src={objectUrl} className="h-7 w-full min-w-[115px]" />
          </div>
        ) : (
          <div className="themed-card flex h-12 w-12 items-center justify-center rounded-md opacity-60">
            {asset.kind === 'img' ? <ImageIcon className="h-5 w-5" /> : <Film className="h-5 w-5" />}
          </div>
        )}
      </div>

      {/* Metadata & Rename Controls */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="truncate rounded px-1.5 py-0.5 font-mono text-[11px] font-bold"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {exportName}
          </span>
          <span className="truncate text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
            ({(asset.size / (1024 * 1024)).toFixed(2)} MB)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Jenis aset"
            value={asset.kind}
            onChange={(e) => onUpdate(asset.id, { kind: e.target.value as AssetKind })}
            className="themed-card rounded px-1.5 py-0.5 text-[11px] font-bold outline-none"
            style={{ color: 'var(--gold)' }}
          >
            {KIND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            aria-label="Label pendek aset"
            value={asset.label}
            onChange={(e) => onUpdate(asset.id, { label: e.target.value })}
            placeholder="label..."
            className="themed-card w-28 rounded px-2 py-0.5 text-[11px] outline-none"
          />
        </div>
      </div>

      {/* Reorder & Delete */}
      <div className="flex items-center gap-1 self-end sm:self-center">
        {totalInScene > 1 && (
          <>
            <button
              type="button"
              disabled={!canMoveUp}
              onClick={() => onMove(asset.id, 'up')}
              title="Naikkan urutan"
              className="themed-card rounded p-1 disabled:opacity-30"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!canMoveDown}
              onClick={() => onMove(asset.id, 'down')}
              title="Turunkan urutan"
              className="themed-card rounded p-1 disabled:opacity-30"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => onDelete(asset.id)}
          title="Hapus aset"
          className="rounded bg-rose-500/15 p-1 text-rose-500 transition hover:bg-rose-500/25"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
