"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

interface NavActionsProps {
  showBack?: boolean;
  showHistory?: boolean;
  showHome?: boolean;
}

export function NavActions({ showBack = true, showHistory = true, showHome = false }: NavActionsProps) {
  const router = useRouter();

  const linkClass =
    "glass-btn text-xs px-3 py-1.5 rounded-full font-medium text-muted-foreground hover:text-foreground transition-all";

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {showBack && (
        <button onClick={() => router.back()} className={linkClass}>
          ← 返回
        </button>
      )}
      {showHistory && (
        <Link href="/history" className={linkClass}>
          📋 历史
        </Link>
      )}
      {showHome && (
        <Link href="/" className={linkClass}>
          ✦ 首页
        </Link>
      )}
    </div>
  );
}
