import { useEffect, useRef } from "react";
import "pannellum";
import "pannellum/build/pannellum.css";

export interface Panorama360ViewerProps {
  panoramaUrl?: string;
  className?: string;
}

/**
 * Reusable Pannellum 360-degree equirectangular panorama viewer scaffold.
 */
export function Panorama360Viewer({
  panoramaUrl,
  className = "h-64 w-full rounded-lg border bg-slate-900",
}: Panorama360ViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    const pannellumApi = window.pannellum;
    if (!el || !panoramaUrl || !pannellumApi) return;

    const instance = pannellumApi.viewer(el, {
      type: "equirectangular",
      panorama: panoramaUrl,
      autoLoad: true,
    });

    return () => {
      instance.destroy();
    };
  }, [panoramaUrl]);

  return (
    <div ref={containerRef} className={className}>
      {!panoramaUrl ? (
        <div className="flex h-full items-center justify-center text-xs text-slate-300">
          360° Panorama viewer ready (Phase 1+ media binding)
        </div>
      ) : null}
    </div>
  );
}
