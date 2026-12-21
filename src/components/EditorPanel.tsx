import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileCode2,
  LayoutList,
  Maximize2,
  Minimize2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AudioPreset, SceneBlock } from '../types';
import { serializeScenesToMarkdown } from '../utils/markdownParser';

interface EditorPanelProps {
  markdown: string;
  scenes: SceneBlock[];
  preset: AudioPreset;
  fullWidth?: boolean;
  onMarkdownChange: (value: string) => void;
  onLoadTemplate: (template: 'short' | 'long' | 'story') => void;
  onImportMarkdown: (content: string) => void;
}

export function EditorPanel({
  markdown,
  scenes,
  preset,
  fullWidth = false,
  onMarkdownChange,
  onLoadTemplate,
  onImportMarkdown,
}: EditorPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [editorMode, setEditorMode] = useState<'form' | 'markdown'>('markdown');
  const [autoExpand, setAutoExpand] = useState(true);

  // Auto-expand textarea height so all scenes are visible without getting cut off
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (autoExpand) {
      el.style.height = 'auto';
      el.style.height = `${Math.max(460, el.scrollHeight + 16)}px`;
    } else {
      el.style.height = '380px';
    }
  }, [markdown, autoExpand, editorMode]);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportMarkdown(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const updateSceneField = (
    idx: number,
    field: 'heading' | 'visual' | 'audio' | 'vo' | 'keyword' | 'durasi' | 'sfx',
    value: string,
  ) => {
    const next = scenes.map((s, i) => (i === idx ? { ...s, [field]: value } : s));
    onMarkdownChange(serializeScenesToMarkdown(next));
  };

  const addNewScene = () => {
    const num = scenes.length + 1;
    const next = [
      ...scenes,
      {
        heading: `Scene ${num} — Bagian Baru`,
        visual: '',
        audio: '',
        vo: '',
        keyword: '',
        durasi: '15 detik',
        sfx: '',
      },
    ];
    onMarkdownChange(serializeScenesToMarkdown(next));
  };

  const moveScene = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= scenes.length) return;
    const next = [...scenes];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onMarkdownChange(serializeScenesToMarkdown(next));
  };

  const removeScene = (idx: number) => {
    const target = scenes[idx];
    const hasContent = Boolean(target?.visual.trim() || target?.vo.trim());
    if (hasContent && !confirm(`Hapus Scene ${idx + 1} ("${target.heading}")?`)) {
      return;
    }
    const next = scenes.filter((_, i) => i !== idx);
    onMarkdownChange(serializeScenesToMarkdown(next));
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'naskah_video.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const isEmpty = markdown.trim().length === 0;

  return (
    <section
      className={`themed-card flex flex-col gap-3.5 rounded-2xl p-4 sm:p-5 ${
        fullWidth ? '' : 'lg:max-h-[calc(100vh-195px)] lg:overflow-y-auto'
      }`}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="themed-sub inline-flex rounded-lg p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setEditorMode('markdown')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                editorMode === 'markdown' ? 'themed-btn-primary' : 'opacity-70'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              Mode Markdown (.md)
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('form')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                editorMode === 'form' ? 'themed-btn-primary' : 'opacity-70'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              Mode Form ({scenes.length} Scene)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={addNewScene}
            className="themed-btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Scene
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85"
          >
            <Upload className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            Upload / Import .md
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.txt,text/markdown,text/plain"
            className="hidden"
            onChange={handleFileImport}
          />

          <button
            type="button"
            disabled={!markdown.trim()}
            onClick={handleDownloadMarkdown}
            className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85 disabled:opacity-40"
            title="Simpan naskah saat ini sebagai file .md"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh .md
          </button>

          {editorMode === 'markdown' && (
            <button
              type="button"
              onClick={() => setAutoExpand((v) => !v)}
              className="themed-sub inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85"
              title="Tampilkan seluruh naskah tanpa terpotong"
            >
              {autoExpand ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {autoExpand ? 'Tinggi Penuh: ON' : 'Perluas Semua Scene'}
            </button>
          )}
        </div>
      </div>

      {/* Template Cepat Bar */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
        <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--text-muted)' }}>
          <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
          Muat Contoh Template:
        </span>
        <button
          type="button"
          onClick={() => onLoadTemplate('short')}
          className="themed-sub rounded-md px-2.5 py-1 font-semibold transition hover:opacity-80"
        >
          Contoh Short 9:16 (60–90s)
        </button>
        <button
          type="button"
          onClick={() => onLoadTemplate('long')}
          className="themed-sub rounded-md px-2.5 py-1 font-semibold transition hover:opacity-80"
        >
          Contoh Video Panjang 16:9 (15–30 mnt)
        </button>
        <button
          type="button"
          onClick={() => onLoadTemplate('story')}
          className="themed-sub rounded-md px-2.5 py-1 font-semibold transition hover:opacity-80"
        >
          Contoh Storytelling
        </button>
      </div>

      {/* Friendly Empty Starter Card */}
      {isEmpty && (
        <div className="themed-sub rounded-2xl border-dashed p-5 text-center">
          <h3 className="text-sm font-extrabold">Proyek ini masih kosong — mulai dari mana saja!</h3>
          <p className="mx-auto mt-1 max-w-lg text-xs" style={{ color: 'var(--text-muted)' }}>
            Anda cukup menuliskan gambaran besar ide video atau upload file <code>.md</code> Anda di sini.
            Nanti di <b>Langkah 2</b>, aplikasi otomatis menyarankan mood &amp; referensi lagu yang cocok!
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={addNewScene}
              className="themed-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              Mulai Tulis Scene 1
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="themed-card inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold"
            >
              <Upload className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Upload File .md Saya
            </button>
            <button
              type="button"
              onClick={() => onLoadTemplate('short')}
              className="themed-card inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold"
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
              Coba Pakai Contoh
            </button>
          </div>
        </div>
      )}

      {/* Editor Body */}
      {editorMode === 'form' ? (
        <div className="space-y-3">
          {scenes.map((scene, idx) => (
            <div key={idx} className="themed-sub rounded-xl p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex flex-1 items-center gap-2">
                  <span className="themed-btn-primary flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 font-mono text-[11px] font-bold">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <input
                    type="text"
                    value={scene.heading}
                    onChange={(e) => updateSceneField(idx, 'heading', e.target.value)}
                    placeholder="Judul Scene / Bab..."
                    className="themed-card w-full rounded-lg px-2.5 py-1 text-xs font-bold outline-none"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveScene(idx, 'up')}
                    className="themed-card rounded p-1 disabled:opacity-30"
                    title="Geser naik"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === scenes.length - 1}
                    onClick={() => moveScene(idx, 'down')}
                    className="themed-card rounded p-1 disabled:opacity-30"
                    title="Geser turun"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeScene(idx)}
                    className="rounded bg-rose-500/15 p-1 text-rose-500 hover:bg-rose-500/25"
                    title="Hapus scene"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Visual (Gambaran adegan di layar)
                  </label>
                  <input
                    type="text"
                    value={scene.visual}
                    onChange={(e) => updateSceneField(idx, 'visual', e.target.value)}
                    placeholder="Contoh: Close-up tangan menuang air putih di meja pagi..."
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Narasi VO (Teks yang dibacakan)
                  </label>
                  <textarea
                    rows={2}
                    value={scene.vo}
                    onChange={(e) => updateSceneField(idx, 'vo', e.target.value)}
                    placeholder="Tulis kalimat narasi VO di sini..."
                    className="themed-card w-full resize-y rounded-lg px-2.5 py-1.5 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Keyword Cari Klip (Pexels / Pixabay)
                  </label>
                  <input
                    type="text"
                    value={scene.keyword}
                    onChange={(e) => updateSceneField(idx, 'keyword', e.target.value)}
                    placeholder="morning coffee desk..."
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Target Durasi
                  </label>
                  <input
                    type="text"
                    value={scene.durasi}
                    onChange={(e) => updateSceneField(idx, 'durasi', e.target.value)}
                    placeholder="15 detik / 2 menit"
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Catatan Musik / BGM (opsional — bisa diisi otomatis di Langkah 2)
                  </label>
                  <input
                    type="text"
                    value={scene.audio}
                    onChange={(e) => updateSceneField(idx, 'audio', e.target.value)}
                    placeholder={`${preset.genre} (${preset.bpm})`}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Efek Suara / SFX (opsional)
                  </label>
                  <input
                    type="text"
                    value={scene.sfx}
                    onChange={(e) => updateSceneField(idx, 'sfx', e.target.value)}
                    placeholder="Soft whoosh / click"
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col">
          <textarea
            ref={textareaRef}
            value={markdown}
            onChange={(e) => onMarkdownChange(e.target.value)}
            spellCheck={false}
            placeholder={`# Scene 1 — Pembuka\nVisual: Gambaran visual adegan pertama...\nVO: Kalimat narasi yang akan dibacakan...\nKeyword: kata kunci cari video di pexels\nDurasi: 15 detik\n\n---\n\n# Scene 2 — Isi\nVisual: ...`}
            className="themed-sub w-full resize-y rounded-xl p-3.5 font-mono text-[13px] leading-relaxed outline-none"
          />
          <p className="mt-1.5 text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
            Pisahkan antar scene dengan <code>---</code>. Tinggi kotak otomatis meluas ke bawah agar semua scene terlihat utuh tanpa terpotong.
          </p>
        </div>
      )}
    </section>
  );
}
