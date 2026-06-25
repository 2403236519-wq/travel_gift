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
    <div className="glass rounded-2xl px-4 py-3">
      <div className="flex items-center justify-center gap-1">
        {STEPS.map((s, i) => (
          <div key={s.num} className="flex items-center gap-1">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-500 ${
                s.num === currentStep
                  ? "scale-110 text-white shadow-lg"
                  : s.num < currentStep
                    ? "text-white/80"
                    : "text-muted-foreground"
              }`}
              style={
                s.num === currentStep
                  ? { background: "linear-gradient(135deg, #7EC8E3, #8ED4B0)", boxShadow: "0 0 16px rgba(126,200,227,0.5)" }
                  : s.num < currentStep
                    ? { background: "linear-gradient(135deg, #7EC8E380, #8ED4B080)" }
                    : { background: "rgba(255,255,255,0.4)" }
              }
              title={s.label}
            >
              {s.num < currentStep ? "✓" : s.num}
            </div>
            {i < STEPS.length - 1 && (
              <div
                className="w-5 h-0.5 rounded transition-all duration-500"
                style={{
                  background: s.num < currentStep
                    ? "linear-gradient(90deg, #7EC8E3, #8ED4B0)"
                    : "rgba(255,255,255,0.4)",
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
