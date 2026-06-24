"use client";

const STEPS = [
  { num: 1, label: "偏好" },
  { num: 2, label: "风格" },
  { num: 3, label: "盲盒" },
  { num: 4, label: "调整" },
  { num: 5, label: "出发" },
];

interface ProgressBarProps {
  currentStep: number;
}

export function ProgressBar({ currentStep }: ProgressBarProps) {
  return (
    <div className="flex items-center justify-center gap-1">
      {STEPS.map((s, i) => (
        <div key={s.num} className="flex items-center gap-1">
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
              s.num === currentStep
                ? "bg-primary text-primary-foreground scale-110 shadow-md"
                : s.num < currentStep
                  ? "bg-primary/30 text-primary"
                  : "bg-muted text-muted-foreground"
            }`}
            title={s.label}
          >
            {s.num < currentStep ? "✓" : s.num}
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`w-4 h-0.5 rounded transition-colors ${
                s.num < currentStep ? "bg-primary/40" : "bg-muted"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
