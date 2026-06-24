"use client";

import Link from "next/link";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
}

export function AppHeader({ title, subtitle }: AppHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href="/"
        className="shrink-0 w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-sm hover:bg-amber-200 transition-colors"
        title="首页"
      >
        🎁
      </Link>
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-bold truncate">{title}</h1>
        {subtitle && (
          <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
