import { useState } from 'react';
import type { Tool } from './data';

/** Load a compact favicon for the tool's own domain. */
function logoUrl(toolUrl: string, size = 128): string | null {
  try {
    const hostname = new URL(toolUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=${size}`;
  } catch {
    return null;
  }
}

/** Compact, consistent logo tile that matches RET.AI's glass-card design. */
export function ToolLogo({ tool, hue, className = 'h-14 w-14' }: { tool: Tool; hue: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = logoUrl(tool.url);
  if (src && !failed) {
    return (
      <span aria-hidden="true" className={`${className} grid shrink-0 place-items-center rounded-2xl bg-white/95 p-2 shadow-md ring-1 ring-white/70`}>
        <img src={src} alt="" width={48} height={48} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onError={() => setFailed(true)} className="h-full w-full object-contain" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={`${className} grid shrink-0 place-items-center rounded-2xl text-2xl font-bold text-white shadow-md ring-1 ring-white/50`}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 80% 58%), hsl(${(hue + 45) % 360} 80% 44%))` }}>
      {tool.name.charAt(0).toUpperCase()}
    </span>
  );
}
