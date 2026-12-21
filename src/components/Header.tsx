import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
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
  Palette,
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
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const enableLocalTts = import.meta.env.VITE_ENABLE_LOCAL_TTS === 'true';

  const activeThemeLabel =
    THEME_OPTIONS.find((t) => t.id === theme)?.label ?? 'Aurora Hijau-Biru';

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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
      <div className="mx-auto flex max-w-[1680px] flex-col gap-2 px-4 py-2.5 sm:px-6">
        {/* Row 1: Brand | 3 Main Video-Prep Pillars | Single Theme Dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand */}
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
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                3 langkah inti: Setup Kamera &amp; Lampu • Susun Alur 1 &gt; 5 • Siapkan Suara VO
              </p>
            </div>
          </div>

          {/* 3 Main Video Tools + 1 Single Theme Dropdown */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Setup Kamera & Lampu */}
            <button
              type="button"
              onClick={onOpenStudioGuide}
              className="themed-sub inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Simulator tata letak kamera, 1–4 lampu, dan kabel audio"
            >
              <Camera className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Setup Kamera &amp; Lampu
            </button>

            {/* 2. Mode Susun Alur */}
            <div className="themed-sub inline-flex rounded-xl p-0.5 text-[11px] font-bold">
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

            {/* 3. Suara VO */}
            {enableLocalTts ? (
              <a
                href="http://127.0.0.1:8765"
                target="_blank"
                rel="noreferrer"
                className="themed-sub inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition hover:opacity-85"
                title="Buka Edge-TTS Voice Over Studio lokal (port 8765)"
              >
                <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
                Buka Edge-TTS
              </a>
            ) : (
              <span
                className="themed-sub inline-flex items-center rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
                style={{ color: 'var(--text-muted)' }}
                title="Audio VO disiapkan terpisah, lalu drop di Langkah 4"
              >
                VO Terpisah
              </span>
            )}

            {/* Single Compact Theme Dropdown */}
            <div className="relative" ref={themeMenuRef}>
              <button
                type="button"
                onClick={() => setThemeOpen((v) => !v)}
                className="themed-sub inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition hover:opacity-85"
                aria-expanded={themeOpen}
                aria-label="Pilih Tema Tampilan"
              >
                <Palette className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                <span>{activeThemeLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {themeOpen && (
                <div className="themed-card absolute right-0 mt-1.5 w-48 rounded-xl p-1.5 shadow-xl">
                  <div
                    className="px-2.5 py-1 text-[10px] font-extrabold uppercase"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Pilih Tema Halaman
                  </div>
                  {THEME_OPTIONS.map((t) => {
                    const active = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onThemeChange(t.id);
                          setThemeOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-bold transition ${
                          active ? 'themed-btn-primary' : 'hover:opacity-80'
                        }`}
                      >
                        <span>{t.label}</span>
                        {active && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Clean Compact Project Bar & Export Actions */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-2"
          style={{ borderColor: 'var(--border-col)' }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Daftar Proyek Tersimpan"
              value={activeProject.id}
              onChange={(e) => onSelectProject(e.target.value)}
              className="themed-sub rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
              title="Pilih proyek tersimpan"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              aria-label="Judul Proyek"
              value={activeProject.name}
              onChange={(e) => onRenameProject(e.target.value)}
              placeholder="Judul proyek..."
              className="themed-sub w-44 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none sm:w-52"
              title="Ubah judul proyek ini"
            />

            <button
              type="button"
              onClick={onCreateProject}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Mulai proyek kosong baru"
            >
              <FolderPlus className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Proyek Baru
            </button>

            {projects.length > 1 && (
              <button
                type="button"
                onClick={onDeleteProject}
                className="inline-flex items-center rounded-lg bg-rose-500/15 p-1.5 text-xs font-bold text-rose-500 transition hover:bg-rose-500/25"
                title="Hapus proyek aktif"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}

            <div className="themed-sub inline-flex rounded-lg p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onFormatChange('short_9_16')}
                className={`rounded-md px-2 py-1 transition ${
                  activeProject.format === 'short_9_16' ? 'themed-btn-primary' : 'opacity-70'
                }`}
              >
                9:16
              </button>
              <button
                type="button"
                onClick={() => onFormatChange('long_16_9')}
                className={`rounded-md px-2 py-1 transition ${
                  activeProject.format === 'long_16_9' ? 'themed-btn-primary' : 'opacity-70'
                }`}
              >
                16:9
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold"
              title="Seluruh naskah & file tersimpan lokal di IndexedDB perangkat Anda"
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

            <button
              type="button"
              onClick={onExportBackup}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Simpan cadangan proyek (.json)"
            >
              <HardDriveDownload className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Backup
            </button>

            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Muat file backup proyek (.json)"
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

            <button
              type="button"
              onClick={onDownloadManifest}
              disabled={sceneCount === 0}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Manifest
            </button>

            <button
              type="button"
              onClick={onExportZip}
              disabled={sceneCount === 0 || isExportingZip}
              className="themed-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm transition hover:brightness-105 disabled:opacity-45"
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
