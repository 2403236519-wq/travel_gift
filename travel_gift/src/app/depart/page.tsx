"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { AppHeader } from "@/components/ui/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { NavActions } from "@/components/ui/NavActions";
import { useToast } from "@/components/ui/Toast";
import { useWizardStore } from "@/stores/wizard-store";
import { formatCurrency } from "@/lib/utils";

export default function DepartPage() {
  const router = useRouter();
  const { show } = useToast();
  const { route, inputs, adjustedDays, reset } = useWizardStore();
  const fired = useRef(false);

  useEffect(() => {
    if (!route) { router.push("/"); return; }
    if (!fired.current) {
      fired.current = true;
      setTimeout(() => {
        confetti({ particleCount: 80, spread: 70, origin: { x: 0.5, y: 0.3 }, colors: ["#7EC8E3","#8ED4B0","#A8D8EA","#fff"] });
        setTimeout(() => confetti({ particleCount: 40, spread: 50, origin: { x: 0.3, y: 0.4 }, colors: ["#7EC8E3","#8ED4B0"] }), 300);
        setTimeout(() => confetti({ particleCount: 40, spread: 50, origin: { x: 0.7, y: 0.4 }, colors: ["#8ED4B0","#A8D8EA"] }), 600);
      }, 600);
    }
  }, [route, router]);

  if (!route) return null;

  const totalStops = adjustedDays.length > 0
    ? adjustedDays.reduce((s: number, d: { stops: unknown[] }) => s + d.stops.length, 0)
    : route.stops.length;
  const totalDays = adjustedDays.length > 0 ? adjustedDays.length : 1;

  const handleSave = () => show("路线已保存到本地 ✨");
  const handleShare = async () => {
    const text = `🎁 我拆出了一条旅行盲盒路线！\n\n📍 ${route.title}\n🏙️ ${inputs.location} · ${totalDays}天\n📌 ${totalStops}个打卡点\n💰 预估 ${formatCurrency(route.totalBudget)}`;
    if (navigator.share) {
      try { await navigator.share({ title: route.title, text }); } catch {}
    } else {
      await navigator.clipboard.writeText(text);
      show("链接已复制到剪贴板 📋");
    }
  };

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto">
      <motion.div className="space-y-6" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
        <div className="flex items-center justify-between">
          <AppHeader title="出发！" subtitle="一切就绪" />
          <NavActions />
        </div>
        <ProgressBar currentStep={5} />

        {/* 庆祝区 */}
        <motion.div className="text-center py-8" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", damping: 10, stiffness: 200, delay: 0.3 }}>
          <motion.div
            className="inline-flex items-center justify-center w-28 h-28 rounded-full mb-6 relative"
            style={{ background: "linear-gradient(135deg, rgba(126,200,227,0.2), rgba(142,212,176,0.2))", boxShadow: "0 0 60px rgba(126,200,227,0.3)" }}
            animate={{ boxShadow: ["0 0 40px rgba(126,200,227,0.3)", "0 0 80px rgba(142,212,176,0.5)", "0 0 40px rgba(126,200,227,0.3)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-5xl">✦</span>
          </motion.div>
          <h2 className="text-3xl font-extrabold tracking-tight gradient-text">一切就绪，出发吧</h2>
          <p className="text-muted-foreground text-sm mt-2">你的专属旅程已准备就绪</p>
        </motion.div>

        {/* 路线摘要 */}
        <motion.div className="glass-strong rounded-3xl p-6 space-y-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h3 className="font-bold text-xl">{route.title}</h3>
          <div className="flex flex-wrap gap-2">
            {[
              { label: `📅 ${totalDays}天`, color: "#7EC8E320", text: "#2C5F7A" },
              { label: `💰 ${formatCurrency(route.totalBudget)}`, color: "#8ED4B020", text: "#2C5F4A" },
              { label: `📌 ${totalStops}个打卡点`, color: "#A8D8EA20", text: "#2C5F7A" },
              { label: `🎯 ${inputs.preferences.slice(0, 2).join("·")}`, color: "#B5E6CC20", text: "#2C5F4A" },
            ].map((tag, i) => (
              <span key={i} className="px-3 py-1.5 rounded-full text-xs font-semibold" style={{ background: tag.color, color: tag.text }}>
                {tag.label}
              </span>
            ))}
          </div>
          {route.tips && <p className="text-sm text-muted-foreground border-t border-border/50 pt-3">💡 {route.tips}</p>}
        </motion.div>

        {/* 操作按钮 */}
        <motion.div className="space-y-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <button onClick={handleSave} className="btn-glow w-full h-14 text-base rounded-2xl">📋 保存路线</button>
          <button onClick={handleShare} className="glass-btn w-full h-14 text-base rounded-2xl font-medium">📤 分享给朋友</button>
          <button onClick={() => { reset(); router.push("/"); }} className="glass-btn w-full h-14 text-base rounded-2xl font-medium text-muted-foreground">🔄 再来一次</button>
        </motion.div>
      </motion.div>
    </main>
  );
}
