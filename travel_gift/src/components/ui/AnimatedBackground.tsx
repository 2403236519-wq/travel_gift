"use client";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      {/* 光斑 1 - 蓝色 */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(126,200,227,0.25) 0%, transparent 70%)",
          top: "-10%",
          left: "-15%",
          animation: "driftA 20s ease-in-out infinite",
          filter: "blur(60px)",
        }}
      />
      {/* 光斑 2 - 绿色 */}
      <div
        className="absolute w-[400px] h-[400px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(142,212,176,0.2) 0%, transparent 70%)",
          top: "50%",
          right: "-10%",
          animation: "driftB 18s ease-in-out infinite",
          filter: "blur(60px)",
        }}
      />
      {/* 光斑 3 - 浅紫 */}
      <div
        className="absolute w-[350px] h-[350px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(180,200,230,0.2) 0%, transparent 70%)",
          bottom: "-5%",
          left: "30%",
          animation: "driftC 22s ease-in-out infinite",
          filter: "blur(70px)",
        }}
      />
      <style jsx>{`
        @keyframes driftA {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(80px, 40px) scale(1.1); }
          50% { transform: translate(40px, -30px) scale(0.9); }
          75% { transform: translate(-20px, 20px) scale(1.05); }
        }
        @keyframes driftB {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-60px, -50px) scale(1.15); }
          66% { transform: translate(-30px, 30px) scale(0.95); }
        }
        @keyframes driftC {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(50px, -40px) scale(1.1); }
        }
      `}</style>
    </div>
  );
}
