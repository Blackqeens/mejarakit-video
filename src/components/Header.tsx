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
  Mic,
  Palette,
  ScrollText,
  Trash2,
} from 'lucide-react';
import { THEME_OPTIONS } from '../data/presets';
import type { ProjectRecord, TargetDuration, ThemeId, VideoFormat } from '../types';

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
  onTargetDurationChange: (duration: TargetDuration) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
  onOpenStudioGuide: () => void;
  onOpenStep3Vo: () => void;
  onOpenTeleprompter: () => void;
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
  onTargetDurationChange,
  onExportBackup,
  onImportBackup,
  onOpenStudioGuide,
  onOpenStep3Vo,
  onOpenTeleprompter,
  onDownloadManifest,
  onExportZip,
}: HeaderProps) {
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const voMenuRef = useRef<HTMLDivElement | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const [voMenuOpen, setVoMenuOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const enableLocalTts = import.meta.env.VITE_ENABLE_LOCAL_TTS === 'true';

  const activeThemeLabel =
    THEME_OPTIONS.find((t) => t.id === theme)?.label ?? 'Aurora Hijau-Biru';

  const resolvedDuration: TargetDuration =
    activeProject.targetDuration ??
    (activeProject.format === 'short_9_16' ? 'short_60_90' : 'long_15_30');

  const durationText =
    resolvedDuration === 'short_60_90'
      ? '60–90d'
      : resolvedDuration === 'medium_3_10'
        ? '3–10 mnt'
        : '15–30 mnt';

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
      if (voMenuRef.current && !voMenuRef.current.contains(e.target as Node)) {
        setVoMenuOpen(false);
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
    <header className="themed-card z-30 border-x-0 border-t-0 shadow-sm lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-2 px-3 py-2.5 sm:px-6">
        {/* Row 1: Brand | 3 Main Video-Prep Pillars | Icon-Only Theme Button */}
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
                  {activeProject.format === 'short_9_16' ? '9:16' : '16:9'} • {durationText}
                </span>
              </div>
              <p className="hidden text-[11px] sm:block" style={{ color: 'var(--text-muted)' }}>
                3 langkah inti: Setup Kamera &amp; Lampu • Build Video • Build VO
              </p>
            </div>
          </div>

          {/* 3 Main Pillars + Icon-Only Theme Button */}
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

            {/* 2. Build Video (clean label + compact view toggle) */}
            <div className="themed-sub inline-flex items-center rounded-xl p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => onViewModeChange('wizard')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 transition ${
                  viewMode === 'wizard' ? 'themed-btn-primary shadow-sm' : 'opacity-75 hover:opacity-100'
                }`}
                title="Mode panduan bertahap 1 > 5"
              >
                <ListOrdered className="h-3.5 w-3.5" />
                Build Video
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('split')}
                className={`inline-flex items-center rounded-lg p-1.5 transition ${
                  viewMode === 'split' ? 'themed-btn-primary shadow-sm' : 'opacity-65 hover:opacity-100'
                }`}
                title="Tampilkan semua panel sekaligus (2 kolom)"
                aria-label="Lihat semua panel sekaligus"
              >
                <Columns2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 3. Build VO (Dropdown dengan opsi jelas) */}
            <div className="relative" ref={voMenuRef}>
              <button
                type="button"
                onClick={() => setVoMenuOpen((v) => !v)}
                className="themed-sub inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition hover:opacity-85"
                aria-expanded={voMenuOpen}
                title="Pilih cara membuat Voice Over"
              >
                <Mic className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
                <span>Build VO</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {voMenuOpen && (
                <div className="themed-card absolute right-0 mt-1.5 w-64 rounded-xl p-1.5 shadow-xl">
                  <div
                    className="px-2.5 py-1 text-[10px] font-extrabold uppercase"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Opsi Buat Voice Over
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setVoMenuOpen(false);
                      onOpenStep3Vo();
                    }}
                    className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition hover:opacity-80"
                  >
                    <Mic className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                    <div>
                      <div>Buat / Salin VO (Langkah 3)</div>
                      <div className="text-[10.5px] font-normal" style={{ color: 'var(--text-muted)' }}>
                        Generate VO per scene atau salin teks VO
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVoMenuOpen(false);
                      onOpenTeleprompter();
                    }}
                    className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition hover:opacity-80"
                  >
                    <ScrollText className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--gold)' }} />
                    <div>
                      <div>Teleprompter &amp; Cue Card</div>
                      <div className="text-[10.5px] font-normal" style={{ color: 'var(--text-muted)' }}>
                        Rekam suara sendiri di depan kamera
                      </div>
                    </div>
                  </button>

                  {enableLocalTts && (
                    <a
                      href="http://127.0.0.1:8765"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setVoMenuOpen(false)}
                      className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition hover:opacity-80"
                    >
                      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                      <div>
                        <div>Edge-TTS Studio (Multi-Layer)</div>
                        <div className="text-[10.5px] font-normal" style={{ color: 'var(--text-muted)' }}>
                          Editor 5–10+ layer &amp; tag intonasi lokal
                        </div>
                      </div>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Icon-Only Theme Selector */}
            <div className="relative" ref={themeMenuRef}>
              <button
                type="button"
                onClick={() => setThemeOpen((v) => !v)}
                className="themed-sub inline-flex h-8 w-8 items-center justify-center rounded-xl transition hover:opacity-85"
                aria-expanded={themeOpen}
                aria-label={`Ganti Tema (${activeThemeLabel})`}
                title={`Tema aktif: ${activeThemeLabel} — klik untuk ganti`}
              >
                <Palette className="h-4 w-4" style={{ color: 'var(--accent)' }} />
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

        {/* Mobile Toggle Bar for Project & Export */}
        <div className="flex items-center justify-between gap-2 border-t pt-2 sm:hidden" style={{ borderColor: 'var(--border-col)' }}>
          <button
            type="button"
            onClick={() => setMobileToolsOpen((v) => !v)}
            className="themed-sub inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold"
          >
            <span>Proyek: {activeProject.name.slice(0, 18)}{activeProject.name.length > 18 ? '…' : ''}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition ${mobileToolsOpen ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onExportZip}
            disabled={sceneCount === 0 || isExportingZip}
            className="themed-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm disabled:opacity-45"
          >
            {isExportingZip ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Archive className="h-3.5 w-3.5" />}
            <span>Ekspor ZIP</span>
          </button>
        </div>

        {/* Row 2: Project Bar + Format (9:16/16:9) + Target Durasi Video + Export */}
        <div
          className={`${mobileToolsOpen ? 'flex' : 'hidden'} flex-wrap items-center justify-between gap-2 border-t pt-2 sm:flex`}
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
              className="themed-sub w-40 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none sm:w-48"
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

            {/* Format 9:16 | 16:9 */}
            <div className="themed-sub inline-flex rounded-lg p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onFormatChange('short_9_16')}
                className={`rounded-md px-2 py-1 transition ${
                  activeProject.format === 'short_9_16' ? 'themed-btn-primary' : 'opacity-70'
                }`}
                title="Video vertikal 9:16 (Reels / TikTok / Shorts)"
              >
                9:16
              </button>
              <button
                type="button"
                onClick={() => onFormatChange('long_16_9')}
                className={`rounded-md px-2 py-1 transition ${
                  activeProject.format === 'long_16_9' ? 'themed-btn-primary' : 'opacity-70'
                }`}
                title="Video horizontal 16:9 (YouTube)"
              >
                16:9
              </button>
            </div>

            {/* Target Durasi Video (Pendek / Sedang / Panjang) */}
            <select
              aria-label="Target Durasi Video"
              value={resolvedDuration}
              onChange={(e) => onTargetDurationChange(e.target.value as TargetDuration)}
              className="themed-sub rounded-lg px-2 py-1.5 text-[11px] font-bold outline-none"
              title="Pilih target panjang durasi video"
            >
              <option value="short_60_90">Durasi: Pendek (60–90d)</option>
              <option value="medium_3_10">Durasi: Sedang (3–10 mnt)</option>
              <option value="long_15_30">Durasi: Panjang (15–30 mnt)</option>
            </select>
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
                  <span>Tersimpan</span>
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
