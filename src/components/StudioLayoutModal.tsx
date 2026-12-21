import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Lightbulb,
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

type CameraType = 'phone' | 'webcam' | 'apsc' | 'fullframe';
type LensType = 'wide' | 'normal' | 'portrait';
type ApertureType = 'f18' | 'f28' | 'f35';
type LightGear = 'window' | 'single' | 'dual';
type RoomSize = 'small' | 'medium' | 'large';
type FpsOption = 24 | 30 | 60;
type DragTarget = 'creator' | 'camera' | 'keyLight' | 'accentLight';

interface Point {
  x: number; // normalized 0..1 inside room
  y: number; // normalized 0..1 inside room
}

const ROOM_DIMS: Record<RoomSize, { label: string; w: number; h: number }> = {
  small: { label: 'Sempit (2.2m × 2.5m)', w: 2.2, h: 2.5 },
  medium: { label: 'Standar (3.0m × 3.5m)', w: 3.0, h: 3.5 },
  large: { label: 'Lega (4.0m × 4.5m)', w: 4.0, h: 4.5 },
};

const LENS_INFO: Record<LensType, { label: string; minDist: number; maxDist: number; fovDeg: number }> = {
  wide: { label: 'Wide (HP 1x / 16–24mm)', minDist: 0.7, maxDist: 1.3, fovDeg: 68 },
  normal: { label: 'Normal (35mm)', minDist: 0.9, maxDist: 1.6, fovDeg: 48 },
  portrait: { label: 'Portrait (50mm / HP 2x)', minDist: 1.2, maxDist: 2.2, fovDeg: 34 },
};

const SVG_W = 460;
const SVG_H = 420;
const PAD = 34;
const INNER_W = SVG_W - PAD * 2;
const INNER_H = SVG_H - PAD * 2;

const clamp01 = (v: number) => Math.max(0.08, Math.min(0.92, v));

export function StudioLayoutModal({ open, format, onClose }: StudioLayoutModalProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<DragTarget | null>(null);

  // Gear & room settings
  const [cameraType, setCameraType] = useState<CameraType>('phone');
  const [lensType, setLensType] = useState<LensType>('wide');
  const [aperture, setAperture] = useState<ApertureType>('f35');
  const [lightGear, setLightGear] = useState<LightGear>('dual');
  const [roomSize, setRoomSize] = useState<RoomSize>('medium');
  const [fps, setFps] = useState<FpsOption>(30);

  // Draggable normalized positions (0..1)
  const [creator, setCreator] = useState<Point>({ x: 0.52, y: 0.45 });
  const [camera, setCamera] = useState<Point>({ x: 0.52, y: 0.78 });
  const [keyLight, setKeyLight] = useState<Point>({ x: 0.24, y: 0.68 });
  const [accentLight, setAccentLight] = useState<Point>({ x: 0.82, y: 0.16 });

  const room = ROOM_DIMS[roomSize];
  const lens = LENS_INFO[lensType];

  const toPx = (p: Point) => ({
    x: PAD + p.x * INNER_W,
    y: PAD + p.y * INNER_H,
  });

  // Real-time geometry calculations (in meters & degrees)
  const metrics = useMemo(() => {
    const dxCam = (camera.x - creator.x) * room.w;
    const dyCam = (camera.y - creator.y) * room.h;
    const camDist = Math.hypot(dxCam, dyCam);

    const dxKey = (keyLight.x - creator.x) * room.w;
    const dyKey = (keyLight.y - creator.y) * room.h;
    const keyDist = Math.hypot(dxKey, dyKey);

    // Angle between (Creator -> Camera) and (Creator -> KeyLight)
    const camAngle = Math.atan2(dyCam, dxCam);
    const keyAngle = Math.atan2(dyKey, dxKey);
    let diffRad = keyAngle - camAngle;
    while (diffRad > Math.PI) diffRad -= Math.PI * 2;
    while (diffRad < -Math.PI) diffRad += Math.PI * 2;
    const keyAngleDeg = Math.round(Math.abs((diffRad * 180) / Math.PI));
    const keySide: 'kiri' | 'kanan' = diffRad >= 0 ? 'kiri' : 'kanan';

    // Background depth: distance behind creator along the Camera -> Creator ray until hitting a wall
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

    // Scoring & feedback
    let score = 100;
    const tips: { ok: boolean; text: string }[] = [];

    // 1. Key Light Angle (ideal 30°–55°)
    if (keyAngleDeg >= 30 && keyAngleDeg <= 58) {
      tips.push({
        ok: true,
        text: `Sudut Key Light ${keyAngleDeg}° (${keySide}) — Pencahayaan Rembrandt/45° sangat bagus & berdimensi!`,
      });
    } else if (keyAngleDeg < 30) {
      score -= 15;
      tips.push({
        ok: false,
        text: `Sudut Key Light ${keyAngleDeg}° terlalu lurus dari depan (wajah terlihat datar/flat). Geser lampu ke samping 35°–50°.`,
      });
    } else if (keyAngleDeg <= 95) {
      score -= 12;
      tips.push({
        ok: false,
        text: `Sudut Key Light ${keyAngleDeg}° agak terlalu menyamping (bayangan separuh wajah cukup keras). Geser sedikit ke arah kamera.`,
      });
    } else {
      score -= 35;
      tips.push({
        ok: false,
        text: `Sudut Key Light ${keyAngleDeg}° berada di belakang subjek (Backlight)! Wajah akan gelap — pindahkan lampu ke depan-samping 45°.`,
      });
    }

    // 2. Camera Distance vs Lens
    const cropFactor = cameraType === 'apsc' ? 1.25 : 1.0;
    const idealMin = Number((lens.minDist * cropFactor).toFixed(2));
    const idealMax = Number((lens.maxDist * cropFactor).toFixed(2));

    if (camDist >= idealMin && camDist <= idealMax) {
      tips.push({
        ok: true,
        text: `Jarak kamera ${camDist.toFixed(2)} m sangat ideal untuk ${lens.label}.`,
      });
    } else if (camDist < idealMin) {
      score -= 20;
      tips.push({
        ok: false,
        text: `Kamera terlalu dekat (${camDist.toFixed(2)} m). Untuk ${lens.label}, mundurkan ke minimal ${idealMin} m agar proporsi wajah natural.`,
      });
    } else {
      score -= 10;
      tips.push({
        ok: false,
        text: `Kamera agak jauh (${camDist.toFixed(2)} m). Dekatkan ke ${idealMin}–${idealMax} m agar subjek lebih dominan di frame.`,
      });
    }

    // 3. Background Depth (ideal >= 1.3m)
    if (bgDepth >= 1.4) {
      tips.push({
        ok: true,
        text: `Jarak latar belakang ${bgDepth.toFixed(2)} m — Ruang terasa dalam & latar mudah blur!`,
      });
    } else if (bgDepth >= 0.9) {
      score -= 8;
      tips.push({
        ok: false,
        text: `Jarak latar ${bgDepth.toFixed(2)} m cukup dekat. Geser kreator sedikit maju atau arahkan kamera diagonal ke sudut ruangan.`,
      });
    } else {
      score -= 22;
      tips.push({
        ok: false,
        text: `Terlalu mepet dinding belakang (${bgDepth.toFixed(2)} m)! Bayangan akan jatuh ke tembok. Coba tombol "Posisi Terbaik Otomatis".`,
      });
    }

    // 4. Accent light tip
    if (lightGear === 'dual') {
      tips.push({
        ok: true,
        text: 'Warm Accent Light aktif di latar belakang — memberi pemisahan warna hangat vs wajah.',
      });
    } else if (lightGear === 'window') {
      tips.push({
        ok: true,
        text: 'Mode Jendela Alami: pastikan tirai tipis (sheer) dipakai agar cahaya matahari lembut seperti softbox.',
      });
    }

    score = Math.max(15, Math.min(100, score));

    return {
      camDist,
      keyDist,
      bgDepth,
      keyAngleDeg,
      diffRad,
      camAngle,
      score,
      tips,
    };
  }, [creator, camera, keyLight, room, lens, cameraType, lightGear]);

  const handleAutoOptimize = () => {
    if (roomSize === 'small') {
      // Diagonal corner setup maximizes background depth in tight rooms!
      setCreator({ x: 0.56, y: 0.56 });
      setCamera({ x: 0.82, y: 0.84 });
      setKeyLight({ x: 0.34, y: 0.84 });
      setAccentLight({ x: 0.18, y: 0.18 });
    } else {
      setCreator({ x: 0.52, y: 0.48 });
      setCamera({ x: 0.52, y: 0.82 });
      setKeyLight({ x: 0.24, y: 0.72 });
      setAccentLight({ x: 0.82, y: 0.16 });
    }
  };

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
    if (dragging === 'accentLight') setAccentLight({ x: nx, y: ny });
  };

  if (!open) return null;

  const cPx = toPx(creator);
  const camPx = toPx(camera);
  const keyPx = toPx(keyLight);
  const accPx = toPx(accentLight);

  // Camera FOV triangle points (aimed at creator)
  const fovHalfRad = ((lens.fovDeg / 2) * Math.PI) / 180;
  const camToCreatorAngle = Math.atan2(cPx.y - camPx.y, cPx.x - camPx.x);
  const fovLen = 110;
  const fovLeft = {
    x: camPx.x + Math.cos(camToCreatorAngle - fovHalfRad) * fovLen,
    y: camPx.y + Math.sin(camToCreatorAngle - fovHalfRad) * fovLen,
  };
  const fovRight = {
    x: camPx.x + Math.cos(camToCreatorAngle + fovHalfRad) * fovLen,
    y: camPx.y + Math.sin(camToCreatorAngle + fovHalfRad) * fovLen,
  };

  // Key Light beam triangle aimed at creator
  const keyToCreatorAngle = Math.atan2(cPx.y - keyPx.y, cPx.x - keyPx.x);
  const beamSpread = 0.34;
  const beamLen = Math.max(90, Math.hypot(cPx.x - keyPx.x, cPx.y - keyPx.y) + 25);
  const beamL = {
    x: keyPx.x + Math.cos(keyToCreatorAngle - beamSpread) * beamLen,
    y: keyPx.y + Math.sin(keyToCreatorAngle - beamSpread) * beamLen,
  };
  const beamR = {
    x: keyPx.x + Math.cos(keyToCreatorAngle + beamSpread) * beamLen,
    y: keyPx.y + Math.sin(keyToCreatorAngle + beamSpread) * beamLen,
  };

  // Recommended camera settings
  const shutter = fps === 24 ? '1/50s' : fps === 30 ? '1/60s' : '1/120s';
  const recAperture =
    cameraType === 'phone' || cameraType === 'webcam'
      ? 'Otomatis (kunci AE/AF di wajah)'
      : aperture === 'f18'
        ? 'f/2.0 – f/2.8 (wajah tajam, latar bokeh halus)'
        : aperture === 'f28'
          ? 'f/2.8 (buka maksimal agar terang)'
          : 'f/3.5 – f/4.0 + jauhkan latar ≥ 1.5 m';
  const recWb =
    lightGear === 'window'
      ? '5500K – 5600K (Daylight / Jendela)'
      : lightGear === 'dual'
        ? '5200K (Key Light) + 3200K (Warm Accent)'
        : '4500K – 5200K (Kunci manual, hindari Auto WB)';

  // Face lighting preview gradient offset based on key light angle
  const faceLightX = 50 - Math.sin(metrics.diffRad) * 38;
  const faceLightY = 50 - Math.cos(metrics.diffRad) * 28;
  const isBacklit = metrics.keyAngleDeg > 105;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="themed-card flex max-h-[92vh] w-full max-w-[1160px] flex-col overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-col)' }}
        >
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold" style={{ color: 'var(--accent)' }}>
              <Camera className="h-5 w-5" />
              Simulator Tata Letak Kamera &amp; Pencahayaan (Interaktif)
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Geser <b>Kreator</b>, <b>Kamera</b>, atau <b>Lampu</b> di denah untuk menemukan posisi cahaya terbaik sesuai ruangan &amp; alat Anda ({format === 'short_9_16' ? 'Short 9:16' : 'YouTube 16:9'}).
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

        {/* Body: 2 Columns */}
        <div className="grid grid-cols-1 gap-4 overflow-y-auto p-4 sm:p-5 lg:grid-cols-12">
          {/* LEFT: Interactive Drag-and-Drop Room Diagram */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span
                  className="rounded-full px-3 py-1"
                  style={{
                    background: metrics.score >= 80 ? 'var(--accent-soft)' : 'var(--gold-soft)',
                    color: metrics.score >= 80 ? 'var(--accent)' : 'var(--gold)',
                  }}
                >
                  Skor Setup: {metrics.score}/100
                </span>
                <span className="themed-sub rounded-full px-2.5 py-1">
                  Kamera: {metrics.camDist.toFixed(2)}m
                </span>
                <span className="themed-sub rounded-full px-2.5 py-1">
                  Latar: {metrics.bgDepth.toFixed(2)}m
                </span>
                <span className="themed-sub rounded-full px-2.5 py-1">
                  Sudut Cahaya: {metrics.keyAngleDeg}°
                </span>
              </div>

              <button
                type="button"
                onClick={handleAutoOptimize}
                className="themed-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Posisi Terbaik Otomatis
              </button>
            </div>

            {/* Interactive SVG Room */}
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
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0.03" />
                  </radialGradient>
                  <radialGradient id="accentGlowGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="facePreviewGrad" cx={`${faceLightX}%`} cy={`${faceLightY}%`} r="65%">
                    <stop offset="0%" stopColor={isBacklit ? '#64748b' : '#fef3c7'} />
                    <stop offset="65%" stopColor={isBacklit ? '#334155' : '#d6a47c'} />
                    <stop offset="100%" stopColor="#1e293b" />
                  </radialGradient>
                </defs>

                {/* Room Floor */}
                <rect
                  x={PAD}
                  y={PAD}
                  width={INNER_W}
                  height={INNER_H}
                  rx={12}
                  fill="rgba(148,163,184,0.10)"
                  stroke="var(--border-col)"
                  strokeWidth={3}
                />

                {/* Grid Lines */}
                {[0.25, 0.5, 0.75].map((f) => (
                  <g key={f} opacity={0.25}>
                    <line
                      x1={PAD + f * INNER_W}
                      y1={PAD}
                      x2={PAD + f * INNER_W}
                      y2={PAD + INNER_H}
                      stroke="var(--text-muted)"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1={PAD}
                      y1={PAD + f * INNER_H}
                      x2={PAD + INNER_W}
                      y2={PAD + f * INNER_H}
                      stroke="var(--text-muted)"
                      strokeDasharray="4 4"
                    />
                  </g>
                ))}

                {/* Room Dimension Labels */}
                <text x={SVG_W / 2} y={20} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-muted)">
                  Dinding Latar Belakang ({room.w.toFixed(1)} m)
                </text>
                <text x={SVG_W / 2} y={SVG_H - 10} textAnchor="middle" fontSize="10.5" fill="var(--text-muted)">
                  Tarik ikon Kreator / Kamera / Lampu untuk menggeser posisi
                </text>

                {/* Warm Accent Glow */}
                {lightGear === 'dual' && (
                  <circle cx={accPx.x} cy={accPx.y} r={58} fill="url(#accentGlowGrad)" pointerEvents="none" />
                )}

                {/* Key Light Beam */}
                <polygon
                  points={`${keyPx.x},${keyPx.y} ${beamL.x},${beamL.y} ${beamR.x},${beamR.y}`}
                  fill="url(#keyBeamGrad)"
                  pointerEvents="none"
                />

                {/* Camera FOV Cone */}
                <polygon
                  points={`${camPx.x},${camPx.y} ${fovLeft.x},${fovLeft.y} ${fovRight.x},${fovRight.y}`}
                  fill="rgba(13, 148, 136, 0.14)"
                  stroke="var(--accent)"
                  strokeOpacity={0.35}
                  strokeDasharray="3 3"
                  pointerEvents="none"
                />

                {/* Line: Camera <-> Creator */}
                <line
                  x1={camPx.x}
                  y1={camPx.y}
                  x2={cPx.x}
                  y2={cPx.y}
                  stroke="var(--accent)"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                  pointerEvents="none"
                />
                <text
                  x={(camPx.x + cPx.x) / 2 + 8}
                  y={(camPx.y + cPx.y) / 2}
                  fontSize="11"
                  fontWeight="800"
                  fill="var(--accent)"
                >
                  {metrics.camDist.toFixed(2)}m
                </text>

                {/* Line: Key Light -> Creator */}
                <line
                  x1={keyPx.x}
                  y1={keyPx.y}
                  x2={cPx.x}
                  y2={cPx.y}
                  stroke="#d97706"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  pointerEvents="none"
                />

                {/* DRAGGABLE: Warm Accent Light */}
                {lightGear === 'dual' && (
                  <g
                    transform={`translate(${accPx.x}, ${accPx.y})`}
                    style={{ cursor: 'grab' }}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging('accentLight');
                    }}
                  >
                    <circle r={17} fill="#fef3c7" stroke="#d97706" strokeWidth={2.5} />
                    <text y={4} textAnchor="middle" fontSize="13">💡</text>
                    <text y={30} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-main)">
                      Warm Accent
                    </text>
                  </g>
                )}

                {/* DRAGGABLE: Key Light / Window */}
                <g
                  transform={`translate(${keyPx.x}, ${keyPx.y})`}
                  style={{ cursor: 'grab' }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging('keyLight');
                  }}
                >
                  <circle r={20} fill="#fef08a" stroke="#ca8a04" strokeWidth={2.5} />
                  <text y={5} textAnchor="middle" fontSize="15">
                    {lightGear === 'window' ? '🪟' : '☀️'}
                  </text>
                  <text y={33} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--text-main)">
                    {lightGear === 'window' ? 'Jendela' : 'Key Light'} ({metrics.keyAngleDeg}°)
                  </text>
                </g>

                {/* DRAGGABLE: Creator */}
                <g
                  transform={`translate(${cPx.x}, ${cPx.y})`}
                  style={{ cursor: 'grab' }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging('creator');
                  }}
                >
                  <circle r={22} fill="var(--accent)" stroke="#ffffff" strokeWidth={3} />
                  <text y={5} textAnchor="middle" fontSize="16">🧑</text>
                  <text y={36} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-main)">
                    Kreator (Geser)
                  </text>
                </g>

                {/* DRAGGABLE: Camera */}
                <g
                  transform={`translate(${camPx.x}, ${camPx.y})`}
                  style={{ cursor: 'grab' }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging('camera');
                  }}
                >
                  <circle r={19} fill="#0f172a" stroke="var(--accent)" strokeWidth={2.5} />
                  <text y={5} textAnchor="middle" fontSize="14">🎥</text>
                  <text y={32} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--text-main)">
                    Kamera
                  </text>
                </g>

                {/* Mini Face Lighting Preview (Top-Left Corner) */}
                <g transform="translate(46, 46)">
                  <rect x={-4} y={-4} width={66} height={74} rx={10} fill="var(--surface)" stroke="var(--border-col)" />
                  <circle cx={29} cy={26} r={19} fill="url(#facePreviewGrad)" stroke="var(--border-col)" />
                  <text x={29} y={59} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-muted)">
                    Efek Wajah
                  </text>
                </g>
              </svg>
            </div>

            {/* Live Feedback List */}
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

          {/* RIGHT: Gear Inputs & Camera Setting Recommendations */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="themed-sub space-y-2.5 rounded-2xl p-3.5">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase" style={{ color: 'var(--accent)' }}>
                <User className="h-3.5 w-3.5" />
                Spesifikasi Alat &amp; Ruangan Anda
              </h3>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Kamera yang Dipakai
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
                    Pencahayaan yang Dimiliki
                  </label>
                  <select
                    value={lightGear}
                    onChange={(e) => setLightGear(e.target.value as LightGear)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="window">Hanya Jendela Alami (Gratis)</option>
                    <option value="single">1 Lampu (Ring Light / LED)</option>
                    <option value="dual">Key Light + Warm Accent Light</option>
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

                <div>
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
                    <option value={60}>60 fps (Sangat Halus)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Recommended Camera Settings Card */}
            <div className="themed-sub space-y-2 rounded-2xl p-3.5 text-xs">
              <h3 className="flex items-center gap-1.5 font-extrabold uppercase" style={{ color: 'var(--gold)' }}>
                <Lightbulb className="h-3.5 w-3.5" />
                Setting Kamera &amp; Lensa Disarankan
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
                  <strong>100 – 800 (serendah mungkin)</strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>White Balance</span>
                  <strong className="text-right">{recWb}</strong>
                </div>
              </div>
            </div>

            {/* 10-Second Pre-Record Checklist */}
            <div className="themed-sub rounded-2xl p-3.5 text-xs">
              <h3 className="mb-1.5 font-extrabold uppercase" style={{ color: 'var(--accent)' }}>
                Checklist 10 Detik Sebelum Rekam
              </h3>
              <ul className="space-y-1 pl-4 text-[11.5px] leading-relaxed" style={{ listStyleType: 'disc' }}>
                <li>Tinggi lensa <b>sejajar mata</b> (jangan terlalu mendongak/menunduk).</li>
                <li>Tinggi Key Light sedikit di atas mata (miring ke bawah ±30°) agar mata berkilau (*catchlight*).</li>
                <li>Sisakan ruang kepala (*headroom*) tipis, mata berada di garis 1/3 atas layar.</li>
                <li>Kunci fokus &amp; eksposur (*AE/AF Lock* di HP) agar warna tidak naik-turun.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
