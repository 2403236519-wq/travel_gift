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
        className="shrink-0 w-9 h-9 rounded-full glass flex items-center justify-center text-sm hover:shadow-lg hover:scale-105 transition-all"
        title="首页"
      >
        ✦
      </Link>
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-bold tracking-tight truncate">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
      </div>
    </div>
  );
}
