import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  ScrollText,
  Search,
  UploadCloud,
} from 'lucide-react';
import { EditorPanel } from './components/EditorPanel';
import { FlowStepper, type WizardStep } from './components/FlowStepper';
import { Header } from './components/Header';
import { MoodMusicPanel } from './components/MoodMusicPanel';
import { SceneBoard } from './components/SceneBoard';
import { StudioLayoutModal } from './components/StudioLayoutModal';
import { TeleprompterModal } from './components/TeleprompterModal';
import {
  AUDIO_PRESETS,
  SAMPLE_LONG_16_9,
  SAMPLE_SHORT_9_16,
  SAMPLE_STORYTELLING,
  VISUAL_REFERENCES,
} from './data/presets';
import type {
  PresetId,
  ProjectRecord,
  SceneAsset,
  SceneChecklist,
  TargetDuration,
  ThemeId,
  VideoFormat,
} from './types';
import { exportProjectBackupJson, parseProjectBackupJson } from './utils/backup';
import {
  deleteAssetById,
  deleteProjectById,
  loadAllAssets,
  loadAllProjects,
  loadSettings,
  saveAsset,
  saveProject,
  saveSettings,
} from './utils/db';
import {
  detectAssetKind,
  downloadManifestTxt,
  exportSequentialZip,
} from './utils/exporter';
import {
  applyPresetToEmptyScenes,
  detectPresetFromMarkdown,
  estimateVoDuration,
  formatSecondsHuman,
  generateYoutubeChapters,
  parseMarkdownToScenes,
  slugifyLabel,
} from './utils/markdownParser';

function createEmptyProject(name = 'Proyek Baru (Kosong)'): ProjectRecord {
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    format: 'short_9_16',
    targetDuration: 'short_60_90',
    presetId: 'edukasi_kesehatan',
    markdown: '',
    checklists: {},
    updatedAt: Date.now(),
  };
}

export function App() {
  const [theme, setTheme] = useState<ThemeId>('aurora-light');
  const [viewMode, setViewMode] = useState<'wizard' | 'split'>('wizard');
  const [activeStep, setActiveStep] = useState<WizardStep>(1);
  const [projects, setProjects] = useState<ProjectRecord[]>(() => [createEmptyProject()]);
  const [activeProjectId, setActiveProjectId] = useState<string>('');
  const [allAssets, setAllAssets] = useState<SceneAsset[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<'loading' | 'saving' | 'saved'>('loading');
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [studioGuideOpen, setStudioGuideOpen] = useState(false);
  const [teleprompterOpen, setTeleprompterOpen] = useState(false);
  const enableLocalTts = import.meta.env.VITE_ENABLE_LOCAL_TTS === 'true';

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId],
  );

  const projectAssets = useMemo(
    () => allAssets.filter((a) => a.projectId === activeProject.id),
    [allAssets, activeProject.id],
  );

  const preset = AUDIO_PRESETS[activeProject.presetId] ?? AUDIO_PRESETS.edukasi_kesehatan;
  const scenes = useMemo(
    () => parseMarkdownToScenes(activeProject.markdown),
    [activeProject.markdown],
  );

  const detectedMood = useMemo(
    () => detectPresetFromMarkdown(activeProject.markdown),
    [activeProject.markdown],
  );

  const completedScenes = useMemo(
    () =>
      scenes.filter((s) => {
        const sAssets = projectAssets.filter((a) => a.sceneIndex === s.index);
        const manual = activeProject.checklists[s.index];
        const hasVisual =
          sAssets.some((a) => a.kind === 'vid' || a.kind === 'img') || Boolean(manual?.visual);
        const hasVo = sAssets.some((a) => a.kind === 'vo') || Boolean(manual?.vo);
        const hasAudio =
          sAssets.some((a) => a.kind === 'bgm' || a.kind === 'sfx') ||
          projectAssets.some((a) => a.sceneIndex === 0) ||
          Boolean(manual?.audio);
        return hasVisual && hasVo && hasAudio;
      }).length,
    [scenes, projectAssets, activeProject.checklists],
  );

  const globalBgms = useMemo(
    () =>
      projectAssets
        .filter((a) => a.sceneIndex === 0)
        .sort((a, b) => a.order - b.order),
    [projectAssets],
  );

  const sceneAssetCount = useMemo(
    () => projectAssets.filter((a) => a.sceneIndex > 0).length,
    [projectAssets],
  );

  const totalAssetsMB = useMemo(() => {
    const bytes = projectAssets.reduce((sum, a) => sum + a.size, 0);
    return Number((bytes / (1024 * 1024)).toFixed(1));
  }, [projectAssets]);

  const totalDurationSec = useMemo(() => {
    const declared = scenes.reduce((sum, s) => sum + s.durationSeconds, 0);
    if (declared > 0) return declared;
    return scenes.reduce((sum, s) => sum + estimateVoDuration(s.vo, preset.paceWpm).seconds, 0);
  }, [scenes, preset.paceWpm]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [storedSettings, storedProjects, storedAssets] = await Promise.all([
          loadSettings(),
          loadAllProjects(),
          loadAllAssets(),
        ]);
        if (!alive) return;

        if (storedSettings?.theme) {
          setTheme(storedSettings.theme);
        }

        if (storedProjects.length > 0) {
          setProjects(storedProjects);
          const targetId =
            storedSettings?.activeProjectId &&
            storedProjects.some((p) => p.id === storedSettings.activeProjectId)
              ? storedSettings.activeProjectId
              : storedProjects[0].id;
          setActiveProjectId(targetId);
        } else {
          const initial = createEmptyProject();
          setProjects([initial]);
          setActiveProjectId(initial.id);
          await saveProject(initial);
        }

        setAllAssets(storedAssets);
      } catch {
        // Fallback
      } finally {
        if (alive) {
          setHydrated(true);
          setSaveState('saved');
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !activeProjectId) return;
    saveSettings({ theme, activeProjectId }).catch(() => {});
  }, [theme, activeProjectId, hydrated]);

  useEffect(() => {
    if (!hydrated || !activeProject) return;
    setSaveState('saving');
    const timer = setTimeout(() => {
      saveProject(activeProject)
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('saved'));
    }, 350);
    return () => clearTimeout(timer);
  }, [activeProject, hydrated]);

  const updateActiveProject = (patch: Partial<ProjectRecord>) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id ? { ...p, ...patch, updatedAt: Date.now() } : p,
      ),
    );
  };

  const handleCreateProject = async () => {
    const nextNum = projects.length + 1;
    const newProj = createEmptyProject(`Proyek ${nextNum} (Kosong)`);
    setProjects((prev) => [newProj, ...prev]);
    setActiveProjectId(newProj.id);
    setActiveStep(1);
    await saveProject(newProj);
    showToast(`Proyek kosong "${newProj.name}" dibuat.`);
  };

  const handleDeleteProject = async () => {
    if (projects.length <= 1) return;
    if (!confirm(`Hapus proyek "${activeProject.name}" beserta semua aset di dalamnya?`)) return;
    const deleteId = activeProject.id;
    const remaining = projects.filter((p) => p.id !== deleteId);
    setProjects(remaining);
    setActiveProjectId(remaining[0].id);
    setAllAssets((prev) => prev.filter((a) => a.projectId !== deleteId));
    await deleteProjectById(deleteId);
    showToast('Proyek dihapus.');
  };

  const handleExportBackup = () => {
    exportProjectBackupJson(activeProject);
    showToast('Backup proyek (.json) berhasil diunduh.');
  };

  const handleImportBackup = async (rawJson: string) => {
    try {
      const restored = parseProjectBackupJson(rawJson);
      setProjects((prev) => [restored, ...prev]);
      setActiveProjectId(restored.id);
      setActiveStep(1);
      await saveProject(restored);
      showToast(`Proyek "${restored.name}" berhasil di-restore!`);
    } catch {
      showToast('File backup .json tidak valid.');
    }
  };

  const handleApplyPresetToEmpty = () => {
    const updated = applyPresetToEmptyScenes(activeProject.markdown, preset);
    updateActiveProject({ markdown: updated });
    showToast(`Preset "${preset.name}" diterapkan ke scene yang kosong.`);
  };

  const handleImportMarkdown = (markdown: string) => {
    const detected = detectPresetFromMarkdown(markdown);
    const chosenPreset = AUDIO_PRESETS[detected.presetId];
    const enriched = applyPresetToEmptyScenes(markdown, chosenPreset);
    updateActiveProject({
      markdown: enriched,
      presetId: detected.presetId,
    });
    showToast(
      `File .md diimpor! Mood otomatis terdeteksi: ${chosenPreset.name}.`,
    );
  };

  const handleLoadTemplate = (template: 'short' | 'long' | 'story') => {
    if (template === 'short') {
      updateActiveProject({
        name: '[Contoh] Short 9:16 — Tips Air Pagi',
        format: 'short_9_16',
        targetDuration: 'short_60_90',
        presetId: 'edukasi_kesehatan',
        markdown: SAMPLE_SHORT_9_16,
      });
      showToast('Contoh Short 9:16 dimuat.');
    } else if (template === 'long') {
      updateActiveProject({
        name: '[Contoh] Video Panjang 16:9 — Sistem Fokus',
        format: 'long_16_9',
        targetDuration: 'long_15_30',
        presetId: 'checklist_produktivitas',
        markdown: SAMPLE_LONG_16_9,
      });
      showToast('Contoh Video Panjang 16:9 dimuat.');
    } else {
      updateActiveProject({
        name: '[Contoh] Storytelling — Kebiasaan Kecil',
        presetId: 'reflektif_cerita',
        markdown: SAMPLE_STORYTELLING,
      });
      showToast('Contoh Storytelling dimuat.');
    }
  };

  const handleGoToStep = (step: WizardStep) => {
    // When moving from Step 1 to Step 2, auto-sync mood suggestion if markdown exists
    if (activeStep === 1 && step === 2 && activeProject.markdown.trim()) {
      const detected = detectPresetFromMarkdown(activeProject.markdown);
      if (detected.matchedKeywords.length > 0 && detected.presetId !== activeProject.presetId) {
        updateActiveProject({ presetId: detected.presetId });
      }
    }
    setViewMode('wizard');
    setActiveStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCheck = (sceneIndex: number, key: keyof SceneChecklist) => {
    const current = activeProject.checklists[sceneIndex] ?? {
      visual: false,
      vo: false,
      audio: false,
    };
    updateActiveProject({
      checklists: {
        ...activeProject.checklists,
        [sceneIndex]: { ...current, [key]: !current[key] },
      },
    });
  };

  const handleAddFiles = async (
    sceneIndex: number,
    fileList: FileList,
    defaultLabel: string,
  ) => {
    const existing = projectAssets.filter((a) => a.sceneIndex === sceneIndex);
    let nextOrder =
      existing.length > 0 ? Math.max(...existing.map((a) => a.order)) + 1 : 0;

    const newAssets: SceneAsset[] = [];
    for (const file of Array.from(fileList)) {
      const baseName = file.name.replace(/\.[^/.]+$/, '');
      const kind = sceneIndex === 0 ? 'bgm' : detectAssetKind(file);
      const asset: SceneAsset = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        projectId: activeProject.id,
        sceneIndex,
        order: nextOrder,
        kind,
        label: slugifyLabel(baseName, defaultLabel),
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        blob: file,
        createdAt: Date.now(),
      };
      nextOrder += 1;
      newAssets.push(asset);
      await saveAsset(asset);
    }

    setAllAssets((prev) =>
      [...prev, ...newAssets].sort(
        (a, b) => a.sceneIndex - b.sceneIndex || a.order - b.order,
      ),
    );
    showToast(
      sceneIndex === 0
        ? `${newAssets.length} file musik ditambahkan ke Koleksi BGM.`
        : `${newAssets.length} aset ditambahkan ke Scene ${sceneIndex}.`,
    );
  };

  const handleUpdateAsset = async (
    id: string,
    patch: Partial<Pick<SceneAsset, 'kind' | 'label'>>,
  ) => {
    let updatedItem: SceneAsset | undefined;
    setAllAssets((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...patch };
          return updatedItem;
        }
        return item;
      }),
    );
    if (updatedItem) {
      await saveAsset(updatedItem);
    }
  };

  const handleMoveAsset = async (
    sceneIndex: number,
    id: string,
    direction: 'up' | 'down',
  ) => {
    const list = projectAssets
      .filter((a) => a.sceneIndex === sceneIndex)
      .sort((a, b) => a.order - b.order);

    const idx = list.findIndex((a) => a.id === id);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;

    const reordered = [...list];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    const normalized = reordered.map((item, newOrder) => ({
      ...item,
      order: newOrder,
    }));

    setAllAssets((prev) => {
      const others = prev.filter(
        (a) => !(a.projectId === activeProject.id && a.sceneIndex === sceneIndex),
      );
      return [...others, ...normalized].sort(
        (a, b) => a.sceneIndex - b.sceneIndex || a.order - b.order,
      );
    });

    await Promise.all(normalized.map((item) => saveAsset(item)));
  };

  const handleDeleteAsset = async (id: string) => {
    const target = allAssets.find((a) => a.id === id);
    if (!target) return;

    await deleteAssetById(id);

    const remaining = allAssets
      .filter(
        (a) =>
          a.projectId === target.projectId &&
          a.sceneIndex === target.sceneIndex &&
          a.id !== id,
      )
      .sort((a, b) => a.order - b.order)
      .map((item, idx) => ({ ...item, order: idx }));

    await Promise.all(remaining.map((item) => saveAsset(item)));

    setAllAssets((prev) => {
      const others = prev.filter(
        (a) => !(a.projectId === target.projectId && a.sceneIndex === target.sceneIndex),
      );
      return [...others, ...remaining].sort(
        (a, b) => a.sceneIndex - b.sceneIndex || a.order - b.order,
      );
    });
    showToast('Aset dihapus.');
  };

  const handleDownloadManifest = () => {
    downloadManifestTxt(activeProject, scenes, projectAssets, preset);
    showToast('Manifest urutan_vn.txt diunduh.');
  };

  const handleExportZip = async () => {
    setIsExportingZip(true);
    try {
      await exportSequentialZip(activeProject, scenes, projectAssets, preset);
      showToast('Paket ZIP berurutan (+ chapter YouTube) berhasil diekspor!');
    } catch {
      showToast('Gagal mengekspor ZIP.');
    } finally {
      setIsExportingZip(false);
    }
  };

  const copyQuick = async (id: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const chaptersText = useMemo(
    () => generateYoutubeChapters(scenes, preset.paceWpm),
    [scenes, preset.paceWpm],
  );

  return (
    <div className="min-h-screen pb-10">
      <Header
        theme={theme}
        viewMode={viewMode}
        projects={projects}
        activeProject={activeProject}
        saveState={saveState}
        assetCount={projectAssets.length}
        sceneCount={scenes.length}
        isExportingZip={isExportingZip}
        onThemeChange={setTheme}
        onViewModeChange={setViewMode}
        onSelectProject={setActiveProjectId}
        onCreateProject={handleCreateProject}
        onRenameProject={(name) => updateActiveProject({ name })}
        onDeleteProject={handleDeleteProject}
        onFormatChange={(format: VideoFormat) => updateActiveProject({ format })}
        onTargetDurationChange={(targetDuration: TargetDuration) =>
          updateActiveProject({ targetDuration })
        }
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onOpenStudioGuide={() => setStudioGuideOpen(true)}
        onOpenStep3Vo={() => handleGoToStep(3)}
        onOpenTeleprompter={() => setTeleprompterOpen(true)}
        onDownloadManifest={handleDownloadManifest}
        onExportZip={handleExportZip}
      />

      <FlowStepper
        activeStep={activeStep}
        viewMode={viewMode}
        sceneCount={scenes.length}
        bgmCount={globalBgms.length}
        sceneAssetCount={sceneAssetCount}
        completedScenes={completedScenes}
        onSelectStep={handleGoToStep}
      />

      {viewMode === 'split' ? (
        <main className="mx-auto grid max-w-[1680px] grid-cols-1 gap-4 p-4 sm:px-6 lg:grid-cols-2">
          <div className="space-y-4">
            <EditorPanel
              markdown={activeProject.markdown}
              scenes={scenes}
              preset={preset}
              onMarkdownChange={(markdown) => updateActiveProject({ markdown })}
              onLoadTemplate={handleLoadTemplate}
              onImportMarkdown={handleImportMarkdown}
            />
            <MoodMusicPanel
              preset={preset}
              detectedPresetId={detectedMood.presetId}
              matchedKeywords={detectedMood.matchedKeywords}
              globalBgms={globalBgms}
              onPresetChange={(presetId: PresetId) => updateActiveProject({ presetId })}
              onApplyPresetToEmpty={handleApplyPresetToEmpty}
              onAddBgmFiles={(files) => handleAddFiles(0, files, 'bgm')}
              onUpdateAsset={handleUpdateAsset}
              onMoveAsset={(id, dir) => handleMoveAsset(0, id, dir)}
              onDeleteAsset={handleDeleteAsset}
            />
          </div>

          <SceneBoard
            scenes={scenes}
            format={activeProject.format}
            targetDuration={activeProject.targetDuration}
            preset={preset}
            assets={projectAssets}
            checklists={activeProject.checklists}
            onToggleCheck={handleToggleCheck}
            onLoadSample={() =>
              handleLoadTemplate(activeProject.format === 'short_9_16' ? 'short' : 'long')
            }
            onAddFiles={handleAddFiles}
            onUpdateAsset={handleUpdateAsset}
            onMoveAsset={handleMoveAsset}
            onDeleteAsset={handleDeleteAsset}
          />
        </main>
      ) : (
        <main className="mx-auto max-w-[1200px] space-y-4 p-4 sm:px-6">
          {/* STEP 1: Naskah / .md (Fokus Penuh, Tinggi Otomatis Tidak Terpotong) */}
          {activeStep === 1 && (
            <EditorPanel
              fullWidth
              markdown={activeProject.markdown}
              scenes={scenes}
              preset={preset}
              onMarkdownChange={(markdown) => updateActiveProject({ markdown })}
              onLoadTemplate={handleLoadTemplate}
              onImportMarkdown={handleImportMarkdown}
            />
          )}

          {/* STEP 2: Mood & Referensi Lagu (Auto-Deteksi dari .md) */}
          {activeStep === 2 && (
            <MoodMusicPanel
              preset={preset}
              detectedPresetId={detectedMood.presetId}
              matchedKeywords={detectedMood.matchedKeywords}
              globalBgms={globalBgms}
              onPresetChange={(presetId: PresetId) => updateActiveProject({ presetId })}
              onApplyPresetToEmpty={handleApplyPresetToEmpty}
              onAddBgmFiles={(files) => handleAddFiles(0, files, 'bgm')}
              onUpdateAsset={handleUpdateAsset}
              onMoveAsset={(id, dir) => handleMoveAsset(0, id, dir)}
              onDeleteAsset={handleDeleteAsset}
            />
          )}

          {/* STEP 3: Cari Klip Visual, Buat VO & Kumpulkan File */}
          {activeStep === 3 && (
            <div className="space-y-4">
              <div className="themed-card rounded-2xl p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-1.5 text-sm font-extrabold" style={{ color: 'var(--accent)' }}>
                      <ImageIcon className="h-4 w-4" />
                      5 Situs Video &amp; Foto Gratis + Persiapan Suara / Rekam
                    </h2>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Unduh klip via tombol <b>Cari Pexels / Pixabay</b>, buat VO lewat TTS, atau buka <b>Teleprompter / Cue Card</b> jika bicara langsung depan kamera.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTeleprompterOpen(true)}
                      className="themed-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm"
                    >
                      <ScrollText className="h-3.5 w-3.5" />
                      Teleprompter &amp; Cue Card
                    </button>
                    {enableLocalTts ? (
                      <a
                        href="http://127.0.0.1:8765"
                        target="_blank"
                        rel="noreferrer"
                        className="themed-sub inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
                      >
                        Build VO
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {VISUAL_REFERENCES.map((ref) => (
                    <a
                      key={ref.name}
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="themed-sub rounded-xl p-2.5 transition hover:brightness-95"
                    >
                      <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--accent)' }}>
                        <span>{ref.name}</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </div>
                      <div className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {ref.note}
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {scenes.map((scene) => {
                  const orientation = activeProject.format === 'short_9_16' ? 'portrait' : 'landscape';
                  const kw = encodeURIComponent(scene.keyword || scene.heading);
                  const sceneFilesCount = projectAssets.filter((a) => a.sceneIndex === scene.index).length;
                  return (
                    <div key={scene.index} className="themed-card rounded-2xl p-4">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="themed-btn-primary flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 font-mono text-xs font-bold">
                            {String(scene.index).padStart(2, '0')}
                          </span>
                          <h3 className="text-sm font-extrabold">{scene.heading}</h3>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {sceneFilesCount > 0 && (
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                            >
                              {sceneFilesCount} file terkumpul
                            </span>
                          )}
                          <span className="themed-sub rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                            {scene.durasi || '-'}
                          </span>
                        </div>
                      </div>
                      <p className="mb-1.5 text-xs">
                        <strong>Visual:</strong> {scene.visual || '-'}
                      </p>
                      <p className="mb-3 text-xs">
                        <strong>VO:</strong> {scene.vo || '-'}
                      </p>
                      <div className="mb-3 flex flex-wrap gap-2">
                        <a
                          href={`https://www.pexels.com/search/videos/${kw}/?orientation=${orientation}`}
                          target="_blank"
                          rel="noreferrer"
                          className="themed-btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                        >
                          <Search className="h-3.5 w-3.5" />
                          Cari Pexels ({activeProject.format === 'short_9_16' ? '9:16' : '16:9'})
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <a
                          href={`https://pixabay.com/videos/search/${kw}/`}
                          target="_blank"
                          rel="noreferrer"
                          className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                        >
                          <Search className="h-3.5 w-3.5" />
                          Cari Pixabay
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          disabled={!scene.vo}
                          onClick={() => copyQuick(`vo-${scene.index}`, scene.vo)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-40"
                          style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                        >
                          {copiedId === `vo-${scene.index}` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedId === `vo-${scene.index}` ? 'VO Disalin!' : 'Salin Teks VO'}
                        </button>
                      </div>

                      {/* Pengumpulan File Langsung di Langkah 3 */}
                      <label className="themed-sub flex cursor-pointer items-center justify-center gap-2 rounded-xl border-dashed p-2.5 text-xs font-semibold transition hover:opacity-85">
                        <input
                          type="file"
                          multiple
                          accept="video/*,image/*,audio/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.length) {
                              handleAddFiles(scene.index, e.target.files, scene.defaultLabel);
                              e.target.value = '';
                            }
                          }}
                        />
                        <UploadCloud className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                        <span>
                          Kumpulkan file klip / gambar / VO Scene {String(scene.index).padStart(2, '0')} di sini (otomatis masuk review Langkah 4)
                        </span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Kumpulkan & Urutkan File */}
          {activeStep === 4 && (
            <SceneBoard
              scenes={scenes}
              format={activeProject.format}
              targetDuration={activeProject.targetDuration}
              preset={preset}
              assets={projectAssets}
              checklists={activeProject.checklists}
              onToggleCheck={handleToggleCheck}
              onLoadSample={() =>
                handleLoadTemplate(activeProject.format === 'short_9_16' ? 'short' : 'long')
              }
              onAddFiles={handleAddFiles}
              onUpdateAsset={handleUpdateAsset}
              onMoveAsset={handleMoveAsset}
              onDeleteAsset={handleDeleteAsset}
            />
          )}

          {/* STEP 5: Ekspor Paket Siap Rakit */}
          {activeStep === 5 && (
            <div className="themed-card space-y-4 rounded-2xl p-5 sm:p-6">
              <h2 className="text-base font-extrabold" style={{ color: 'var(--accent)' }}>
                Ringkasan &amp; Ekspor Paket Siap Rakit (VN / DaVinci Resolve)
              </h2>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="themed-sub rounded-xl p-3">
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>Total Scene</div>
                  <div className="text-lg font-extrabold">{scenes.length}</div>
                </div>
                <div className="themed-sub rounded-xl p-3">
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>Estimasi Durasi</div>
                  <div className="text-lg font-extrabold">{formatSecondsHuman(totalDurationSec)}</div>
                </div>
                <div className="themed-sub rounded-xl p-3">
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>Koleksi BGM</div>
                  <div className="text-lg font-extrabold">{globalBgms.length} lagu</div>
                </div>
                <div className="themed-sub rounded-xl p-3">
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>File Aset Scene</div>
                  <div className="text-lg font-extrabold">{sceneAssetCount} file</div>
                </div>
              </div>

              <div className="themed-sub rounded-xl p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-extrabold">Chapter Timestamps YouTube (Siap Tempel)</span>
                  <button
                    type="button"
                    onClick={() => copyQuick('chapters', chaptersText)}
                    className="themed-card inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold"
                  >
                    {copiedId === 'chapters' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === 'chapters' ? 'Disalin!' : 'Salin Chapter'}
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
                  {chaptersText || '(Belum ada scene)'}
                </pre>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleExportZip}
                  disabled={scenes.length === 0 || isExportingZip}
                  className="themed-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold shadow-sm disabled:opacity-45"
                >
                  <Archive className="h-4 w-4" />
                  Ekspor Paket Berurutan (.zip){totalAssetsMB > 0 ? ` • ${totalAssetsMB} MB` : ''}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadManifest}
                  disabled={scenes.length === 0}
                  className="themed-sub inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-45"
                >
                  <Download className="h-4 w-4" />
                  Unduh Manifest (.txt)
                </button>
              </div>

              <div
                className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
              >
                <strong>Catatan Performa &amp; Privasi:</strong> Untuk proyek dengan klip video besar/panjang di HP RAM kecil
                {totalAssetsMB > 150 ? ` (total aset saat ini ${totalAssetsMB} MB)` : ''}, gunakan{' '}
                <strong>Unduh Manifest (.txt)</strong> agar tab browser tidak kehabisan memori saat membuat ZIP. Seluruh
                naskah &amp; file aset Anda hanya tersimpan lokal di <code>IndexedDB</code> perangkat ini dan tidak dikirim
                ke server mana pun.
              </div>
            </div>
          )}

          {/* Bottom Step Navigation (< Kembali | Lanjut >) */}
          <div className="themed-card flex items-center justify-between rounded-2xl px-4 py-3">
            <button
              type="button"
              disabled={activeStep === 1}
              onClick={() => handleGoToStep((activeStep - 1) as WizardStep)}
              className="themed-sub inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition hover:opacity-85 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              Kembali
            </button>

            <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              Langkah {activeStep} dari 5
            </span>

            <button
              type="button"
              disabled={activeStep === 5}
              onClick={() => handleGoToStep((activeStep + 1) as WizardStep)}
              className="themed-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold shadow-sm transition hover:brightness-105 disabled:opacity-35"
            >
              Lanjut ke Langkah {Math.min(5, activeStep + 1)}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </main>
      )}

      <StudioLayoutModal
        open={studioGuideOpen}
        format={activeProject.format}
        onClose={() => setStudioGuideOpen(false)}
      />

      <TeleprompterModal
        open={teleprompterOpen}
        scenes={scenes}
        onClose={() => setTeleprompterOpen(false)}
      />

      {toast && (
        <div
          className="themed-card fixed right-5 bottom-5 z-50 rounded-xl px-4 py-2.5 text-xs font-bold shadow-lg"
          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
