import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clapperboard,
  Lightbulb,
  Mic,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { VideoFormat } from '../types';

interface StudioLayoutModalProps {
  open: boolean;
  format: VideoFormat;
  onClose: () => void;
}

type ScenarioType = 'talking_head' | 'product_review' | 'screen_tutorial' | 'daily_vlog';
type CameraType = 'phone' | 'webcam' | 'apsc' | 'fullframe';
type LensType = 'wide' | 'normal' | 'portrait';
type ApertureType = 'f18' | 'f28' | 'f35';
type LightGear = 'window' | 'single' | 'dual' | 'three' | 'four';
type AudioSetup = 'lav_cable' | 'shotgun_cam' | 'usb_desk' | 'wireless';
type RoomSize = 'small' | 'medium' | 'large';
type FpsOption = 24 | 30 | 60;
type DragTarget = 'creator' | 'camera' | 'keyLight' | 'fillLight' | 'rimLight' | 'accentLight';

interface Point {
  x: number;
  y: number;
}

const SCENARIO_INFO: Record<
  ScenarioType,
  {
    label: string;
    shortTip: string;
    recommendedLens: LensType;
    recommendedAudio: AudioSetup;
    recommendedLight: LightGear;
  }
> = {
  talking_head: {
    label: 'Talking Head (Bicara Depan Kamera)',
    shortTip: 'Kamera sejajar mata, Key Light 45°, jarak latar ≥ 1.4m agar berdimensi.',
    recommendedLens: 'wide',
    recommendedAudio: 'lav_cable',
    recommendedLight: 'three',
  },
  product_review: {
    label: 'Review / Demo Produk (Meja & Produk)',
    shortTip: 'Kamera agak tinggi 30–45° ke meja produk, gunakan f/4.0–f/5.6 agar seluruh produk tajam.',
    recommendedLens: 'normal',
    recommendedAudio: 'shotgun_cam',
    recommendedLight: 'three',
  },
  screen_tutorial: {
    label: 'Tutorial Layar / Edukasi (Laptop/Monitor)',
    shortTip: 'Key Light di samping monitor (45°) agar layar tidak silau; mic USB dekat mulut 15–20 cm.',
    recommendedLens: 'wide',
    recommendedAudio: 'usb_desk',
    recommendedLight: 'dual',
  },
  daily_vlog: {
    label: 'Vlog / Aktivitas Harian (Dinamis)',
    shortTip: 'Lensa Wide (1x), menghadap sumber cahaya 45°, gunakan Mic Wireless / Shotgun tanpa kabel panjang.',
    recommendedLens: 'wide',
    recommendedAudio: 'wireless',
    recommendedLight: 'window',
  },
};

const ROOM_DIMS: Record<RoomSize, { label: string; w: number; h: number }> = {
  small: { label: 'Sempit (2.2m × 2.5m)', w: 2.2, h: 2.5 },
  medium: { label: 'Standar (3.0m × 3.5m)', w: 3.0, h: 3.5 },
  large: { label: 'Lega (4.0m × 4.5m)', w: 4.0, h: 4.5 },
};

const LENS_INFO: Record<LensType, { label: string; minDist: number; maxDist: number; fovDeg: number }> = {
  wide: { label: 'Wide (HP 1x / 16–24mm)', minDist: 0.6, maxDist: 1.3, fovDeg: 68 },
  normal: { label: 'Normal (35mm)', minDist: 0.8, maxDist: 1.6, fovDeg: 48 },
  portrait: { label: 'Portrait (50mm / HP 2x)', minDist: 1.1, maxDist: 2.2, fovDeg: 34 },
};

const AUDIO_INFO: Record<AudioSetup, { label: string; cableTip: string; distance: string }> = {
  lav_cable: {
    label: 'Mic Kabel Clip-On (3.5mm / Type-C)',
    cableTip:
      'Jalur kabel 1.5–2m lewat bawah baju & lantai ke kamera/HP. Sisakan lengkungan agar tidak ketarik, jauhkan dari kabel listrik AC.',
    distance: '15 cm di dada',
  },
  shotgun_cam: {
    label: 'Shotgun Mic di Kamera (Kabel TRS)',
    cableTip:
      'Kabel TRS pendek ke port mic kamera/HP. Pastikan jarak kamera ≤ 1.2m agar suara tetap padat tanpa gema.',
    distance: 'Sesuai jarak kamera',
  },
  usb_desk: {
    label: 'Mic USB / Podcast di Meja (Boom Arm)',
    cableTip:
      'Kabel USB ke laptop/PC. Posisikan kapsul mic 15–20 cm miring 45° dari mulut tepat di luar batas bawah frame.',
    distance: '15–20 cm dari mulut',
  },
  wireless: {
    label: 'Mic Wireless (Clip-On Tanpa Kabel Panjang)',
    cableTip:
      'Receiver di kamera lewat kabel TRS pendek; transmitter di kerah. Ideal untuk aktivitas bergerak/vlog.',
    distance: '15 cm di kerah',
  },
};

const SVG_W = 480;
const SVG_H = 430;
const PAD = 34;
const INNER_W = SVG_W - PAD * 2;
const INNER_H = SVG_H - PAD * 2;

const clamp01 = (v: number) => Math.max(0.08, Math.min(0.92, v));

export function StudioLayoutModal({ open, format, onClose }: StudioLayoutModalProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<DragTarget | null>(null);

  const [scenario, setScenario] = useState<ScenarioType>('talking_head');
  const [cameraType, setCameraType] = useState<CameraType>('phone');
  const [lensType, setLensType] = useState<LensType>('wide');
  const [aperture, setAperture] = useState<ApertureType>('f35');
  const [lightGear, setLightGear] = useState<LightGear>('three');
  const [audioSetup, setAudioSetup] = useState<AudioSetup>('lav_cable');
  const [roomSize, setRoomSize] = useState<RoomSize>('medium');
  const [fps, setFps] = useState<FpsOption>(30);

  const [creator, setCreator] = useState<Point>({ x: 0.52, y: 0.48 });
  const [camera, setCamera] = useState<Point>({ x: 0.52, y: 0.80 });
  const [keyLight, setKeyLight] = useState<Point>({ x: 0.22, y: 0.70 });
  const [fillLight, setFillLight] = useState<Point>({ x: 0.82, y: 0.68 });
  const [rimLight, setRimLight] = useState<Point>({ x: 0.22, y: 0.22 });
  const [accentLight, setAccentLight] = useState<Point>({ x: 0.82, y: 0.18 });

  const room = ROOM_DIMS[roomSize];
  const lens = LENS_INFO[lensType];
  const audioInfo = AUDIO_INFO[audioSetup];
  const scenarioInfo = SCENARIO_INFO[scenario];

  const hasFill = lightGear === 'three' || lightGear === 'four';
  const hasRim = lightGear === 'three' || lightGear === 'four';
  const hasAccent = lightGear === 'dual' || lightGear === 'four';

  const applyPresetPositions = (targetScenario: ScenarioType, targetRoom: RoomSize) => {
    if (targetScenario === 'product_review') {
      setCreator({ x: 0.50, y: 0.38 });
      setCamera({ x: 0.50, y: 0.72 });
      setKeyLight({ x: 0.20, y: 0.58 });
      setFillLight({ x: 0.80, y: 0.58 });
      setRimLight({ x: 0.25, y: 0.18 });
      setAccentLight({ x: 0.80, y: 0.16 });
      return;
    }
    if (targetScenario === 'screen_tutorial') {
      setCreator({ x: 0.50, y: 0.36 });
      setCamera({ x: 0.64, y: 0.64 });
      setKeyLight({ x: 0.18, y: 0.58 });
      setFillLight({ x: 0.82, y: 0.58 });
      setRimLight({ x: 0.22, y: 0.16 });
      setAccentLight({ x: 0.82, y: 0.16 });
      return;
    }
    if (targetScenario === 'daily_vlog') {
      setCreator({ x: 0.54, y: 0.52 });
      setCamera({ x: 0.54, y: 0.76 });
      setKeyLight({ x: 0.26, y: 0.74 });
      setFillLight({ x: 0.82, y: 0.70 });
      setRimLight({ x: 0.24, y: 0.24 });
      setAccentLight({ x: 0.80, y: 0.20 });
      return;
    }
    // talking_head
    if (targetRoom === 'small') {
      setCreator({ x: 0.56, y: 0.56 });
      setCamera({ x: 0.82, y: 0.84 });
      setKeyLight({ x: 0.34, y: 0.84 });
      setFillLight({ x: 0.86, y: 0.50 });
      setRimLight({ x: 0.24, y: 0.30 });
      setAccentLight({ x: 0.16, y: 0.16 });
    } else {
      setCreator({ x: 0.52, y: 0.48 });
      setCamera({ x: 0.52, y: 0.82 });
      setKeyLight({ x: 0.22, y: 0.72 });
      setFillLight({ x: 0.82, y: 0.70 });
      setRimLight({ x: 0.22, y: 0.20 });
      setAccentLight({ x: 0.82, y: 0.18 });
    }
  };

  const handleScenarioChange = (nextScenario: ScenarioType) => {
    setScenario(nextScenario);
    const info = SCENARIO_INFO[nextScenario];
    setLensType(info.recommendedLens);
    setAudioSetup(info.recommendedAudio);
    setLightGear(info.recommendedLight);
    applyPresetPositions(nextScenario, roomSize);
  };

  const toPx = (p: Point) => ({
    x: PAD + p.x * INNER_W,
    y: PAD + p.y * INNER_H,
  });

  const metrics = useMemo(() => {
    const dxCam = (camera.x - creator.x) * room.w;
    const dyCam = (camera.y - creator.y) * room.h;
    const camDist = Math.hypot(dxCam, dyCam);

    const dxKey = (keyLight.x - creator.x) * room.w;
    const dyKey = (keyLight.y - creator.y) * room.h;

    const camAngle = Math.atan2(dyCam, dxCam);
    const keyAngle = Math.atan2(dyKey, dxKey);
    let diffRad = keyAngle - camAngle;
    while (diffRad > Math.PI) diffRad -= Math.PI * 2;
    while (diffRad < -Math.PI) diffRad += Math.PI * 2;
    const keyAngleDeg = Math.round(Math.abs((diffRad * 180) / Math.PI));
    const keySide: 'kiri' | 'kanan' = diffRad >= 0 ? 'kiri' : 'kanan';

    const backDirX = -dxCam / (camDist || 1);
    const backDirY = -dyCam / (camDist || 1);
    const cxM = creator.x * room.w;
    const cyM = creator.y * room.h;
    let bgDepth = 99;
    if (backDirX > 0.001) bgDepth = Math.min(bgDepth, (room.w - cxM) / backDirX);
    if (backDirX < -0.001) bgDepth = Math.min(bgDepth, (0 - cxM) / backDirX);
    if (backDirY > 0.001) bgDepth = Math.min(bgDepth, (room.h - cyM) / backDirY);
    if (backDirY < -0.001) bgDepth = Math.min(bgDepth, (0 - cyM) / backDirY);
    if (!Number.isFinite(bgDepth) || bgDepth > 10) bgDepth = 0;

    let score = 100;
    const tips: { ok: boolean; text: string }[] = [];

    if (keyAngleDeg >= 30 && keyAngleDeg <= 58) {
      tips.push({
        ok: true,
        text: `Key Light ${keyAngleDeg}° (${keySide}) — Pencahayaan 45° ideal & wajah/objek berdimensi.`,
      });
    } else if (keyAngleDeg < 30) {
      score -= 15;
      tips.push({
        ok: false,
        text: `Key Light ${keyAngleDeg}° terlalu lurus dari depan (flat / memantul di produk & layar). Geser ke samping 35°–50°.`,
      });
    } else if (keyAngleDeg <= 95) {
      score -= 12;
      tips.push({
        ok: false,
        text: `Key Light ${keyAngleDeg}° agak menyamping. Geser sedikit ke arah kamera agar sisi gelap tidak terlalu keras.`,
      });
    } else {
      score -= 35;
      tips.push({
        ok: false,
        text: `Key Light ${keyAngleDeg}° ada di belakang (Backlight)! Pindahkan ke depan-samping 45°.`,
      });
    }

    const cropFactor = cameraType === 'apsc' ? 1.25 : 1.0;
    const idealMin = Number((lens.minDist * cropFactor).toFixed(2));
    const idealMax = Number((lens.maxDist * cropFactor).toFixed(2));

    if (camDist >= idealMin && camDist <= idealMax) {
      tips.push({ ok: true, text: `Jarak kamera ${camDist.toFixed(2)} m pas untuk ${lens.label}.` });
    } else if (camDist < idealMin) {
      score -= 18;
      tips.push({ ok: false, text: `Kamera terlalu dekat (${camDist.toFixed(2)} m). Mundurkan ke minimal ${idealMin} m.` });
    } else {
      score -= 10;
      tips.push({ ok: false, text: `Kamera agak jauh (${camDist.toFixed(2)} m). Dekatkan ke ${idealMin}–${idealMax} m.` });
    }

    if (bgDepth >= 1.3 || scenario === 'daily_vlog') {
      tips.push({
        ok: true,
        text:
          scenario === 'daily_vlog'
            ? 'Mode Vlog: Gunakan lensa Wide (1x) + aktifkan Stabilizer agar gambar halus saat bergerak.'
            : `Jarak latar ${bgDepth.toFixed(2)} m — Ruang terasa dalam & bebas bayangan tembok.`,
      });
    } else {
      score -= 15;
      tips.push({
        ok: false,
        text: `Jarak latar ${bgDepth.toFixed(2)} m agak mepet dinding. Klik "Posisi Terbaik Otomatis" agar lebih lega.`,
      });
    }

    // Scenario-specific crucial tip
    tips.push({ ok: true, text: `${scenarioInfo.shortTip}` });

    if (scenario === 'daily_vlog' && audioSetup === 'lav_cable') {
      score -= 10;
      tips.push({
        ok: false,
        text: 'Mode Vlog dengan kabel panjang rawan tersangkut saat bergerak. Disarankan Mic Wireless atau Shotgun di kamera.',
      });
    } else if (audioSetup === 'shotgun_cam' && camDist > 1.35) {
      score -= 10;
      tips.push({
        ok: false,
        text: `Mic di kamera berjarak ${camDist.toFixed(2)} m terlalu jauh. Dekatkan ≤ 1.2 m atau pakai Mic Kabel/Wireless.`,
      });
    } else {
      tips.push({ ok: true, text: `Audio (${audioInfo.distance}): ${audioInfo.cableTip}` });
    }

    score = Math.max(15, Math.min(100, score));
    return { camDist, bgDepth, keyAngleDeg, diffRad, score, tips };
  }, [creator, camera, keyLight, room, lens, cameraType, audioSetup, audioInfo, scenario, scenarioInfo]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const py = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const nx = clamp01((px - PAD) / INNER_W);
    const ny = clamp01((py - PAD) / INNER_H);

    if (dragging === 'creator') setCreator({ x: nx, y: ny });
    if (dragging === 'camera') setCamera({ x: nx, y: ny });
    if (dragging === 'keyLight') setKeyLight({ x: nx, y: ny });
    if (dragging === 'fillLight') setFillLight({ x: nx, y: ny });
    if (dragging === 'rimLight') setRimLight({ x: nx, y: ny });
    if (dragging === 'accentLight') setAccentLight({ x: nx, y: ny });
  };

  if (!open) return null;

  const cPx = toPx(creator);
  const camPx = toPx(camera);
  const keyPx = toPx(keyLight);
  const fillPx = toPx(fillLight);
  const rimPx = toPx(rimLight);
  const accPx = toPx(accentLight);

  const deg = (rad: number) => (rad * 180) / Math.PI;
  const camToCreator = Math.atan2(cPx.y - camPx.y, cPx.x - camPx.x);
  const creatorFacingDeg = deg(Math.atan2(camPx.y - cPx.y, camPx.x - cPx.x)) + 90;
  const keyAngleToCreator = deg(Math.atan2(cPx.y - keyPx.y, cPx.x - keyPx.x)) + 90;
  const fillAngleToCreator = deg(Math.atan2(cPx.y - fillPx.y, cPx.x - fillPx.x)) + 90;
  const rimAngleToCreator = deg(Math.atan2(cPx.y - rimPx.y, cPx.x - rimPx.x)) + 90;

  // Prop position in front of creator (table/product or laptop/monitor)
  const propDistPx = 42;
  const propAngle = Math.atan2(camPx.y - cPx.y, camPx.x - cPx.x);
  const propPx = {
    x: cPx.x + Math.cos(propAngle) * propDistPx,
    y: cPx.y + Math.sin(propAngle) * propDistPx,
  };

  const fovHalfRad = ((lens.fovDeg / 2) * Math.PI) / 180;
  const fovLen = 115;
  const fovLeft = {
    x: camPx.x + Math.cos(camToCreator - fovHalfRad) * fovLen,
    y: camPx.y + Math.sin(camToCreator - fovHalfRad) * fovLen,
  };
  const fovRight = {
    x: camPx.x + Math.cos(camToCreator + fovHalfRad) * fovLen,
    y: camPx.y + Math.sin(camToCreator + fovHalfRad) * fovLen,
  };

  const makeBeam = (src: Point, dst: Point, spread: number, extraLen = 20) => {
    const ang = Math.atan2(dst.y - src.y, dst.x - src.x);
    const len = Math.max(80, Math.hypot(dst.x - src.x, dst.y - src.y) + extraLen);
    return `${src.x},${src.y} ${src.x + Math.cos(ang - spread) * len},${src.y + Math.sin(ang - spread) * len} ${src.x + Math.cos(ang + spread) * len},${src.y + Math.sin(ang + spread) * len}`;
  };

  const micPx =
    audioSetup === 'shotgun_cam'
      ? { x: camPx.x + 14, y: camPx.y - 14 }
      : audioSetup === 'usb_desk'
        ? { x: cPx.x + 26, y: cPx.y + 22 }
        : { x: cPx.x - 14, y: cPx.y + 18 };
  const cableCtrl = {
    x: Math.min(cPx.x, camPx.x) - 36,
    y: (micPx.y + camPx.y) / 2 + 16,
  };

  const shutter = fps === 24 ? '1/50s' : fps === 30 ? '1/60s' : '1/120s';
  const recAperture =
    scenario === 'product_review' && cameraType !== 'phone' && cameraType !== 'webcam'
      ? 'f/4.0 – f/5.6 (seluruh produk tajam)'
      : cameraType === 'phone' || cameraType === 'webcam'
        ? 'Otomatis (AE/AF Lock)'
        : aperture === 'f18'
          ? 'f/2.0 – f/2.8 (tajam + bokeh)'
          : aperture === 'f28'
            ? 'f/2.8 (maksimal terang)'
            : 'f/3.5 – f/4.0 + latar ≥ 1.5 m';
  const recWb =
    lightGear === 'window'
      ? '5500K – 5600K (Daylight)'
      : hasAccent
        ? '5200K (Key) + 3200K (Accent)'
        : '4500K – 5200K (Manual WB)';

  const faceLightX = 50 - Math.sin(metrics.diffRad) * 38;
  const faceLightY = 50 - Math.cos(metrics.diffRad) * 28;
  const isBacklit = metrics.keyAngleDeg > 105;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="themed-card flex max-h-[92vh] w-full max-w-[1200px] flex-col overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3"
          style={{ borderColor: 'var(--border-col)' }}
        >
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold" style={{ color: 'var(--accent)' }}>
              <Camera className="h-5 w-5" />
              Simulator Studio: Jenis Konten, Kamera, 1–4 Lampu &amp; Kabel Audio
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Pilih jenis konten lalu geser <b>Kreator</b>, <b>Kamera</b>, atau <b>Lampu</b> di denah ({format === 'short_9_16' ? 'Short 9:16' : 'YouTube 16:9'}).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="themed-sub rounded-lg p-1.5 transition hover:opacity-80"
            aria-label="Tutup simulator"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-4 overflow-y-auto p-4 sm:p-5 lg:grid-cols-12">
          {/* LEFT: Interactive Vector Diagram */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                <span
                  className="rounded-full px-3 py-1"
                  style={{
                    background: metrics.score >= 80 ? 'var(--accent-soft)' : 'var(--gold-soft)',
                    color: metrics.score >= 80 ? 'var(--accent)' : 'var(--gold)',
                  }}
                >
                  Skor: {metrics.score}/100
                </span>
                <span className="themed-sub rounded-full px-2.5 py-1">Kamera: {metrics.camDist.toFixed(2)}m</span>
                <span className="themed-sub rounded-full px-2.5 py-1">Latar: {metrics.bgDepth.toFixed(2)}m</span>
                <span className="themed-sub rounded-full px-2.5 py-1">Sudut Key: {metrics.keyAngleDeg}°</span>
              </div>

              <button
                type="button"
                onClick={() => applyPresetPositions(scenario, roomSize)}
                className="themed-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Posisi Terbaik Otomatis
              </button>
            </div>

            <div className="themed-sub relative overflow-hidden rounded-2xl p-2">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="h-auto w-full touch-none select-none"
                onPointerMove={handlePointerMove}
                onPointerUp={() => setDragging(null)}
                onPointerLeave={() => setDragging(null)}
              >
                <defs>
                  <radialGradient id="keyBeamGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde047" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#fde047" stopOpacity="0.02" />
                  </radialGradient>
                  <radialGradient id="fillBeamGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.02" />
                  </radialGradient>
                  <radialGradient id="rimBeamGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.02" />
                  </radialGradient>
                  <radialGradient id="accentGlowGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.48" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="facePreviewGrad" cx={`${faceLightX}%`} cy={`${faceLightY}%`} r="65%">
                    <stop offset="0%" stopColor={isBacklit ? '#64748b' : '#fef3c7'} />
                    <stop offset="65%" stopColor={isBacklit ? '#334155' : '#d6a47c'} />
                    <stop offset="100%" stopColor="#1e293b" />
                  </radialGradient>
                  <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.28" />
                  </filter>
                </defs>

                {/* Room Floor */}
                <rect
                  x={PAD}
                  y={PAD}
                  width={INNER_W}
                  height={INNER_H}
                  rx={14}
                  fill="rgba(148,163,184,0.09)"
                  stroke="var(--border-col)"
                  strokeWidth={2.5}
                />

                {[0.25, 0.5, 0.75].map((f) => (
                  <g key={f} opacity={0.22}>
                    <line x1={PAD + f * INNER_W} y1={PAD} x2={PAD + f * INNER_W} y2={PAD + INNER_H} stroke="var(--text-muted)" strokeDasharray="4 4" />
                    <line x1={PAD} y1={PAD + f * INNER_H} x2={PAD + INNER_W} y2={PAD + f * INNER_H} stroke="var(--text-muted)" strokeDasharray="4 4" />
                  </g>
                ))}

                <text x={SVG_W / 2} y={21} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-muted)">
                  {scenarioInfo.label} ({room.w.toFixed(1)} m × {room.h.toFixed(1)} m)
                </text>
                <text x={SVG_W / 2} y={SVG_H - 10} textAnchor="middle" fontSize="10" fill="var(--text-muted)">
                  Geser Kreator / Kamera / Lampu untuk melihat perubahan cahaya &amp; jarak
                </text>

                {/* Light Cones */}
                {hasAccent && <circle cx={accPx.x} cy={accPx.y} r={54} fill="url(#accentGlowGrad)" pointerEvents="none" />}
                <polygon points={makeBeam(keyPx, cPx, 0.32)} fill="url(#keyBeamGrad)" pointerEvents="none" />
                {hasFill && <polygon points={makeBeam(fillPx, cPx, 0.28)} fill="url(#fillBeamGrad)" pointerEvents="none" />}
                {hasRim && <polygon points={makeBeam(rimPx, cPx, 0.24, 5)} fill="url(#rimBeamGrad)" pointerEvents="none" />}

                {/* Camera FOV Cone */}
                <polygon
                  points={`${camPx.x},${camPx.y} ${fovLeft.x},${fovLeft.y} ${fovRight.x},${fovRight.y}`}
                  fill="rgba(13, 148, 136, 0.13)"
                  stroke="var(--accent)"
                  strokeOpacity={0.38}
                  strokeDasharray="3 3"
                  pointerEvents="none"
                />

                {/* Distance Line */}
                <line x1={camPx.x} y1={camPx.y} x2={cPx.x} y2={cPx.y} stroke="var(--accent)" strokeWidth={1.6} strokeDasharray="5 4" pointerEvents="none" />
                <text x={(camPx.x + cPx.x) / 2 + 8} y={(camPx.y + cPx.y) / 2} fontSize="11" fontWeight="800" fill="var(--accent)">
                  {metrics.camDist.toFixed(2)}m
                </text>

                {/* Scenario Prop: Table + Product OR Desk + Monitor */}
                {scenario === 'product_review' && (
                  <g transform={`translate(${propPx.x}, ${propPx.y}) rotate(${creatorFacingDeg})`} pointerEvents="none">
                    <rect x={-26} y={-11} width={52} height={22} rx={5} fill="#cbd5e1" stroke="#475569" strokeWidth={1.8} />
                    <rect x={-8} y={-6} width={16} height={12} rx={3} fill="#f59e0b" stroke="#ffffff" strokeWidth={1.2} />
                    <text y={21} textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--text-main)">
                      Meja &amp; Produk
                    </text>
                  </g>
                )}

                {scenario === 'screen_tutorial' && (
                  <g transform={`translate(${propPx.x}, ${propPx.y}) rotate(${creatorFacingDeg})`} pointerEvents="none">
                    <rect x={-28} y={-11} width={56} height={22} rx={5} fill="#cbd5e1" stroke="#475569" strokeWidth={1.8} />
                    <rect x={-16} y={-5} width={32} height={6} rx={2} fill="#0284c7" stroke="#ffffff" strokeWidth={1.2} />
                    <text y={21} textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--text-main)">
                      Meja &amp; Monitor
                    </text>
                  </g>
                )}

                {/* Audio Cable */}
                {audioSetup === 'lav_cable' && (
                  <path
                    d={`M ${micPx.x} ${micPx.y} Q ${cableCtrl.x} ${cableCtrl.y} ${camPx.x - 8} ${camPx.y}`}
                    fill="none"
                    stroke="#ec4899"
                    strokeWidth={2.2}
                    strokeDasharray="5 3"
                    pointerEvents="none"
                  />
                )}
                {audioSetup === 'usb_desk' && (
                  <path
                    d={`M ${micPx.x} ${micPx.y} Q ${micPx.x + 28} ${micPx.y + 18} ${camPx.x + 18} ${camPx.y}`}
                    fill="none"
                    stroke="#ec4899"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    pointerEvents="none"
                  />
                )}

                {/* Mic Indicator */}
                <g transform={`translate(${micPx.x}, ${micPx.y})`} pointerEvents="none">
                  <circle r={8} fill="#ec4899" stroke="#ffffff" strokeWidth={1.5} />
                  <rect x={-2.2} y={-4} width={4.4} height={6} rx={2.2} fill="#ffffff" />
                  <line x1={0} y1={2} x2={0} y2={5} stroke="#ffffff" strokeWidth={1.3} />
                  <text x={12} y={3} fontSize="9.5" fontWeight="700" fill="#db2777">
                    {audioSetup === 'wireless' ? 'Mic Wireless' : 'Mic + Kabel'}
                  </text>
                </g>

                {/* Accent Light */}
                {hasAccent && (
                  <g
                    transform={`translate(${accPx.x}, ${accPx.y})`}
                    style={{ cursor: 'grab' }}
                    filter="url(#softShadow)"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging('accentLight');
                    }}
                  >
                    <circle r={13} fill="#f59e0b" stroke="#ffffff" strokeWidth={2} />
                    <circle r={5} fill="#fef3c7" />
                    <text y={25} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--text-main)">
                      Accent (3200K)
                    </text>
                  </g>
                )}

                {/* Rim Light */}
                {hasRim && (
                  <g
                    transform={`translate(${rimPx.x}, ${rimPx.y})`}
                    style={{ cursor: 'grab' }}
                    filter="url(#softShadow)"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging('rimLight');
                    }}
                  >
                    <g transform={`rotate(${rimAngleToCreator})`}>
                      <rect x={-13} y={-6} width={26} height={12} rx={4} fill="#8b5cf6" stroke="#ffffff" strokeWidth={2} />
                      <line x1={-9} y1={6} x2={9} y2={6} stroke="#ddd6fe" strokeWidth={2.5} />
                    </g>
                    <text y={24} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--text-main)">
                      Rim Light
                    </text>
                  </g>
                )}

                {/* Fill Light */}
                {hasFill && (
                  <g
                    transform={`translate(${fillPx.x}, ${fillPx.y})`}
                    style={{ cursor: 'grab' }}
                    filter="url(#softShadow)"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging('fillLight');
                    }}
                  >
                    <g transform={`rotate(${fillAngleToCreator})`}>
                      <rect x={-14} y={-6} width={28} height={12} rx={4} fill="#0284c7" stroke="#ffffff" strokeWidth={2} />
                      <line x1={-10} y1={6} x2={10} y2={6} stroke="#bae6fd" strokeWidth={2.5} />
                    </g>
                    <text y={25} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--text-main)">
                      Fill Light
                    </text>
                  </g>
                )}

                {/* Key Light */}
                <g
                  transform={`translate(${keyPx.x}, ${keyPx.y})`}
                  style={{ cursor: 'grab' }}
                  filter="url(#softShadow)"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging('keyLight');
                  }}
                >
                  <g transform={`rotate(${keyAngleToCreator})`}>
                    <polygon points="-16,-8 16,-8 12,7 -12,7" fill="#eab308" stroke="#ffffff" strokeWidth={2} />
                    <line x1={-11} y1={7} x2={11} y2={7} stroke="#fef9c3" strokeWidth={3} />
                  </g>
                  <text y={26} textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--text-main)">
                    {lightGear === 'window' ? 'Jendela / Alam' : 'Key Light'} ({metrics.keyAngleDeg}°)
                  </text>
                </g>

                {/* Creator */}
                <g
                  transform={`translate(${cPx.x}, ${cPx.y})`}
                  style={{ cursor: 'grab' }}
                  filter="url(#softShadow)"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging('creator');
                  }}
                >
                  <g transform={`rotate(${creatorFacingDeg})`}>
                    <rect x={-21} y={-9} width={42} height={18} rx={9} fill="#0f766e" stroke="#ffffff" strokeWidth={2.2} />
                    <polygon points="-5,-11 5,-11 0,-18" fill="#14b8a6" stroke="#ffffff" strokeWidth={1.2} />
                    <circle cx={0} cy={-1} r={10.5} fill="#f8fafc" stroke="#0f766e" strokeWidth={2.2} />
                    <circle cx={0} cy={-1} r={7.5} fill="#1e293b" opacity={0.14} />
                  </g>
                  <text y={31} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--text-main)">
                    Kreator (Geser)
                  </text>
                </g>

                {/* Camera */}
                <g
                  transform={`translate(${camPx.x}, ${camPx.y})`}
                  style={{ cursor: 'grab' }}
                  filter="url(#softShadow)"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging('camera');
                  }}
                >
                  <g transform={`rotate(${deg(camToCreator) + 90})`}>
                    <rect x={-6} y={-19} width={12} height={9} rx={2} fill="#334155" stroke="#ffffff" strokeWidth={1.5} />
                    <rect x={-14} y={-11} width={28} height={18} rx={4} fill="#0f172a" stroke="var(--accent)" strokeWidth={2.2} />
                    <circle cx={8} cy={-5} r={2} fill="#10b981" />
                  </g>
                  <text y={26} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--text-main)">
                    Kamera
                  </text>
                </g>

                {/* Face Lighting Preview */}
                <g transform="translate(46, 46)">
                  <rect x={-4} y={-4} width={66} height={74} rx={10} fill="var(--surface)" stroke="var(--border-col)" />
                  <circle cx={29} cy={26} r={19} fill="url(#facePreviewGrad)" stroke="var(--border-col)" />
                  <text x={29} y={59} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-muted)">
                    Efek Wajah
                  </text>
                </g>
              </svg>
            </div>

            {/* Live Feedback */}
            <div className="space-y-1.5">
              {metrics.tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-semibold"
                  style={
                    tip.ok
                      ? { background: 'var(--accent-soft)', color: 'var(--accent)' }
                      : { background: 'var(--gold-soft)', color: 'var(--gold)' }
                  }
                >
                  {tip.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{tip.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Scenario, Gear, 1-4 Lights, Audio Cable, Settings */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {/* Scenario Selector */}
            <div className="themed-sub space-y-2 rounded-2xl p-3.5">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase" style={{ color: 'var(--gold)' }}>
                <Clapperboard className="h-3.5 w-3.5" />
                Jenis Konten / Skenario Syuting
              </h3>
              <select
                value={scenario}
                onChange={(e) => handleScenarioChange(e.target.value as ScenarioType)}
                className="themed-card w-full rounded-lg px-2.5 py-2 text-xs font-bold outline-none"
              >
                <option value="talking_head">Talking Head (Bicara Depan Kamera)</option>
                <option value="product_review">Review atau Demo Produk (Meja / Produk)</option>
                <option value="screen_tutorial">Tutorial Layar / Edukasi (Monitor / Laptop)</option>
                <option value="daily_vlog">Vlog / Aktivitas Harian (Dinamis)</option>
              </select>
            </div>

            <div className="themed-sub space-y-2.5 rounded-2xl p-3.5">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase" style={{ color: 'var(--accent)' }}>
                <User className="h-3.5 w-3.5" />
                Alat Kamera, 1–4 Lampu &amp; Ruangan
              </h3>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Kamera
                  </label>
                  <select
                    value={cameraType}
                    onChange={(e) => setCameraType(e.target.value as CameraType)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="phone">Smartphone (HP)</option>
                    <option value="webcam">Webcam Laptop/PC</option>
                    <option value="apsc">Mirrorless / DSLR APS-C</option>
                    <option value="fullframe">Mirrorless Full-Frame</option>
                  </select>
                </div>

                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Lensa / Jarak Fokal
                  </label>
                  <select
                    value={lensType}
                    onChange={(e) => setLensType(e.target.value as LensType)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="wide">Wide (HP 1x / 16–24mm)</option>
                    <option value="normal">Normal (35mm)</option>
                    <option value="portrait">Portrait (50mm / HP 2x)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Bukaan Lensa (Aperture)
                  </label>
                  <select
                    value={aperture}
                    onChange={(e) => setAperture(e.target.value as ApertureType)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="f18">f/1.4 – f/1.8 (Bokeh Besar)</option>
                    <option value="f28">f/2.8 (Menengah)</option>
                    <option value="f35">f/3.5–5.6 (Lensa Kit / HP)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Ukuran Ruangan
                  </label>
                  <select
                    value={roomSize}
                    onChange={(e) => setRoomSize(e.target.value as RoomSize)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="small">Sempit (2.2m × 2.5m)</option>
                    <option value="medium">Standar (3.0m × 3.5m)</option>
                    <option value="large">Lega (4.0m × 4.5m)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Jumlah &amp; Jenis Lampu (1–4 Lampu)
                  </label>
                  <select
                    value={lightGear}
                    onChange={(e) => setLightGear(e.target.value as LightGear)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="window">1. Hanya Jendela / Cahaya Alami (Gratis)</option>
                    <option value="single">1 Lampu — Key Light (Softbox / Ring Light)</option>
                    <option value="dual">2 Lampu — Key Light + Warm Accent Latar</option>
                    <option value="three">3 Lampu — Key + Fill + Rim Light (Three-Point)</option>
                    <option value="four">4 Lampu Studio — Key + Fill + Rim + Warm Accent</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-0.5 flex items-center gap-1 text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    <Mic className="h-3 w-3" style={{ color: '#db2777' }} />
                    Opsi Mic &amp; Kabel Audio
                  </label>
                  <select
                    value={audioSetup}
                    onChange={(e) => setAudioSetup(e.target.value as AudioSetup)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="lav_cable">Mic Kabel Clip-On (3.5mm / Type-C)</option>
                    <option value="shotgun_cam">Shotgun Mic di Kamera (Kabel TRS)</option>
                    <option value="usb_desk">Mic USB / Podcast di Meja (Boom Arm)</option>
                    <option value="wireless">Mic Wireless (Tanpa Kabel Panjang)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Frame Rate (FPS)
                  </label>
                  <select
                    value={fps}
                    onChange={(e) => setFps(Number(e.target.value) as FpsOption)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value={24}>24 fps (Sinematik)</option>
                    <option value={30}>30 fps (Standar YouTube/Reels)</option>
                    <option value={60}>60 fps (Sangat Halus / Vlog)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Recommended Camera Settings */}
            <div className="themed-sub space-y-2 rounded-2xl p-3.5 text-xs">
              <h3 className="flex items-center gap-1.5 font-extrabold uppercase" style={{ color: 'var(--gold)' }}>
                <Lightbulb className="h-3.5 w-3.5" />
                Setting Kamera Disarankan
              </h3>
              <div className="space-y-1.5">
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Shutter Speed (180°)</span>
                  <strong>{shutter}</strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Aperture</span>
                  <strong className="text-right">{recAperture}</strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>ISO Aman</span>
                  <strong>100 – 800</strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>White Balance</span>
                  <strong className="text-right">{recWb}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
