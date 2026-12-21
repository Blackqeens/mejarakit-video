import JSZip from 'jszip';
import type { AssetKind, AudioPreset, ProjectRecord, SceneAsset, SceneBlock } from '../types';
import { formatSecondsHuman, generateYoutubeChapters, slugifyLabel } from './markdownParser';

export function detectAssetKind(file: File): AssetKind {
  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  if (mime.startsWith('video/') || /\.(mp4|mov|mkv|webm)$/i.test(name)) {
    return 'vid';
  }
  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(name)) {
    return 'img';
  }
  if (mime.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(name)) {
    if (name.includes('bgm') || name.includes('music') || name.includes('musik')) {
      return 'bgm';
    }
    if (name.includes('sfx') || name.includes('whoosh') || name.includes('click') || name.includes('pop')) {
      return 'sfx';
    }
    return 'vo';
  }
  return 'vid';
}

export function getExtension(filename: string): string {
  const match = filename.match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : 'bin';
}

export function getSubClipSuffix(order: number, totalInScene: number): string {
  if (totalInScene <= 1) return '';
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  if (order < alphabet.length) return alphabet[order];
  return `z${order - alphabet.length + 1}`;
}

export function buildAssetFilename(asset: SceneAsset, sceneAssetsCount: number): string {
  const ext = getExtension(asset.originalName);
  const safeLabel = slugifyLabel(asset.label, 'aset');

  // Global Multi-BGM / SFX Proyek (sceneIndex === 0)
  if (asset.sceneIndex === 0) {
    const num = String(asset.order + 1).padStart(2, '0');
    return `00_${asset.kind}_${num}_${safeLabel}.${ext}`;
  }

  const nn = String(asset.sceneIndex).padStart(2, '0');
  const sub = getSubClipSuffix(asset.order, sceneAssetsCount);
  return `${nn}${sub}_${asset.kind}_${safeLabel}.${ext}`;
}

export function generateManifestText(
  project: ProjectRecord,
  scenes: SceneBlock[],
  assets: SceneAsset[],
  preset: AudioPreset,
): string {
  const totalSec = scenes.reduce((acc, s) => acc + s.durationSeconds, 0);
  const isShort = project.format === 'short_9_16';
  const targetLabel =
    project.targetDuration === 'short_60_90'
      ? '60–90 detik'
      : project.targetDuration === 'medium_3_10'
        ? '3–10 menit'
        : project.targetDuration === 'long_15_30'
          ? '15–30 menit'
          : isShort
            ? '60–90 detik'
            : '15–30 menit';
  const globalAudio = assets.filter((a) => a.sceneIndex === 0).sort((a, b) => a.order - b.order);

  const lines: string[] = [
    '============================================================',
    `MEJARAKIT VIDEO — URUTAN IMPOR VN / DAVINCI RESOLVE`,
    '============================================================',
    `Proyek         : ${project.name}`,
    `Format Video   : ${isShort ? 'Short Vertikal 9:16 (1080x1920 px, MP4)' : 'Video Horizontal 16:9 (1920x1080 px, MP4)'}`,
    `Target Durasi  : ${targetLabel} (Estimasi draft: ${formatSecondsHuman(totalSec)})`,
    `Total Scene    : ${scenes.length} scene/bab`,
    `Total Aset     : ${assets.length} file`,
    '',
    '--- PRESET AUDIO & MOOD AKTIF ---',
    `Preset         : ${preset.name}`,
    `Genre & BPM    : ${preset.genre} (${preset.bpm})`,
    `Ducking BGM    : Turunkan volume BGM ke ${preset.ducking} saat VO aktif`,
    `Transisi       : ${preset.transition}`,
    `Pace Narasi    : ${preset.pace}`,
    `Subtitle       : ${preset.subtitleNote}`,
    `SFX Default    : ${preset.defaultSfx}`,
    '',
  ];

  if (globalAudio.length > 0) {
    lines.push('--- KOLEKSI MULTI-BGM & SFX PROYEK ---');
    globalAudio.forEach((a) => {
      lines.push(`  - ${buildAssetFilename(a, globalAudio.length)}  (asli: ${a.originalName})`);
    });
    lines.push('');
  }

  lines.push('============================================================');
  lines.push('DAFTAR URUTAN FILE PER SCENE (IMPOR SESUAI NOMOR)');
  lines.push('============================================================');

  const assetsByScene = new Map<number, SceneAsset[]>();
  for (const a of assets.filter((x) => x.sceneIndex > 0)) {
    const list = assetsByScene.get(a.sceneIndex) ?? [];
    list.push(a);
    assetsByScene.set(a.sceneIndex, list);
  }

  for (const scene of scenes) {
    const sceneAssets = (assetsByScene.get(scene.index) ?? []).sort((a, b) => a.order - b.order);
    lines.push('');
    lines.push(`[Scene ${String(scene.index).padStart(2, '0')}] ${scene.heading} (${scene.durasi || '-'})`);
    lines.push(`  Visual : ${scene.visual || '-'}`);
    lines.push(`  Audio  : ${scene.audio || `${preset.genre}, ${preset.bpm} (BGM ${preset.ducking})`}`);
    if (scene.sfx) lines.push(`  SFX    : ${scene.sfx}`);
    lines.push(`  VO     : ${scene.vo || '-'}`);
    if (scene.keyword) lines.push(`  Keyword: ${scene.keyword}`);

    if (sceneAssets.length === 0) {
      lines.push('  Aset   : (Belum ada file lokal yang di-drop)');
    } else {
      lines.push('  Aset   :');
      sceneAssets.forEach((asset) => {
        const renamed = buildAssetFilename(asset, sceneAssets.length);
        lines.push(`    - ${renamed}  (asli: ${asset.originalName})`);
      });
    }
  }

  lines.push('');
  lines.push('============================================================');
  lines.push('CHAPTER TIMESTAMPS YOUTUBE (SIAP TEMPEL KE DESKRIPSI):');
  lines.push(generateYoutubeChapters(scenes, preset.paceWpm));
  lines.push('');
  lines.push('============================================================');
  lines.push('TIPS IMPOR & SINKRONISASI DI EDITOR (CAPCUT / VN / DAVINCI):');
  lines.push('1. Saat impor di galeri HP (CapCut/VN), pilih "Urutkan Nama (A-Z)"');
  lines.push('   agar urutan 01_, 02a_, 02b_ tetap berbaris rapi.');
  lines.push('2. Jika video & suara direkam terpisah, tepuk tangan 1x di awal');
  lines.push('   rekaman untuk patokan sinkronisasi audio.');
  lines.push('3. Turunkan volume BGM ke 10%-15% setiap kali VO aktif.');
  lines.push('============================================================');

  return lines.join('\n');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadManifestTxt(
  project: ProjectRecord,
  scenes: SceneBlock[],
  assets: SceneAsset[],
  preset: AudioPreset,
): void {
  const content = generateManifestText(project, scenes, assets, preset);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, 'urutan_vn.txt');
}

export async function exportSequentialZip(
  project: ProjectRecord,
  scenes: SceneBlock[],
  assets: SceneAsset[],
  preset: AudioPreset,
): Promise<void> {
  const zip = new JSZip();
  zip.file('urutan_vn.txt', generateManifestText(project, scenes, assets, preset));
  zip.file('chapters_youtube.txt', generateYoutubeChapters(scenes, preset.paceWpm));

  const assetsByScene = new Map<number, SceneAsset[]>();
  for (const a of assets) {
    const list = assetsByScene.get(a.sceneIndex) ?? [];
    list.push(a);
    assetsByScene.set(a.sceneIndex, list);
  }

  const usedNames = new Set<string>(['urutan_vn.txt', 'chapters_youtube.txt']);

  for (const [, list] of assetsByScene.entries()) {
    list.sort((a, b) => a.order - b.order);
    for (const asset of list) {
      let filename = buildAssetFilename(asset, list.length);
      let counter = 2;
      while (usedNames.has(filename)) {
        const dotIdx = filename.lastIndexOf('.');
        filename = `${filename.slice(0, dotIdx)}_${counter}${filename.slice(dotIdx)}`;
        counter += 1;
      }
      usedNames.add(filename);
      zip.file(filename, asset.blob);
    }
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const slugProj = slugifyLabel(project.name, 'proyek');
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerDownload(zipBlob, `mejarakit_${slugProj}_${dateStamp}.zip`);
}
