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
      hint: 'Pexels, Pixabay, VO',
      done: sceneAssetCount > 0,
    },
    {
      num: 4,
      title: 'Review File',
      hint: `${sceneAssetCount} aset • ${completedScenes}/${sceneCount} siap`,
      done: sceneCount > 0 && completedScenes === sceneCount,
    },
    {
      num: 5,
      title: 'Ekspor ZIP',
      hint: 'Siap masuk editor',
      done: false,
    },
  ];

  return (
    <div className="mx-auto max-w-[1680px] px-3 pt-2.5 sm:px-6">
      <div className="themed-card flex flex-nowrap items-center gap-1.5 overflow-x-auto rounded-2xl p-2 sm:p-2.5">
        {steps.map((step, idx) => {
          const isActive = viewMode === 'wizard' && activeStep === step.num;
          return (
            <div key={step.num} className="flex shrink-0 items-center gap-1.5 lg:min-w-0 lg:flex-1 lg:shrink">
              <button
                type="button"
                onClick={() => onSelectStep(step.num)}
                className={`flex w-[142px] items-center gap-2 rounded-xl px-2.5 py-2 text-left transition lg:w-full ${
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
                    className="truncate text-[10px]"
                    style={{ opacity: isActive ? 0.9 : 0.72 }}
                  >
                    {step.hint}
                  </div>
                </div>
              </button>

              {idx < steps.length - 1 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 opacity-45"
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
