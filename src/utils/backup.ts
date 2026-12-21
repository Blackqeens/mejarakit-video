import { AUDIO_PRESETS } from '../data/presets';
import type { PresetId, ProjectRecord, VideoFormat } from '../types';
import { slugifyLabel } from './markdownParser';

interface BackupPayload {
  version: 1;
  exportedAt: string;
  project: {
    name: string;
    format: VideoFormat;
    presetId: PresetId;
    markdown: string;
    checklists: ProjectRecord['checklists'];
  };
}

export function exportProjectBackupJson(project: ProjectRecord): void {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    project: {
      name: project.name,
      format: project.format,
      presetId: project.presetId,
      markdown: project.markdown,
      checklists: project.checklists,
    },
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup_${slugifyLabel(project.name, 'proyek')}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function parseProjectBackupJson(rawText: string): ProjectRecord {
  const parsed = JSON.parse(rawText) as Partial<BackupPayload>;
  const src = parsed.project;
  if (!src || typeof src.markdown !== 'string') {
    throw new Error('Format file backup .json tidak valid.');
  }

  const format: VideoFormat =
    src.format === 'long_16_9' ? 'long_16_9' : 'short_9_16';
  const presetId: PresetId =
    src.presetId && src.presetId in AUDIO_PRESETS
      ? src.presetId
      : 'edukasi_kesehatan';

  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: typeof src.name === 'string' && src.name.trim() ? src.name.trim() : 'Proyek Hasil Restore',
    format,
    presetId,
    markdown: src.markdown,
    checklists: src.checklists && typeof src.checklists === 'object' ? src.checklists : {},
    updatedAt: Date.now(),
  };
}
