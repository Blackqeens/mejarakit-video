import { ChevronRight, CheckCircle2 } from 'lucide-react';

export type WizardStep = 1 | 2 | 3 | 4 | 5;

interface FlowStepperProps {
  activeStep: WizardStep;
  viewMode: 'wizard' | 'split';
  sceneCount: number;
  bgmCount: number;
  sceneAssetCount: number;
  completedScenes: number;
  onSelectStep: (step: WizardStep) => void;
}

export function FlowStepper({
  activeStep,
  viewMode,
  sceneCount,
  bgmCount,
  sceneAssetCount,
  completedScenes,
  onSelectStep,
}: FlowStepperProps) {
  const steps: { num: WizardStep; title: string; hint: string; done: boolean }[] = [
    {
      num: 1,
      title: 'Naskah / .md',
      hint: sceneCount > 0 ? `${sceneCount} scene/bab` : 'Tulis atau upload .md',
      done: sceneCount > 0,
    },
    {
      num: 2,
      title: 'Mood & Lagu',
      hint: bgmCount > 0 ? `${bgmCount} BGM dipilih` : 'Auto-saran dari .md',
      done: bgmCount > 0,
    },
    {
      num: 3,
      title: 'Cari Klip & VO',
      hint: 'Pexels, Pixabay, Edge-TTS',
      done: sceneAssetCount > 0,
    },
    {
      num: 4,
      title: 'Kumpulkan File',
      hint: `${sceneAssetCount} aset • ${completedScenes}/${sceneCount} siap`,
      done: sceneCount > 0 && completedScenes === sceneCount,
    },
    {
      num: 5,
      title: 'Ekspor ZIP',
      hint: 'Siap masuk VN / DaVinci',
      done: false,
    },
  ];

  return (
    <div className="mx-auto max-w-[1680px] px-4 pt-3 sm:px-6">
      <div className="themed-card flex flex-wrap items-center gap-1.5 rounded-2xl p-2.5 lg:flex-nowrap">
        {steps.map((step, idx) => {
          const isActive = viewMode === 'wizard' && activeStep === step.num;
          return (
            <div key={step.num} className="flex min-w-0 flex-1 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectStep(step.num)}
                className={`flex w-full min-w-[130px] items-center gap-2 rounded-xl px-3 py-2 text-left transition ${
                  isActive
                    ? 'themed-btn-primary shadow-sm'
                    : 'themed-sub hover:brightness-95'
                }`}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold"
                  style={
                    isActive
                      ? { background: 'rgba(255,255,255,0.22)' }
                      : { background: 'var(--accent-soft)', color: 'var(--accent)' }
                  }
                >
                  {step.done && !isActive ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    step.num
                  )}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold">{step.title}</div>
                  <div
                    className="truncate text-[10.5px]"
                    style={{ opacity: isActive ? 0.9 : 0.72 }}
                  >
                    {step.hint}
                  </div>
                </div>
              </button>

              {idx < steps.length - 1 && (
                <ChevronRight
                  className="hidden h-4 w-4 shrink-0 opacity-50 lg:block"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
