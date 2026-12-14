import { useState } from 'react';
import type { Tool } from './data';

/** Site icon of the tool's own domain, served by Google's favicon service */
function logoUrl(toolUrl: string, size = 128): string | null {
  try {
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(toolUrl).hostname)}&sz=${size}`;
  } catch {
    return null;
  }
}

/** The tool's real logo on a white tile; falls back to a coloured initial if it cannot load */
export function ToolLogo({ tool, hue, className = 'h-14 w-14' }: { tool: Tool; hue: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = logoUrl(tool.url);
  if (src && !failed) {
    return (
      <span aria-hidden="true" className={`${className} grid shrink-0 place-items-center rounded-2xl bg-white shadow-lg ring-1 ring-white/70`}>
        <img src={src} alt="" width={40} height={40} referrerPolicy="no-referrer" decoding="async" onError={() => setFailed(true)} className="h-9 w-9 object-contain" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={`${className} grid shrink-0 place-items-center rounded-2xl text-xl font-bold text-white shadow-lg ring-1 ring-white/50`}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 80% 58%), hsl(${(hue + 45) % 360} 80% 44%))` }}>
      {tool.name.charAt(0).toUpperCase()}
    </span>
  );
}
