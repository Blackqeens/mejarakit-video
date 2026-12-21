#!/usr/bin/env node
/**
 * urutkan.js — Cadangan penomoran ulang file aset di folder lokal
 * Penggunaan:
 *   node scripts/urutkan.js ./folder-aset-mentah
 */
import fs from 'node:fs';
import path from 'node:path';

const targetDir = process.argv[2];

if (!targetDir) {
  console.log('Cara pakai: node scripts/urutkan.js <path-folder-aset>');
  process.exit(1);
}

const resolvedDir = path.resolve(targetDir);
if (!fs.existsSync(resolvedDir)) {
  console.error(`Folder tidak ditemukan: ${resolvedDir}`);
  process.exit(1);
}

const detectKind = (ext) => {
  const e = ext.toLowerCase();
  if (['.mp4', '.mov', '.mkv', '.webm'].includes(e)) return 'vid';
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(e)) return 'img';
  if (['.mp3', '.wav', '.m4a', '.aac'].includes(e)) return 'vo';
  return 'file';
};

const sanitize = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24) || 'aset';

const files = fs
  .readdirSync(resolvedDir)
  .filter((f) => fs.statSync(path.join(resolvedDir, f)).isFile())
  .filter((f) => !f.startsWith('urutan_vn'))
  .sort();

const manifest = ['URUTAN FILE LOKAL (VN / DAVINCI RESOLVE)', '========================================'];

files.forEach((file, idx) => {
  const ext = path.extname(file);
  const base = path.basename(file, ext);
  const nn = String(idx + 1).padStart(2, '0');
  const kind = detectKind(ext);
  const newName = `${nn}_${kind}_${sanitize(base)}${ext.toLowerCase()}`;

  if (file !== newName) {
    fs.renameSync(path.join(resolvedDir, file), path.join(resolvedDir, newName));
  }
  manifest.push(`${newName}  (asli: ${file})`);
});

fs.writeFileSync(path.join(resolvedDir, 'urutan_vn.txt'), manifest.join('\n'), 'utf8');
console.log(`Selesai! ${files.length} file diurutkan dan urutan_vn.txt dibuat di ${resolvedDir}`);
