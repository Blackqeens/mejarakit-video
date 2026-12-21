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

type ScenarioType =
  | 'talking_head'
  | 'podcast_2'
  | 'live_commerce'
  | 'standing_full'
  | 'product_review'
  | 'food_beverage'
  | 'broll_low_angle'
  | 'screen_tutorial'
  | 'work_with_me'
  | 'daily_vlog';

type CameraType = 'phone' | 'webcam' | 'apsc' | 'fullframe';
type LensType = 'wide' | 'normal' | 'portrait';
type ApertureType = 'f18' | 'f28' | 'f35';
type LightGear = 'window' | 'single' | 'dual' | 'three' | 'four';
type PodcastLightMode = 'both_even' | 'two_keys';
type AudioSetup = 'lav_cable' | 'shotgun_cam' | 'usb_desk' | 'wireless';
type RoomSize = 'small' | 'medium' | 'large';
type FpsOption = 24 | 30 | 60;
type DragTarget =
  | 'creator'
  | 'guest'
  | 'camera'
  | 'camera2'
  | 'camera3'
  | 'keyLight'
  | 'fillLight'
  | 'rimLight'
  | 'accentLight'
  | 'reflector';

interface Point {
  x: number;
  y: number;
}

interface ScenarioConfig {
  label: string;
  category: 'subject' | 'tabletop' | 'environment';
  idealCamMin: number;
  idealCamMax: number;
  idealLightDist: string;
  idealLightHeight: string;
  idealAngleMin: number;
  idealAngleMax: number;
  cameraHeight: string;
  shortTip: string;
  recommendedLens: LensType;
  recommendedAudio: AudioSetup;
  recommendedLight: LightGear;
}

const SCENARIO_INFO: Record<ScenarioType, ScenarioConfig> = {
  talking_head: {
    label: 'Talking Head Klasik',
    category: 'subject',
    idealCamMin: 0.8,
    idealCamMax: 1.25,
    idealLightDist: '1.0 – 1.5 m',
    idealLightHeight: '1.5 – 1.7 m (di atas mata, miring 30°)',
    idealAngleMin: 30,
    idealAngleMax: 58,
    cameraHeight: 'Sejajar mata (Eye-Level)',
    shortTip: 'Kamera sejajar mata (0,8–1,2 m), Key Light serong 45°, jarak latar ≥ 1,4 m.',
    recommendedLens: 'wide',
    recommendedAudio: 'lav_cable',
    recommendedLight: 'three',
  },
  podcast_2: {
    label: 'Podcast / Wawancara 2 Orang',
    category: 'subject',
    idealCamMin: 1.1,
    idealCamMax: 1.8,
    idealLightDist: '1.2 – 1.8 m',
    idealLightHeight: '1.7 – 2.0 m (tengah atas agar merata)',
    idealAngleMin: 15,
    idealAngleMax: 55,
    cameraHeight: 'Sejajar mata, Wide di tengah',
    shortTip: 'Dua subjek berhadapan / sudut L di meja; lampu di tengah atas agar wajah keduanya terang merata.',
    recommendedLens: 'wide',
    recommendedAudio: 'usb_desk',
    recommendedLight: 'dual',
  },
  live_commerce: {
    label: 'Live Streaming / Live Commerce (9:16)',
    category: 'subject',
    idealCamMin: 0.7,
    idealCamMax: 1.15,
    idealLightDist: '0.8 – 1.3 m',
    idealLightHeight: '1.4 – 1.6 m (sejajar/sedikit di atas lensa)',
    idealAngleMin: 0,
    idealAngleMax: 40,
    cameraHeight: 'Vertikal 9:16 sejajar mata',
    shortTip: 'Sisakan area aman (Safe Zone) di bawah untuk kolom komentar & keranjang; pakai lampu depan merata agar fokus produk cepat.',
    recommendedLens: 'wide',
    recommendedAudio: 'wireless',
    recommendedLight: 'single',
  },
  standing_full: {
    label: 'Standing / Full-Body (Outfit & Presentasi)',
    category: 'subject',
    idealCamMin: 1.8,
    idealCamMax: 2.6,
    idealLightDist: '1.5 – 2.2 m',
    idealLightHeight: '2.0 – 2.2 m (tinggi, mengarah melebar)',
    idealAngleMin: 25,
    idealAngleMax: 55,
    cameraHeight: 'Setinggi dada (Chest-Level)',
    shortTip: 'Subjek berdiri penuh, jarak kamera 2,0–2,5 m setinggi dada, lampu tinggi ±2 m mengarah melebar ke seluruh tubuh.',
    recommendedLens: 'wide',
    recommendedAudio: 'wireless',
    recommendedLight: 'three',
  },
  product_review: {
    label: 'Unboxing & Demo Produk (45° / Overhead 90°)',
    category: 'tabletop',
    idealCamMin: 0.6,
    idealCamMax: 1.15,
    idealLightDist: '0.7 – 1.2 m',
    idealLightHeight: '45 – 70 cm di atas permukaan meja (45°)',
    idealAngleMin: 95,
    idealAngleMax: 145,
    cameraHeight: 'Miring 45° atau Overhead 90° di atas meja',
    shortTip: 'Softbox dari samping-belakang 45° untuk menghindari silau kemasan + Reflektor Putih di sisi berlawanan.',
    recommendedLens: 'normal',
    recommendedAudio: 'shotgun_cam',
    recommendedLight: 'dual',
  },
  food_beverage: {
    label: 'Kuliner / Makanan & Minuman (F&B)',
    category: 'tabletop',
    idealCamMin: 0.55,
    idealCamMax: 1.1,
    idealLightDist: '0.6 – 1.1 m',
    idealLightHeight: '40 – 65 cm di atas meja (Back-Side)',
    idealAngleMin: 100,
    idealAngleMax: 155,
    cameraHeight: 'Sejajar meja 0°–15° atau Flat-Lay 90°',
    shortTip: 'Lampu wajib dari belakang-samping (Back-Side Light) untuk memunculkan kilau tekstur makanan & uap panas + Reflektor Putih.',
    recommendedLens: 'normal',
    recommendedAudio: 'shotgun_cam',
    recommendedLight: 'dual',
  },
  broll_low_angle: {
    label: 'B-Roll Produk Sinematik (Low-Angle)',
    category: 'tabletop',
    idealCamMin: 0.45,
    idealCamMax: 0.95,
    idealLightDist: '0.6 – 1.0 m',
    idealLightHeight: '25 – 45 cm (sejajar produk, Side 90°)',
    idealAngleMin: 75,
    idealAngleMax: 110,
    cameraHeight: 'Menempel permukaan meja, mendongak tipis',
    shortTip: 'Kamera menempel meja mendongak ke produk; lampu tunggal dari samping 90° (Side Light) dengan latar gelap untuk siluet.',
    recommendedLens: 'portrait',
    recommendedAudio: 'shotgun_cam',
    recommendedLight: 'single',
  },
  screen_tutorial: {
    label: 'Tutorial Layar / Screen Recording + Facecam',
    category: 'environment',
    idealCamMin: 0.55,
    idealCamMax: 1.0,
    idealLightDist: '0.8 – 1.3 m',
    idealLightHeight: '1.3 – 1.5 m (di samping monitor)',
    idealAngleMin: 30,
    idealAngleMax: 60,
    cameraHeight: 'Di sudut monitor (serong 30° dari wajah)',
    shortTip: 'Kamera HP/webcam di sudut monitor serong 30° agar tetap alami saat menatap layar; Key Light di samping agar layar tidak silau.',
    recommendedLens: 'wide',
    recommendedAudio: 'usb_desk',
    recommendedLight: 'dual',
  },
  work_with_me: {
    label: 'Work With Me / BTS (Over-the-Shoulder)',
    category: 'environment',
    idealCamMin: 0.9,
    idealCamMax: 1.8,
    idealLightDist: '1.2 – 2.0 m',
    idealLightHeight: '1.5 – 1.8 m (cahaya jendela / lampu meja)',
    idealAngleMin: 35,
    idealAngleMax: 120,
    cameraHeight: 'Di belakang bahu / sudut ruangan (Wide)',
    shortTip: 'Kamera di belakang bahu kreator merekam aktivitas kerja natural tanpa menatap lensa; pakai cahaya jendela samping / lampu hangat.',
    recommendedLens: 'wide',
    recommendedAudio: 'usb_desk',
    recommendedLight: 'window',
  },
  daily_vlog: {
    label: 'Vlog / Aktivitas Harian (Dynamic / Moving)',
    category: 'environment',
    idealCamMin: 0.5,
    idealCamMax: 0.85,
    idealLightDist: '1.0 – 3.0 m (cahaya alami)',
    idealLightHeight: 'Sejajar wajah / cahaya matahari 45°',
    idealAngleMin: 15,
    idealAngleMax: 55,
    cameraHeight: 'Jarak lengan / Gimbal (50–70 cm)',
    shortTip: 'Tanpa tripod statis; hadapkan wajah ke cahaya alami (jendela/matahari 45°), pakai lensa Wide (1x) + Mic Wireless.',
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

const LENS_INFO: Record<LensType, { label: string; fovDeg: number }> = {
  wide: { label: 'Wide (HP 1x / 16–24mm)', fovDeg: 68 },
  normal: { label: 'Normal (35mm)', fovDeg: 48 },
  portrait: { label: 'Portrait (50mm / HP 2x)', fovDeg: 34 },
};

const AUDIO_INFO: Record<AudioSetup, { label: string; cableTip: string; distance: string }> = {
  lav_cable: {
    label: 'Mic Kabel Clip-On (3.5mm / Type-C)',
    cableTip:
      'Jalur kabel 1.5–2m lewat bawah baju & lantai ke kamera/HP. Sisakan lengkungan agar tidak ketarik & jauhkan dari kabel listrik AC.',
    distance: '15 cm di dada',
  },
  shotgun_cam: {
    label: 'Shotgun Mic di Kamera (Kabel TRS)',
    cableTip:
      'Kabel TRS pendek ke port mic kamera/HP. Jaga jarak kamera ≤ 1.2m agar suara tetap padat tanpa gema.',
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
      'Receiver menempel di kamera lewat kabel TRS pendek; transmitter di kerah. Bebas bergerak tanpa risiko kabel tersangkut.',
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
  const [cameraCount, setCameraCount] = useState<1 | 2 | 3>(1);
  const [cameraType, setCameraType] = useState<CameraType>('phone');
  const [lensType, setLensType] = useState<LensType>('wide');
  const [aperture, setAperture] = useState<ApertureType>('f35');
  const [lightGear, setLightGear] = useState<LightGear>('three');
  const [podcastLightMode, setPodcastLightMode] = useState<PodcastLightMode>('two_keys');
  const [audioSetup, setAudioSetup] = useState<AudioSetup>('lav_cable');
  const [roomSize, setRoomSize] = useState<RoomSize>('medium');
  const [fps, setFps] = useState<FpsOption>(30);

  const [creator, setCreator] = useState<Point>({ x: 0.52, y: 0.48 });
  const [guest, setGuest] = useState<Point>({ x: 0.68, y: 0.46 });
  const [camera, setCamera] = useState<Point>({ x: 0.52, y: 0.80 });
  const [camera2, setCamera2] = useState<Point>({ x: 0.78, y: 0.72 });
  const [camera3, setCamera3] = useState<Point>({ x: 0.24, y: 0.74 });
  const [keyLight, setKeyLight] = useState<Point>({ x: 0.22, y: 0.70 });
  const [fillLight, setFillLight] = useState<Point>({ x: 0.82, y: 0.68 });
  const [rimLight, setRimLight] = useState<Point>({ x: 0.22, y: 0.22 });
  const [accentLight, setAccentLight] = useState<Point>({ x: 0.82, y: 0.18 });
  const [reflector, setReflector] = useState<Point>({ x: 0.76, y: 0.44 });

  const room = ROOM_DIMS[roomSize];
  const lens = LENS_INFO[lensType];
  const audioInfo = AUDIO_INFO[audioSetup];
  const scenarioInfo = SCENARIO_INFO[scenario];

  const hasFill = lightGear === 'three' || lightGear === 'four' || (scenario === 'podcast_2' && podcastLightMode === 'two_keys');
  const hasRim = lightGear === 'three' || lightGear === 'four';
  const hasAccent = lightGear === 'dual' || lightGear === 'four';

  const applyPresetPositions = (targetScenario: ScenarioType, targetRoom: RoomSize) => {
    switch (targetScenario) {
      case 'podcast_2':
        setCreator({ x: 0.34, y: 0.44 });
        setGuest({ x: 0.66, y: 0.44 });
        setCamera({ x: 0.50, y: 0.82 });
        setCamera2({ x: 0.24, y: 0.78 });
        setCamera3({ x: 0.76, y: 0.78 });
        setKeyLight({ x: 0.24, y: 0.70 });
        setFillLight({ x: 0.76, y: 0.70 });
        setRimLight({ x: 0.80, y: 0.22 });
        setAccentLight({ x: 0.50, y: 0.16 });
        break;
      case 'live_commerce':
        setCreator({ x: 0.50, y: 0.48 });
        setCamera({ x: 0.50, y: 0.76 });
        setKeyLight({ x: 0.42, y: 0.72 });
        setFillLight({ x: 0.78, y: 0.68 });
        setRimLight({ x: 0.24, y: 0.22 });
        setAccentLight({ x: 0.80, y: 0.18 });
        break;
      case 'standing_full':
        setCreator({ x: 0.50, y: 0.24 });
        setCamera({ x: 0.50, y: 0.86 });
        setKeyLight({ x: 0.22, y: 0.58 });
        setFillLight({ x: 0.78, y: 0.58 });
        setRimLight({ x: 0.22, y: 0.14 });
        setAccentLight({ x: 0.82, y: 0.14 });
        break;
      case 'product_review':
      case 'food_beverage':
        setCreator({ x: 0.50, y: 0.38 });
        setCamera({ x: 0.50, y: 0.70 });
        setKeyLight({ x: 0.22, y: 0.24 }); // Back-side 45°
        setFillLight({ x: 0.80, y: 0.54 });
        setRimLight({ x: 0.22, y: 0.56 });
        setAccentLight({ x: 0.80, y: 0.18 });
        setReflector({ x: 0.76, y: 0.44 });
        break;
      case 'broll_low_angle':
        setCreator({ x: 0.50, y: 0.44 });
        setCamera({ x: 0.50, y: 0.72 });
        setKeyLight({ x: 0.18, y: 0.44 }); // 90° Side Light
        setFillLight({ x: 0.82, y: 0.54 });
        setRimLight({ x: 0.22, y: 0.20 });
        setAccentLight({ x: 0.82, y: 0.18 });
        break;
      case 'screen_tutorial':
        setCreator({ x: 0.50, y: 0.36 });
        setCamera({ x: 0.66, y: 0.64 }); // 30° monitor corner
        setKeyLight({ x: 0.18, y: 0.58 });
        setFillLight({ x: 0.82, y: 0.58 });
        setRimLight({ x: 0.22, y: 0.16 });
        setAccentLight({ x: 0.82, y: 0.16 });
        break;
      case 'work_with_me':
        setCreator({ x: 0.50, y: 0.52 });
        setCamera({ x: 0.24, y: 0.78 }); // Over-the-shoulder / corner
        setKeyLight({ x: 0.82, y: 0.42 }); // Side window / warm lamp
        setFillLight({ x: 0.20, y: 0.50 });
        setRimLight({ x: 0.76, y: 0.20 });
        setAccentLight({ x: 0.82, y: 0.16 });
        break;
      case 'daily_vlog':
        setCreator({ x: 0.52, y: 0.50 });
        setCamera({ x: 0.52, y: 0.70 }); // Arm's length 50-70cm
        setKeyLight({ x: 0.28, y: 0.72 });
        setFillLight({ x: 0.82, y: 0.70 });
        setRimLight({ x: 0.24, y: 0.24 });
        setAccentLight({ x: 0.80, y: 0.20 });
        break;
      default:
        setCamera2({ x: 0.78, y: 0.72 });
        setCamera3({ x: 0.24, y: 0.74 });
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
    const keyDist = Math.hypot(dxKey, dyKey);

    const fillDist = Math.hypot((fillLight.x - creator.x) * room.w, (fillLight.y - creator.y) * room.h);
    const rimDist = Math.hypot((rimLight.x - creator.x) * room.w, (rimLight.y - creator.y) * room.h);
    const accDist = Math.hypot((accentLight.x - creator.x) * room.w, (accentLight.y - creator.y) * room.h);
    const reflectorDist = Math.hypot((reflector.x - creator.x) * room.w, (reflector.y - creator.y) * room.h);

    // Estimated Lux received on subject surface from a typical 2000-lumen softbox key light
    const keyLumens = lightGear === 'window' ? 3200 : 2000;
    const estLux = Math.round(keyLumens / Math.max(0.45, keyDist * keyDist * 1.5));

    const camAngle = Math.atan2(dyCam, dxCam);
    const keyAngle = Math.atan2(dyKey, dxKey);
    let diffRad = keyAngle - camAngle;
    while (diffRad > Math.PI) diffRad -= Math.PI * 2;
    while (diffRad < -Math.PI) diffRad += Math.PI * 2;
    const keyAngleDeg = Math.round(Math.abs((diffRad * 180) / Math.PI));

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

    // 1. Key Light evaluation tailored to scenario
    if (keyAngleDeg >= scenarioInfo.idealAngleMin && keyAngleDeg <= scenarioInfo.idealAngleMax) {
      tips.push({
        ok: true,
        text: `Sudut cahaya ${keyAngleDeg}° sangat sesuai untuk ${scenarioInfo.label}!`,
      });
    } else {
      score -= 18;
      tips.push({
        ok: false,
        text: `Sudut cahaya ${keyAngleDeg}° belum ideal untuk skenario ini (target: ${scenarioInfo.idealAngleMin}°–${scenarioInfo.idealAngleMax}°). Geser lampu atau klik "Posisi Terbaik Otomatis".`,
      });
    }

    // 2. Camera Distance evaluation tailored to scenario
    if (camDist >= scenarioInfo.idealCamMin && camDist <= scenarioInfo.idealCamMax) {
      tips.push({
        ok: true,
        text: `Jarak kamera ${camDist.toFixed(2)} m ideal (${scenarioInfo.cameraHeight}).`,
      });
    } else if (camDist < scenarioInfo.idealCamMin) {
      score -= 16;
      tips.push({
        ok: false,
        text: `Kamera terlalu dekat (${camDist.toFixed(2)} m). Target skenario ini: ${scenarioInfo.idealCamMin}–${scenarioInfo.idealCamMax} m.`,
      });
    } else {
      score -= 12;
      tips.push({
        ok: false,
        text: `Kamera agak jauh (${camDist.toFixed(2)} m). Target skenario ini: ${scenarioInfo.idealCamMin}–${scenarioInfo.idealCamMax} m.`,
      });
    }

    // 3. Scenario key tip & audio
    tips.push({ ok: true, text: scenarioInfo.shortTip });

    if (scenario === 'daily_vlog' && audioSetup === 'lav_cable') {
      score -= 10;
      tips.push({
        ok: false,
        text: 'Mode Vlog dengan kabel panjang rawan tersangkut. Disarankan Mic Wireless atau Shotgun di kamera.',
      });
    } else {
      tips.push({ ok: true, text: `Audio (${audioInfo.distance}): ${audioInfo.cableTip}` });
    }

    if (cameraCount > 1) {
      tips.push({
        ok: true,
        text: `Multi-Kamera (${cameraCount} kamera): Samakan FPS (${fps}fps) & White Balance manual di semua kamera, lalu tepuk tangan 1x di awal untuk sinkronisasi.`,
      });
    }

    score = Math.max(15, Math.min(100, score));
    return {
      camDist,
      keyDist,
      fillDist,
      rimDist,
      accDist,
      reflectorDist,
      estLux,
      bgDepth,
      keyAngleDeg,
      diffRad,
      score,
      tips,
    };
  }, [
    creator,
    camera,
    keyLight,
    fillLight,
    rimLight,
    accentLight,
    reflector,
    room,
    audioSetup,
    audioInfo,
    scenario,
    scenarioInfo,
    lightGear,
    cameraCount,
    fps,
  ]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const py = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const nx = clamp01((px - PAD) / INNER_W);
    const ny = clamp01((py - PAD) / INNER_H);

    if (dragging === 'creator') setCreator({ x: nx, y: ny });
    if (dragging === 'guest') setGuest({ x: nx, y: ny });
    if (dragging === 'camera') setCamera({ x: nx, y: ny });
    if (dragging === 'camera2') setCamera2({ x: nx, y: ny });
    if (dragging === 'camera3') setCamera3({ x: nx, y: ny });
    if (dragging === 'keyLight') setKeyLight({ x: nx, y: ny });
    if (dragging === 'fillLight') setFillLight({ x: nx, y: ny });
    if (dragging === 'rimLight') setRimLight({ x: nx, y: ny });
    if (dragging === 'accentLight') setAccentLight({ x: nx, y: ny });
    if (dragging === 'reflector') setReflector({ x: nx, y: ny });
  };

  if (!open) return null;

  const cPx = toPx(creator);
  const gPx = toPx(guest);
  const camPx = toPx(camera);
  const cam2Px = toPx(camera2);
  const cam3Px = toPx(camera3);
  const keyPx = toPx(keyLight);
  const fillPx = toPx(fillLight);
  const rimPx = toPx(rimLight);
  const accPx = toPx(accentLight);
  const refPx = toPx(reflector);

  const deg = (rad: number) => (rad * 180) / Math.PI;
  const camToCreator = Math.atan2(cPx.y - camPx.y, cPx.x - camPx.x);
  const cam2Target = scenario === 'podcast_2' ? gPx : cPx;
  const cam2ToTarget = Math.atan2(cam2Target.y - cam2Px.y, cam2Target.x - cam2Px.x);
  const cam3ToCreator = Math.atan2(cPx.y - cam3Px.y, cPx.x - cam3Px.x);
  const cam2Dist = Math.hypot((camera2.x - (scenario === 'podcast_2' ? guest.x : creator.x)) * room.w, (camera2.y - (scenario === 'podcast_2' ? guest.y : creator.y)) * room.h);
  const cam3Dist = Math.hypot((camera3.x - creator.x) * room.w, (camera3.y - creator.y) * room.h);
  // In Work With Me (over-the-shoulder), creator faces away toward desk (top), not camera
  const creatorFacingDeg =
    scenario === 'work_with_me'
      ? 0
      : deg(Math.atan2(camPx.y - cPx.y, camPx.x - cPx.x)) + 90;
  const guestFacingDeg = deg(Math.atan2(camPx.y - gPx.y, camPx.x - gPx.x)) + 90;
  const keyAngleToCreator = deg(Math.atan2(cPx.y - keyPx.y, cPx.x - keyPx.x)) + 90;
  const fillTargetPx = scenario === 'podcast_2' && podcastLightMode === 'two_keys' ? gPx : cPx;
  const fillAngleToTarget = deg(Math.atan2(fillTargetPx.y - fillPx.y, fillTargetPx.x - fillPx.x)) + 90;
  const rimAngleToCreator = deg(Math.atan2(cPx.y - rimPx.y, cPx.x - rimPx.x)) + 90;
  const refAngleToCreator = deg(Math.atan2(cPx.y - refPx.y, cPx.x - refPx.x));

  const isTabletop =
    scenario === 'product_review' ||
    scenario === 'food_beverage' ||
    scenario === 'broll_low_angle';
  const hasReflector = scenario === 'product_review' || scenario === 'food_beverage';

  // Prop in front of creator
  const propAngle =
    scenario === 'work_with_me'
      ? -Math.PI / 2
      : Math.atan2(camPx.y - cPx.y, camPx.x - cPx.x);
  const propPx = {
    x: cPx.x + Math.cos(propAngle) * 42,
    y: cPx.y + Math.sin(propAngle) * 42,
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
    isTabletop && cameraType !== 'phone' && cameraType !== 'webcam'
      ? 'f/4.0 – f/5.6 (seluruh produk/hidangan tajam)'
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
  const isBacklit =
    scenarioInfo.category === 'subject' && metrics.keyAngleDeg > 105;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="themed-card flex max-h-[92vh] w-full max-w-[1220px] flex-col overflow-hidden rounded-2xl shadow-2xl"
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
              Perencana Studio: 10 Template Syuting, 1–4 Lampu &amp; Kabel Audio
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Pilih jenis konten lalu geser elemen di denah untuk posisi terbaik ({format === 'short_9_16' ? 'Short 9:16' : 'YouTube 16:9'}).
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
                  fill={scenario === 'broll_low_angle' ? 'rgba(15,23,42,0.22)' : 'rgba(148,163,184,0.09)'}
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
                  {scenarioInfo.cameraHeight} • Geser ikon untuk simulasi
                </text>

                {/* Light Cones */}
                {hasAccent && <circle cx={accPx.x} cy={accPx.y} r={54} fill="url(#accentGlowGrad)" pointerEvents="none" />}
                <polygon points={makeBeam(keyPx, cPx, 0.32)} fill="url(#keyBeamGrad)" pointerEvents="none" />
                {scenario === 'podcast_2' && podcastLightMode === 'both_even' && (
                  <polygon points={makeBeam(keyPx, gPx, 0.30)} fill="url(#keyBeamGrad)" pointerEvents="none" />
                )}
                {hasFill && <polygon points={makeBeam(fillPx, fillTargetPx, 0.28)} fill="url(#fillBeamGrad)" pointerEvents="none" />}
                {hasRim && <polygon points={makeBeam(rimPx, cPx, 0.24, 5)} fill="url(#rimBeamGrad)" pointerEvents="none" />}

                {/* Camera FOV Cones */}
                <polygon
                  points={`${camPx.x},${camPx.y} ${fovLeft.x},${fovLeft.y} ${fovRight.x},${fovRight.y}`}
                  fill="rgba(13, 148, 136, 0.13)"
                  stroke="var(--accent)"
                  strokeOpacity={0.38}
                  strokeDasharray="3 3"
                  pointerEvents="none"
                />
                {cameraCount >= 2 && (
                  <polygon
                    points={makeBeam(cam2Px, cam2Target, 0.36, -10)}
                    fill="rgba(2, 132, 199, 0.10)"
                    stroke="#0284c7"
                    strokeOpacity={0.3}
                    strokeDasharray="3 3"
                    pointerEvents="none"
                  />
                )}
                {cameraCount >= 3 && (
                  <polygon
                    points={makeBeam(cam3Px, cPx, 0.34, -10)}
                    fill="rgba(139, 92, 246, 0.10)"
                    stroke="#8b5cf6"
                    strokeOpacity={0.3}
                    strokeDasharray="3 3"
                    pointerEvents="none"
                  />
                )}

                {/* Subtle Optimal Zone Ring around Creator */}
                <circle
                  cx={cPx.x}
                  cy={cPx.y}
                  r={Math.min(150, ((scenarioInfo.idealCamMin + scenarioInfo.idealCamMax) / 2 / room.w) * INNER_W)}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1}
                  strokeDasharray="3 5"
                  opacity={0.28}
                  pointerEvents="none"
                />

                {/* Subtle Distance Lines (Cameras & Key Light) */}
                <line x1={camPx.x} y1={camPx.y} x2={cPx.x} y2={cPx.y} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="4 4" opacity={0.5} pointerEvents="none" />
                <text x={(camPx.x + cPx.x) / 2 + 8} y={(camPx.y + cPx.y) / 2} fontSize="10" fontWeight="700" fill="var(--accent)" opacity={0.65}>
                  Cam 1: {metrics.camDist.toFixed(2)}m
                </text>
                {cameraCount >= 2 && (
                  <>
                    <line x1={cam2Px.x} y1={cam2Px.y} x2={cam2Target.x} y2={cam2Target.y} stroke="#0284c7" strokeWidth={1} strokeDasharray="3 4" opacity={0.4} pointerEvents="none" />
                    <text x={(cam2Px.x + cam2Target.x) / 2 + 6} y={(cam2Px.y + cam2Target.y) / 2} fontSize="9.5" fontWeight="700" fill="#0284c7" opacity={0.6}>
                      Cam 2: {cam2Dist.toFixed(2)}m
                    </text>
                  </>
                )}
                {cameraCount >= 3 && (
                  <>
                    <line x1={cam3Px.x} y1={cam3Px.y} x2={cPx.x} y2={cPx.y} stroke="#8b5cf6" strokeWidth={1} strokeDasharray="3 4" opacity={0.4} pointerEvents="none" />
                    <text x={(cam3Px.x + cPx.x) / 2 - 22} y={(cam3Px.y + cPx.y) / 2} fontSize="9.5" fontWeight="700" fill="#8b5cf6" opacity={0.6}>
                      Cam 3: {cam3Dist.toFixed(2)}m
                    </text>
                  </>
                )}

                <line x1={keyPx.x} y1={keyPx.y} x2={cPx.x} y2={cPx.y} stroke="#ca8a04" strokeWidth={1} strokeDasharray="3 4" opacity={0.35} pointerEvents="none" />
                <text x={(keyPx.x + cPx.x) / 2 - 14} y={(keyPx.y + cPx.y) / 2 - 4} fontSize="9.5" fontWeight="700" fill="#ca8a04" opacity={0.6}>
                  Key: {metrics.keyDist.toFixed(2)}m
                </text>

                {hasFill && (
                  <>
                    <line x1={fillPx.x} y1={fillPx.y} x2={cPx.x} y2={cPx.y} stroke="#0284c7" strokeWidth={1} strokeDasharray="3 4" opacity={0.3} pointerEvents="none" />
                    <text x={(fillPx.x + cPx.x) / 2 + 6} y={(fillPx.y + cPx.y) / 2 - 4} fontSize="9" fontWeight="700" fill="#0284c7" opacity={0.55}>
                      Fill: {metrics.fillDist.toFixed(2)}m
                    </text>
                  </>
                )}

                {hasRim && (
                  <>
                    <line x1={rimPx.x} y1={rimPx.y} x2={cPx.x} y2={cPx.y} stroke="#8b5cf6" strokeWidth={1} strokeDasharray="3 4" opacity={0.3} pointerEvents="none" />
                    <text x={(rimPx.x + cPx.x) / 2 - 18} y={(rimPx.y + cPx.y) / 2 - 4} fontSize="9" fontWeight="700" fill="#8b5cf6" opacity={0.55}>
                      Rim: {metrics.rimDist.toFixed(2)}m
                    </text>
                  </>
                )}

                {hasAccent && (
                  <>
                    <line x1={accPx.x} y1={accPx.y} x2={cPx.x} y2={cPx.y} stroke="#d97706" strokeWidth={1} strokeDasharray="3 4" opacity={0.28} pointerEvents="none" />
                    <text x={(accPx.x + cPx.x) / 2 + 6} y={(accPx.y + cPx.y) / 2} fontSize="9" fontWeight="700" fill="#d97706" opacity={0.55}>
                      Accent: {metrics.accDist.toFixed(2)}m
                    </text>
                  </>
                )}

                {/* Podcast Table */}
                {scenario === 'podcast_2' && (
                  <g transform={`translate(${(cPx.x + gPx.x) / 2}, ${(cPx.y + gPx.y) / 2 + 16})`} pointerEvents="none">
                    <rect x={-52} y={-10} width={104} height={20} rx={6} fill="#cbd5e1" stroke="#475569" strokeWidth={1.6} />
                    <text y={3} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e293b">
                      Meja Podcast
                    </text>
                  </g>
                )}

                {/* Tabletop Props (Product / F&B / B-Roll) */}
                {isTabletop && (
                  <g transform={`translate(${propPx.x}, ${propPx.y})`} pointerEvents="none">
                    <rect x={-28} y={-12} width={56} height={24} rx={5} fill="#cbd5e1" stroke="#475569" strokeWidth={1.8} />
                    <circle cx={0} cy={0} r={6} fill={scenario === 'food_beverage' ? '#ef4444' : '#f59e0b'} stroke="#ffffff" strokeWidth={1.2} />
                    <text y={22} textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--text-main)">
                      {scenario === 'food_beverage' ? 'Meja Hidangan' : 'Meja & Produk'}
                    </text>
                  </g>
                )}

                {/* Draggable White Reflector Prop */}
                {hasReflector && (
                  <>
                    <line
                      x1={refPx.x}
                      y1={refPx.y}
                      x2={cPx.x}
                      y2={cPx.y}
                      stroke="#0284c7"
                      strokeWidth={1}
                      strokeDasharray="3 4"
                      opacity={0.45}
                      pointerEvents="none"
                    />
                    <text
                      x={(refPx.x + cPx.x) / 2 + 6}
                      y={(refPx.y + cPx.y) / 2 - 4}
                      fontSize="9"
                      fontWeight="700"
                      fill="#0284c7"
                      opacity={0.65}
                    >
                      Ref: {metrics.reflectorDist.toFixed(2)}m
                    </text>
                    <g
                      transform={`translate(${refPx.x}, ${refPx.y})`}
                      style={{ cursor: 'grab' }}
                      filter="url(#softShadow)"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setDragging('reflector');
                      }}
                    >
                      <g transform={`rotate(${refAngleToCreator})`}>
                        <rect x={-4} y={-22} width={8} height={44} rx={3} fill="#ffffff" stroke="#0284c7" strokeWidth={2.2} />
                      </g>
                      <text y={31} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0284c7">
                        Reflektor (Geser)
                      </text>
                    </g>
                  </>
                )}

                {/* Monitor / Laptop Prop */}
                {(scenario === 'screen_tutorial' || scenario === 'work_with_me') && (
                  <g transform={`translate(${propPx.x}, ${propPx.y})`} pointerEvents="none">
                    <rect x={-28} y={-11} width={56} height={22} rx={5} fill="#cbd5e1" stroke="#475569" strokeWidth={1.8} />
                    <rect x={-16} y={-5} width={32} height={6} rx={2} fill="#0284c7" stroke="#ffffff" strokeWidth={1.2} />
                    <text y={21} textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--text-main)">
                      Meja &amp; Monitor
                    </text>
                  </g>
                )}

                {/* Live Commerce 9:16 Safe Zone Indicator */}
                {scenario === 'live_commerce' && (
                  <g transform="translate(345, 48)" pointerEvents="none">
                    <rect width={88} height={44} rx={8} fill="var(--surface)" stroke="#ec4899" strokeWidth={1.5} />
                    <text x={44} y={17} textAnchor="middle" fontSize="9" fontWeight="800" fill="#db2777">
                      Safe Zone 9:16
                    </text>
                    <text x={44} y={32} textAnchor="middle" fontSize="8" fill="var(--text-muted)">
                      Bawah = Komentar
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
                  <text x={12} y={3} fontSize="9" fontWeight="700" fill="#db2777" opacity={0.75}>
                    {audioSetup === 'wireless' ? 'Wireless' : 'Mic'} ({audioInfo.distance})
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
                    <g transform={`rotate(${fillAngleToTarget})`}>
                      <rect x={-14} y={-6} width={28} height={12} rx={4} fill="#0284c7" stroke="#ffffff" strokeWidth={2} />
                      <line x1={-10} y1={6} x2={10} y2={6} stroke="#bae6fd" strokeWidth={2.5} />
                    </g>
                    <text y={25} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--text-main)">
                      {scenario === 'podcast_2' && podcastLightMode === 'two_keys' ? 'Lampu Tamu' : 'Fill Light'}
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

                {/* Guest (Subjek 2 for Podcast) */}
                {scenario === 'podcast_2' && (
                  <g
                    transform={`translate(${gPx.x}, ${gPx.y})`}
                    style={{ cursor: 'grab' }}
                    filter="url(#softShadow)"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging('guest');
                    }}
                  >
                    <g transform={`rotate(${guestFacingDeg})`}>
                      <rect x={-19} y={-8} width={38} height={16} rx={8} fill="#0284c7" stroke="#ffffff" strokeWidth={2} />
                      <polygon points="-4,-10 4,-10 0,-16" fill="#38bdf8" stroke="#ffffff" strokeWidth={1.2} />
                      <circle cx={0} cy={-1} r={9.5} fill="#f8fafc" stroke="#0284c7" strokeWidth={2} />
                    </g>
                    <text y={29} textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--text-main)">
                      Tamu (Geser)
                    </text>
                  </g>
                )}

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
                    {cameraCount > 1 ? 'Kamera 1 (Wide)' : 'Kamera'}
                  </text>
                </g>

                {/* Camera 2 (Angle B) */}
                {cameraCount >= 2 && (
                  <g
                    transform={`translate(${cam2Px.x}, ${cam2Px.y})`}
                    style={{ cursor: 'grab' }}
                    filter="url(#softShadow)"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging('camera2');
                    }}
                  >
                    <g transform={`rotate(${deg(cam2ToTarget) + 90})`}>
                      <rect x={-5} y={-17} width={10} height={8} rx={2} fill="#334155" stroke="#ffffff" strokeWidth={1.4} />
                      <rect x={-12} y={-10} width={24} height={16} rx={4} fill="#0f172a" stroke="#0284c7" strokeWidth={2.2} />
                      <circle cx={7} cy={-4} r={1.8} fill="#38bdf8" />
                    </g>
                    <text y={24} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0284c7">
                      Kamera 2 (Angle B)
                    </text>
                  </g>
                )}

                {/* Camera 3 (Close-Up / Angle C) */}
                {cameraCount >= 3 && (
                  <g
                    transform={`translate(${cam3Px.x}, ${cam3Px.y})`}
                    style={{ cursor: 'grab' }}
                    filter="url(#softShadow)"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging('camera3');
                    }}
                  >
                    <g transform={`rotate(${deg(cam3ToCreator) + 90})`}>
                      <rect x={-5} y={-17} width={10} height={8} rx={2} fill="#334155" stroke="#ffffff" strokeWidth={1.4} />
                      <rect x={-12} y={-10} width={24} height={16} rx={4} fill="#0f172a" stroke="#8b5cf6" strokeWidth={2.2} />
                      <circle cx={7} cy={-4} r={1.8} fill="#c4b5fd" />
                    </g>
                    <text y={24} textAnchor="middle" fontSize="10" fontWeight="800" fill="#8b5cf6">
                      Kamera 3 (Detail)
                    </text>
                  </g>
                )}

                {/* Face Lighting Preview */}
                <g transform="translate(46, 46)">
                  <rect x={-4} y={-4} width={66} height={74} rx={10} fill="var(--surface)" stroke="var(--border-col)" />
                  <circle cx={29} cy={26} r={19} fill="url(#facePreviewGrad)" stroke="var(--border-col)" />
                  <text x={29} y={59} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-muted)">
                    Efek Cahaya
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

          {/* RIGHT: 10 Categorized Scenarios, Gear, 1-4 Lights, Audio Cable, Settings */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {/* 10 Categorized Scenarios */}
            <div className="themed-sub space-y-2 rounded-2xl p-3.5">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase" style={{ color: 'var(--gold)' }}>
                <Clapperboard className="h-3.5 w-3.5" />
                10 Template Skenario Syuting (3 Kategori)
              </h3>
              <select
                value={scenario}
                onChange={(e) => handleScenarioChange(e.target.value as ScenarioType)}
                className="themed-card w-full rounded-lg px-2.5 py-2 text-xs font-bold outline-none"
              >
                <optgroup label="1. Fokus Wajah & Bicara">
                  <option value="talking_head">Talking Head Klasik (Eye-Level)</option>
                  <option value="podcast_2">Podcast / Wawancara 2 Orang</option>
                  <option value="live_commerce">Live Streaming / Live Commerce (9:16)</option>
                  <option value="standing_full">Standing / Full-Body (Outfit &amp; Presentasi)</option>
                </optgroup>
                <optgroup label="2. Fokus Meja & Produk">
                  <option value="product_review">Unboxing &amp; Demo Produk (45° / Overhead)</option>
                  <option value="food_beverage">Kuliner / Makanan &amp; Minuman (F&amp;B)</option>
                  <option value="broll_low_angle">B-Roll Produk Sinematik (Low-Angle)</option>
                </optgroup>
                <optgroup label="3. Aktivitas, Layar & Ruang">
                  <option value="screen_tutorial">Tutorial Layar / Screen Recording + Facecam</option>
                  <option value="work_with_me">Work With Me / BTS (Over-the-Shoulder)</option>
                  <option value="daily_vlog">Vlog / Aktivitas Harian (Moving / Gimbal)</option>
                </optgroup>
              </select>

              {scenario === 'podcast_2' && (
                <div>
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Opsi Pencahayaan Podcast (2 Orang)
                  </label>
                  <select
                    value={podcastLightMode}
                    onChange={(e) => setPodcastLightMode(e.target.value as PodcastLightMode)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="two_keys">2 Lampu Terpisah (1 Sorot Kreator + 1 Sorot Tamu)</option>
                    <option value="both_even">1 Lampu Tengah Atas (Sorot Merata 2 Orang)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="themed-sub space-y-2.5 rounded-2xl p-3.5">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase" style={{ color: 'var(--accent)' }}>
                <User className="h-3.5 w-3.5" />
                Alat Kamera, 1–4 Lampu &amp; Ruangan
              </h3>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-0.5 block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    Jumlah Kamera (1–3 Kamera)
                  </label>
                  <select
                    value={cameraCount}
                    onChange={(e) => setCameraCount(Number(e.target.value) as 1 | 2 | 3)}
                    className="themed-card w-full rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value={1}>1 Kamera (Single Shot)</option>
                    <option value={2}>2 Kamera (Kamera Utama + Angle B)</option>
                    <option value={3}>3 Kamera (Wide + Angle B + Close-Up/Detail)</option>
                  </select>
                </div>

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
                Jarak, Tinggi &amp; Setting Optimal Disarankan
              </h3>
              <div className="space-y-1.5">
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Jarak &amp; Posisi Kamera</span>
                  <strong className="text-right">
                    {scenarioInfo.idealCamMin}–{scenarioInfo.idealCamMax} m • {scenarioInfo.cameraHeight}
                  </strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Key Light (Acuan Lumen)</span>
                  <strong className="text-right">
                    {lightGear === 'window' ? '±3.000 lm (Tirai tipis)' : '1.500 – 3.000 lm'} • ~{metrics.estLux} Lux
                  </strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Jarak &amp; Tinggi Key Light</span>
                  <strong className="text-right">
                    {scenarioInfo.idealLightDist} • {scenarioInfo.idealLightHeight}
                  </strong>
                </div>
                {hasFill && (
                  <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                    <span style={{ color: 'var(--text-muted)' }}>
                      {scenario === 'podcast_2' && podcastLightMode === 'two_keys' ? 'Lampu Tamu (1.500–2.500 lm)' : 'Fill Light (600–1.200 lm)'}
                    </span>
                    <strong className="text-right">1.2 – 1.8 m • Sejajar mata</strong>
                  </div>
                )}
                {hasRim && (
                  <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                    <span style={{ color: 'var(--text-muted)' }}>Rim Light (500–1.000 lm)</span>
                    <strong className="text-right">1.0 – 1.6 m • Tinggi ±1.8–2.0 m belakang</strong>
                  </div>
                )}
                {hasAccent && (
                  <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                    <span style={{ color: 'var(--text-muted)' }}>Warm Accent (300–600 lm)</span>
                    <strong className="text-right">0.3 – 0.6 m dari dinding latar (3200K)</strong>
                  </div>
                )}
                {hasReflector && (
                  <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                    <span style={{ color: 'var(--text-muted)' }}>Reflektor Putih (Pantulan)</span>
                    <strong className="text-right">0.4 – 0.8 m sisi lawan Key • Isi bayangan produk</strong>
                  </div>
                )}
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Jarak Mikrofon</span>
                  <strong className="text-right">{audioInfo.distance}</strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Shutter Speed (180°)</span>
                  <strong>{shutter}</strong>
                </div>
                <div className="themed-card flex justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span style={{ color: 'var(--text-muted)' }}>Aperture</span>
                  <strong className="text-right">{recAperture}</strong>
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
              <ul className="space-y-1 pl-4 text-[11px] leading-relaxed" style={{ listStyleType: 'disc' }}>
                <li>Aktifkan <b>Mode Pesawat / Do Not Disturb</b> agar notifikasi tidak masuk.</li>
                <li>Kunci fokus &amp; cahaya (<b>AE/AF Lock</b> di wajah/produk) supaya tidak naik-turun.</li>
                <li>Cek <b>baterai &amp; sisa memori</b> aman sebelum mulai.</li>
                <li>Jika kamera &amp; mic direkam terpisah, <b>tepuk tangan 1x</b> di awal untuk sinkronisasi.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
