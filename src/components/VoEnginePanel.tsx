import { useEffect, useState } from 'react';
import { Loader2, Mic, Play, RefreshCw, Square, Volume2 } from 'lucide-react';
import type { SceneBlock } from '../types';

interface VoiceOption {
  id: string;
  label: string;
}

interface VoEnginePanelProps {
  apiUrl: string;
  scenes: SceneBlock[];
  onAttachVoBlob: (sceneIndex: number, blob: Blob, filename: string, durationSec: number) => Promise<void>;
}

const FALLBACK_VOICES: VoiceOption[] = [
  { id: 'en-US-BrianMultilingualNeural', label: 'Multilingual - Brian (Pria, Narator)' },
  { id: 'en-US-AndrewMultilingualNeural', label: 'Multilingual - Andrew (Pria, Natural)' },
  { id: 'en-US-AvaMultilingualNeural', label: 'Multilingual - Ava (Wanita, Natural)' },
  { id: 'id-ID-ArdiNeural', label: 'Indonesia - Ardi (Pria)' },
  { id: 'id-ID-GadisNeural', label: 'Indonesia - Gadis (Wanita)' },
];

function measureBlobDuration(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio();
    const done = (sec: number) => {
      URL.revokeObjectURL(url);
      resolve(sec);
    };
    audio.onloadedmetadata = () => {
      done(Number.isFinite(audio.duration) ? Number(audio.duration.toFixed(1)) : 0);
    };
    audio.onerror = () => done(0);
    audio.src = url;
  });
}

export function VoEnginePanel({ apiUrl, scenes, onAttachVoBlob }: VoEnginePanelProps) {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [voices, setVoices] = useState<VoiceOption[]>(FALLBACK_VOICES);
  const [voice, setVoice] = useState<string>('en-US-BrianMultilingualNeural');
  const [rate, setRate] = useState<number>(10);
  const [pitch, setPitch] = useState<number>(-6);
  const [volume, setVolume] = useState<number>(0);
  const [busyScene, setBusyScene] = useState<number | null>(null);
  const [busyAll, setBusyAll] = useState<boolean>(false);
  const [durations, setDurations] = useState<Record<number, number>>({});
  const [previewUrls, setPreviewUrls] = useState<Record<number, string>>({});
  const [seqPlaying, setSeqPlaying] = useState<boolean>(false);
  const [activePlayScene, setActivePlayScene] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cleanUrl = apiUrl.replace(/\/+$/, '');

  const checkHealth = async () => {
    setStatus('checking');
    setErrorMsg(null);
    try {
      const res = await fetch(`${cleanUrl}/api/health`);
      if (!res.ok) throw new Error('offline');
      setStatus('online');
      const vRes = await fetch(`${cleanUrl}/api/voices`);
      if (vRes.ok) {
        const list = (await vRes.json()) as VoiceOption[];
        if (Array.isArray(list) && list.length > 0) setVoices(list);
      }
    } catch {
      setStatus('offline');
    }
  };

  useEffect(() => {
    checkHealth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanUrl]);

  const generateForScene = async (scene: SceneBlock): Promise<boolean> => {
    if (!scene.vo.trim()) return false;
    setBusyScene(scene.index);
    setErrorMsg(null);
    try {
      const res = await fetch(`${cleanUrl}/api/generate-layer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `scene_${scene.index}`,
          text: scene.vo,
          voice,
          rate,
          pitch,
          volume,
        }),
      });
      const data = (await res.json()) as { audioFile?: string; error?: string };
      if (!res.ok || !data.audioFile) {
        throw new Error(data.error || 'Gagal membuat VO');
      }

      const audioRes = await fetch(`${cleanUrl}/output/${encodeURI(data.audioFile)}?t=${Date.now()}`);
      const blob = await audioRes.blob();
      const durationSec = await measureBlobDuration(blob);
      const localUrl = URL.createObjectURL(blob);

      setPreviewUrls((prev) => {
        if (prev[scene.index]) URL.revokeObjectURL(prev[scene.index]);
        return { ...prev, [scene.index]: localUrl };
      });
      setDurations((prev) => ({ ...prev, [scene.index]: durationSec }));

      const nn = String(scene.index).padStart(2, '0');
      await onAttachVoBlob(scene.index, blob, `vo_scene_${nn}.mp3`, durationSec);
      return true;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghubungi mesin VO');
      return false;
    } finally {
      setBusyScene(null);
    }
  };

  const generateAll = async () => {
    const targets = scenes.filter((s) => s.vo.trim().length > 0);
    if (targets.length === 0) return;
    setBusyAll(true);
    for (const sc of targets) {
      const ok = await generateForScene(sc);
      if (!ok) break;
    }
    setBusyAll(false);
  };

  const playSequential = async () => {
    if (seqPlaying) {
      setSeqPlaying(false);
      setActivePlayScene(null);
      return;
    }
    const playable = scenes.filter((s) => Boolean(previewUrls[s.index]));
    if (playable.length === 0) return;

    setSeqPlaying(true);
    for (const sc of playable) {
      setActivePlayScene(sc.index);
      await new Promise<void>((resolve) => {
        const audio = new Audio(previewUrls[sc.index]);
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
    }
    setSeqPlaying(false);
    setActivePlayScene(null);
  };

  return (
    <div className="themed-card rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold" style={{ color: 'var(--accent)' }}>
            <Mic className="h-4 w-4" />
            Mesin VO Terintegrasi (Edge-TTS Lokal)
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Buat suara VO langsung di sini — durasi asli otomatis terukur &amp; file langsung masuk ke kartu scene di Langkah 4!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
            style={
              status === 'online'
                ? { background: 'var(--accent-soft)', color: 'var(--accent)' }
                : { background: 'var(--gold-soft)', color: 'var(--gold)' }
            }
          >
            {status === 'online'
              ? 'Terhubung'
              : status === 'checking'
                ? 'Mengecek...'
                : 'Mesin VO Belum Nyala'}
          </span>
          <button
            type="button"
            onClick={checkHealth}
            className="themed-sub inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold"
          >
            <RefreshCw className="h-3 w-3" />
            Cek Ulang
          </button>
        </div>
      </div>

      {status !== 'online' ? (
        <div
          className="rounded-xl px-3.5 py-2.5 text-xs"
          style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
        >
          Server VO lokal (<code>{cleanUrl}</code>) belum aktif. Klik dua kali shortcut Desktop{' '}
          <strong>Edge-TTS Voice Over</strong> lalu klik <strong>Cek Ulang</strong> — atau tetap gunakan tombol{' '}
          <strong>Salin Teks VO</strong> secara manual di bawah (aplikasi tetap berjalan normal 100%).
        </div>
      ) : (
        <div className="space-y-3">
          {/* Global VO Settings */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                Suara VO
              </label>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className="themed-sub w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
              >
                {voices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="themed-sub rounded-lg px-2.5 py-1.5">
              <div className="flex justify-between text-[11px]">
                <span>Rate</span>
                <strong>{rate >= 0 ? `+${rate}%` : `${rate}%`}</strong>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="themed-sub rounded-lg px-2.5 py-1.5">
              <div className="flex justify-between text-[11px]">
                <span>Pitch / Vol</span>
                <strong>
                  {pitch >= 0 ? `+${pitch}Hz` : `${pitch}Hz`} / {volume >= 0 ? `+${volume}%` : `${volume}%`}
                </strong>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="range"
                  min={-15}
                  max={15}
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  className="w-1/2"
                />
                <input
                  type="range"
                  min={-20}
                  max={20}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-1/2"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAll || busyScene !== null}
              onClick={generateAll}
              className="themed-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-45"
            >
              {busyAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Volume2 className="h-3.5 w-3.5" />}
              Generate Semua VO &amp; Masukkan ke Scene
            </button>

            <button
              type="button"
              disabled={Object.keys(previewUrls).length === 0}
              onClick={playSequential}
              className="themed-sub inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-40"
            >
              {seqPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {seqPlaying ? 'Memutar...' : 'Preview VO Berurutan'}
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-500">
              {errorMsg}
            </div>
          )}

          {/* Per-scene quick VO row */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {scenes.map((sc) => {
              const isBusy = busyScene === sc.index;
              const url = previewUrls[sc.index];
              const dur = durations[sc.index];
              const isPlaying = activePlayScene === sc.index;
              return (
                <div
                  key={sc.index}
                  className="themed-sub rounded-xl p-2.5 transition"
                  style={isPlaying ? { borderColor: 'var(--accent)' } : undefined}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold">
                      {String(sc.index).padStart(2, '0')}. {sc.heading}
                    </span>
                    {dur !== undefined && dur > 0 && (
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        Asli: {dur}d
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!sc.vo.trim() || isBusy || busyAll}
                      onClick={() => generateForScene(sc)}
                      className="themed-card inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold disabled:opacity-40"
                    >
                      {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mic className="h-3 w-3" />}
                      {url ? 'Generate Ulang' : 'Generate VO'}
                    </button>
                    {url && <audio controls src={url} className="h-7 flex-1 min-w-[140px]" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
