export type ThemeId = 'aurora-light' | 'sky' | 'aurora-dark' | 'dark';

export type VideoFormat = 'short_9_16' | 'long_16_9';

export type TargetDuration = 'short_60_90' | 'medium_3_10' | 'long_15_30';

export type PresetId =
  | 'edukasi_kesehatan'
  | 'checklist_produktivitas'
  | 'bisnis_teknologi'
  | 'reflektif_cerita';

export interface AudioPreset {
  id: PresetId;
  name: string;
  genre: string;
  bpm: string;
  ducking: string;
  transition: string;
  subtitleNote: string;
  pace: string;
  paceWpm: number;
  defaultSfx: string;
  searchKeywords: {
    intro: string;
    main: string;
    outro: string;
    sfx: string;
  };
  summary: string;
}

export interface SceneBlock {
  index: number; // 1-based
  raw: string;
  heading: string;
  visual: string;
  audio: string;
  vo: string;
  keyword: string;
  durasi: string;
  durationSeconds: number;
  sfx: string;
  defaultLabel: string;
}

export type AssetKind = 'vid' | 'img' | 'vo' | 'bgm' | 'sfx';

export interface SceneAsset {
  id: string;
  projectId: string;
  sceneIndex: number; // 0 = Global Multi-BGM/SFX Proyek, >= 1 = Scene N
  order: number;
  kind: AssetKind;
  label: string;
  originalName: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: number;
}

export interface SceneChecklist {
  visual: boolean;
  vo: boolean;
  audio: boolean;
}

export interface ProjectRecord {
  id: string;
  name: string;
  format: VideoFormat;
  targetDuration?: TargetDuration;
  presetId: PresetId;
  markdown: string;
  checklists: Record<number, SceneChecklist>;
  updatedAt: number;
}

export interface AppSettings {
  theme: ThemeId;
  activeProjectId: string;
}
