"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getHistory } from "@/lib/storage";
import { formatCurrency } from "@/lib/utils";
import type { Gift } from "@/types";

export default function HistoryPage() {
  const router = useRouter();
  const [gifts, setGifts] = useState<Gift[]>([]);

  useEffect(() => {
    setGifts(getHistory());
  }, []);

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto space-y-6">
      {/* 顶栏 */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/")}
          className="shrink-0"
        >
          ← 首页
        </Button>
        <h1 className="text-lg font-bold">📋 历史记录</h1>
      </div>

      {gifts.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <div className="text-6xl">📭</div>
          <p className="text-muted-foreground">还没有拆过盲盒</p>
          <Button
            onClick={() => router.push("/")}
            className="rounded-xl"
          >
            去拆一个 🎁
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            最近 {gifts.length} 条记录
          </p>
          {gifts.map((gift) => (
            <button
              key={gift.id}
              onClick={() => router.push(`/gift/${gift.id}`)}
              className="w-full text-left p-4 rounded-xl border bg-card hover:shadow-md transition-shadow active:scale-[0.98]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold truncate flex-1">
                  {gift.route.title}
                </h3>
                <span className="text-xs text-muted-foreground shrink-0 ml-2">
                  {new Date(gift.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </div>
              <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                <span>📍 {gift.inputs.location}</span>
                <span>·</span>
                <span>💰 {formatCurrency(gift.inputs.budget)}</span>
                <span>·</span>
                <span>{gift.route.stops.length}站</span>
                <span>·</span>
                <span>{gift.inputs.style}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
