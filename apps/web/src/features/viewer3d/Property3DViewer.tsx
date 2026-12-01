import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface Property3DViewerProps {
  modelUrl?: string;
  className?: string;
}

/**
 * Reusable Three.js + GLTFLoader viewport scaffold for 3D property models.
 */
export function Property3DViewer({
  modelUrl,
  className = "h-64 w-full rounded-lg border bg-slate-950",
}: Property3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 256;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
      camera.position.set(0, 1.5, 4);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
      scene.add(ambientLight);

      if (modelUrl) {
        const loader = new GLTFLoader();
        loader.load(modelUrl, (gltf) => {
          scene.add(gltf.scene);
          renderer?.render(scene, camera);
        });
      } else {
        renderer.render(scene, camera);
      }
      setWebglUnavailable(false);
    } catch {
      setWebglUnavailable(true);
    }

    return () => {
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [modelUrl]);

  return (
    <div ref={mountRef} className={className}>
      {webglUnavailable ? (
        <div className="flex h-full items-center justify-center px-4 text-center text-xs text-slate-300">
          Interactive 3D GLTF Viewport Placeholder (WebGL acceleration unavailable in this browser environment)
        </div>
      ) : null}
    </div>
  );
}
