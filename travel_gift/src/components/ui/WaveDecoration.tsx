export function WaveTop() {
  return (
    <div className="absolute top-0 left-0 right-0 overflow-hidden leading-none pointer-events-none">
      <svg
        viewBox="0 0 1200 60"
        className="w-full h-10 opacity-20"
        preserveAspectRatio="none"
      >
        <path
          d="M0 30 C200 10, 400 50, 600 30 C800 10, 1000 50, 1200 30 L1200 0 L0 0 Z"
          fill="#E8955C"
        />
      </svg>
    </div>
  );
}

export function WaveBottom() {
  return (
    <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none pointer-events-none">
      <svg
        viewBox="0 0 1200 60"
        className="w-full h-12 opacity-15"
        preserveAspectRatio="none"
      >
        <path
          d="M0 30 C150 50, 350 10, 600 30 C850 50, 1050 10, 1200 30 L1200 60 L0 60 Z"
          fill="#7DB9B0"
        />
      </svg>
    </div>
  );
}
