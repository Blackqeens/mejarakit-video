import { useRef } from 'react';
import {
  Archive,
  Camera,
  CheckCircle2,
  Cloud,
  Columns2,
  Download,
  ExternalLink,
  Film,
  FolderPlus,
  HardDriveDownload,
  HardDriveUpload,
  ListOrdered,
  Loader2,
  Trash2,
} from 'lucide-react';
import { THEME_OPTIONS } from '../data/presets';
import type { ProjectRecord, ThemeId, VideoFormat } from '../types';

interface HeaderProps {
  theme: ThemeId;
  viewMode: 'wizard' | 'split';
  projects: ProjectRecord[];
  activeProject: ProjectRecord;
  saveState: 'saved' | 'saving' | 'loading';
  assetCount: number;
  sceneCount: number;
  isExportingZip: boolean;
  onThemeChange: (theme: ThemeId) => void;
  onViewModeChange: (mode: 'wizard' | 'split') => void;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onRenameProject: (name: string) => void;
  onDeleteProject: () => void;
  onFormatChange: (format: VideoFormat) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
  onOpenStudioGuide: () => void;
  onDownloadManifest: () => void;
  onExportZip: () => void;
}

export function Header({
  theme,
  viewMode,
  projects,
  activeProject,
  saveState,
  assetCount,
  sceneCount,
  isExportingZip,
  onThemeChange,
  onViewModeChange,
  onSelectProject,
  onCreateProject,
  onRenameProject,
  onDeleteProject,
  onFormatChange,
  onExportBackup,
  onImportBackup,
  onOpenStudioGuide,
  onDownloadManifest,
  onExportZip,
}: HeaderProps) {
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const enableLocalTts = import.meta.env.VITE_ENABLE_LOCAL_TTS === 'true';

  const handleBackupFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="themed-card sticky top-0 z-30 border-x-0 border-t-0 shadow-sm">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-2.5 px-4 py-3 sm:px-6">
        {/* Row 1: Brand + View Mode + Theme Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="themed-btn-primary flex h-9 w-9 items-center justify-center rounded-xl shadow-sm"
              aria-hidden="true"
            >
              <Film className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className="text-base font-extrabold tracking-tight sm:text-lg"
                  style={{ color: 'var(--accent)' }}
                >
                  MejaRakit Video
                </h1>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {activeProject.format === 'short_9_16'
                    ? 'Short 9:16 • 60–90s'
                    : 'Panjang 16:9 • 15–30 mnt'}
                </span>
              </div>
              <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                Ikuti alur 1 &gt; 2 &gt; 3 &gt; 4 &gt; 5 untuk menyiapkan naskah, musik, klip &amp; file berurutan
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Panduan vs 2 Kolom */}
            <div className="themed-sub inline-flex rounded-xl p-1 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onViewModeChange('wizard')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  viewMode === 'wizard' ? 'themed-btn-primary shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5" />
                Bertahap (1 &gt; 5)
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('split')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  viewMode === 'split' ? 'themed-btn-primary shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Lihat Semua
              </button>
            </div>

            {/* 4 Theme Switcher */}
            <div className="themed-sub flex flex-wrap items-center gap-1 rounded-xl p-1">
              {THEME_OPTIONS.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onThemeChange(t.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      active ? 'themed-btn-primary shadow-sm' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Clear Labeled Project Controls + Actions */}
        <div
          className="flex flex-wrap items-end justify-between gap-2.5 border-t pt-2.5"
          style={{ borderColor: 'var(--border-col)' }}
        >
          <div className="flex flex-wrap items-end gap-2.5">
            <div>
              <span className="mb-0.5 block text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                Daftar Proyek Tersimpan
              </span>
              <select
                aria-label="Daftar Proyek Tersimpan"
                value={activeProject.id}
                onChange={(e) => onSelectProject(e.target.value)}
                className="themed-sub rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-0.5 block text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                Ubah Judul Proyek Ini
              </span>
              <input
                type="text"
                aria-label="Ubah Judul Proyek Ini"
                value={activeProject.name}
                onChange={(e) => onRenameProject(e.target.value)}
                placeholder="Contoh: Video Tips Fokus 15 Menit"
                className="themed-sub w-48 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none sm:w-56"
              />
            </div>

            <button
              type="button"
              onClick={onCreateProject}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Mulai proyek baru yang masih kosong"
            >
              <FolderPlus className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              + Proyek Kosong Baru
            </button>

            <button
              type="button"
              onClick={onExportBackup}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Simpan cadangan proyek (.json) ke komputer agar aman dari Clear Cache browser"
            >
              <HardDriveDownload className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Backup
            </button>

            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Muat kembali file backup proyek (.json)"
            >
              <HardDriveUpload className="h-3.5 w-3.5" />
              Restore
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleBackupFile}
            />

            {projects.length > 1 && (
              <button
                type="button"
                onClick={onDeleteProject}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1.5 text-xs font-bold text-rose-500 transition hover:bg-rose-500/25"
                title="Hapus proyek aktif"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}

            <div>
              <span className="mb-0.5 block text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                Target Format Video
              </span>
              <div className="themed-sub inline-flex rounded-lg p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => onFormatChange('short_9_16')}
                  className={`rounded-md px-2.5 py-1 transition ${
                    activeProject.format === 'short_9_16' ? 'themed-btn-primary' : 'opacity-70'
                  }`}
                >
                  Short 9:16 (Vertikal)
                </button>
                <button
                  type="button"
                  onClick={() => onFormatChange('long_16_9')}
                  className={`rounded-md px-2.5 py-1 transition ${
                    activeProject.format === 'long_16_9' ? 'themed-btn-primary' : 'opacity-70'
                  }`}
                >
                  Panjang 16:9 (YouTube)
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="themed-sub inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold"
              title="Privasi aman: seluruh naskah dan file aset tersimpan lokal di IndexedDB browser perangkat Anda sendiri (tidak dikirim ke server)."
            >
              {saveState === 'saving' || saveState === 'loading' ? (
                <>
                  <Cloud className="h-3.5 w-3.5 animate-pulse" style={{ color: 'var(--gold)' }} />
                  <span>{saveState === 'loading' ? 'Memuat...' : 'Menyimpan...'}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  <span>Tersimpan Lokal</span>
                </>
              )}
            </span>

            {enableLocalTts ? (
              <a
                href="http://127.0.0.1:8765"
                target="_blank"
                rel="noreferrer"
                className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85"
                title="Buka Edge-TTS Voice Over Studio lokal di PC Anda (port 8765)"
              >
                <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
                Buka Edge-TTS
              </a>
            ) : (
              <span
                className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                style={{ color: 'var(--text-muted)' }}
                title="Siapkan audio VO secara terpisah (misalnya dari tool TTS atau rekaman lokal Anda), lalu drop di Langkah 4."
              >
                VO disiapkan terpisah
              </span>
            )}

            <button
              type="button"
              onClick={onOpenStudioGuide}
              className="themed-sub inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Buka simulator interaktif tata letak kamera, lensa, dan pencahayaan ruangan"
            >
              <Camera className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Setup Kamera &amp; Lampu
            </button>

            <button
              type="button"
              onClick={onDownloadManifest}
              disabled={sceneCount === 0}
              className="themed-sub inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Manifest (.txt)
            </button>

            <button
              type="button"
              onClick={onExportZip}
              disabled={sceneCount === 0 || isExportingZip}
              className="themed-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm transition hover:brightness-105 disabled:opacity-45"
            >
              {isExportingZip ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Archive className="h-3.5 w-3.5" />
              )}
              <span>Ekspor ZIP</span>
              {assetCount > 0 && (
                <span className="rounded-full bg-black/20 px-1.5 py-0.5 text-[10px]">
                  {assetCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
