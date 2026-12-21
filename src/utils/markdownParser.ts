import type { AudioPreset, PresetId, SceneBlock } from '../types';

const FIELD_REGEX = /^(Visual|Audio|VO|Keyword|Durasi|SFX)\s*:\s*(.*)$/i;

export function slugifyLabel(input: string, fallback: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .join('_')
    .replace(/_+/g, '_')
    .slice(0, 24);
  return cleaned || fallback;
}

export function parseDurationToSeconds(durasi: string): number {
  if (!durasi) return 0;
  const trimmed = durasi.trim().toLowerCase();

  const mmss = trimmed.match(/(\d+)\s*:\s*(\d+)/);
  if (mmss) {
    return parseInt(mmss[1], 10) * 60 + parseInt(mmss[2], 10);
  }

  const range = trimmed.match(/(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)/);
  if (range) {
    const a = parseFloat(range[1].replace(',', '.'));
    const b = parseFloat(range[2].replace(',', '.'));
    const avg = (a + b) / 2;
    return trimmed.includes('menit') || trimmed.includes('mnt') || trimmed.includes('min')
      ? Math.round(avg * 60)
      : Math.round(avg);
  }

  const single = trimmed.match(/(\d+(?:[.,]\d+)?)/);
  if (single) {
    const val = parseFloat(single[1].replace(',', '.'));
    if (trimmed.includes('menit') || trimmed.includes('mnt') || trimmed.includes('min')) {
      return Math.round(val * 60);
    }
    return Math.round(val);
  }

  return 0;
}

export function estimateVoDuration(voText: string, wpm = 140): { words: number; seconds: number } {
  const words = voText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  if (words === 0) return { words: 0, seconds: 0 };
  const seconds = Math.max(1, Math.round((words / wpm) * 60));
  return { words, seconds };
}

export function formatSecondsHuman(totalSec: number): string {
  if (totalSec <= 0) return '0d';
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m === 0) return `${s}d`;
  return s === 0 ? `${m}m` : `${m}m ${s}d`;
}

export function formatTimestamp(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function parseMarkdownToScenes(markdown: string): SceneBlock[] {
  const normalized = markdown.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const rawBlocks = normalized
    .split(/\n\s*---+\s*\n/g)
    .map((block) => block.trim())
    .filter(Boolean);

  return rawBlocks.map((raw, idx) => {
    const lines = raw.split('\n');
    let heading = '';
    const fields: Record<string, string> = {
      visual: '',
      audio: '',
      vo: '',
      keyword: '',
      durasi: '',
      sfx: '',
    };

    let activeField: string | null = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      if (!heading && /^#{1,3}\s+/.test(trimmed)) {
        heading = trimmed.replace(/^#{1,3}\s+/, '').trim();
        activeField = null;
        continue;
      }

      const match = trimmed.match(FIELD_REGEX);
      if (match) {
        const key = match[1].toLowerCase();
        const value = match[2].trim();
        fields[key] = value;
        activeField = key;
      } else if (activeField) {
        fields[activeField] = fields[activeField]
          ? `${fields[activeField]} ${trimmed}`
          : trimmed;
      } else if (!fields.visual) {
        fields.visual = trimmed;
      }
    }

    const index = idx + 1;
    const durationSeconds = parseDurationToSeconds(fields.durasi);
    const labelSource = heading || fields.visual || `scene_${index}`;
    const defaultLabel = slugifyLabel(labelSource, `scene_${index}`);

    return {
      index,
      raw,
      heading: heading || `Scene ${index}`,
      visual: fields.visual,
      audio: fields.audio,
      vo: fields.vo,
      keyword: fields.keyword,
      durasi: fields.durasi,
      durationSeconds,
      sfx: fields.sfx,
      defaultLabel,
    };
  });
}

export function serializeScenesToMarkdown(
  scenes: Array<Pick<SceneBlock, 'heading' | 'visual' | 'audio' | 'vo' | 'keyword' | 'durasi' | 'sfx'>>,
): string {
  return scenes
    .map((s, idx) => {
      const lines = [
        `# ${s.heading.trim() || `Scene ${idx + 1}`}`,
        `Visual: ${s.visual.trim()}`,
        `Audio: ${s.audio.trim()}`,
        `VO: ${s.vo.trim()}`,
        `Keyword: ${s.keyword.trim()}`,
        `Durasi: ${s.durasi.trim()}`,
        `SFX: ${s.sfx.trim()}`,
      ];
      return lines.join('\n');
    })
    .join('\n\n---\n\n');
}

export function applyPresetToEmptyScenes(markdown: string, preset: AudioPreset): string {
  const scenes = parseMarkdownToScenes(markdown);
  if (scenes.length === 0) return markdown;

  const presetAudio = `${preset.genre}, ${preset.bpm} (BGM ${preset.ducking} saat VO, ${preset.transition})`;
  const updated = scenes.map((s) => ({
    ...s,
    audio: s.audio.trim() ? s.audio : presetAudio,
    sfx: s.sfx.trim() ? s.sfx : preset.defaultSfx,
  }));

  return serializeScenesToMarkdown(updated);
}

export function generateYoutubeChapters(scenes: SceneBlock[], wpm = 140): string {
  let cursor = 0;
  return scenes
    .map((s) => {
      const stamp = formatTimestamp(cursor);
      const sec = s.durationSeconds > 0 ? s.durationSeconds : estimateVoDuration(s.vo, wpm).seconds || 15;
      cursor += sec;
      return `${stamp} ${s.heading}`;
    })
    .join('\n');
}

const PRESET_KEYWORDS: Record<PresetId, string[]> = {
  edukasi_kesehatan: [
    'kesehatan', 'sehat', 'air', 'tidur', 'tubuh', 'makan', 'vitamin', 'olahraga',
    'otak', 'edukasi', 'belajar', 'fakta', 'dokter', 'medis', 'nutrisi', 'dehidrasi',
  ],
  checklist_produktivitas: [
    'fokus', 'produktif', 'produktivitas', 'checklist', 'daftar', 'jadwal', 'waktu',
    'kerja', 'kebiasaan', 'rutinitas', 'tips', 'langkah', 'aturan', 'multitasking', 'prioritas',
  ],
  bisnis_teknologi: [
    'bisnis', 'teknologi', 'ai', 'startup', 'uang', 'keuangan', 'investasi', 'marketing',
    'strategi', 'aplikasi', 'software', 'digital', 'karir', 'profit', 'usaha', 'omzet',
  ],
  reflektif_cerita: [
    'cerita', 'kisah', 'hidup', 'perasaan', 'dulu', 'malam', 'refleksi', 'pelajaran',
    'perjalanan', 'tenang', 'hati', 'pengalaman', 'kenangan', 'konflik', 'titik balik',
  ],
};

export function detectPresetFromMarkdown(markdown: string): {
  presetId: PresetId;
  matchedKeywords: string[];
} {
  const lower = markdown.toLowerCase();
  let bestId: PresetId = 'edukasi_kesehatan';
  let bestMatches: string[] = [];

  (Object.keys(PRESET_KEYWORDS) as PresetId[]).forEach((pid) => {
    const matches = PRESET_KEYWORDS[pid].filter((kw) => lower.includes(kw));
    if (matches.length > bestMatches.length) {
      bestId = pid;
      bestMatches = matches;
    }
  });

  return { presetId: bestId, matchedKeywords: bestMatches.slice(0, 4) };
}
