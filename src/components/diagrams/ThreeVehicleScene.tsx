import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { PropulsionType } from '../../types/sentra';

interface ThreeVehicleSceneProps {
  propulsion: PropulsionType;
  hasLpgDelta?: boolean;
  hasUnaccounted?: boolean;
  heightClass?: string;
  compact?: boolean;
}

const THEME_ACCENTS: Record<string, number> = {
  cyber: 0x38bdf8,
  crimson: 0xfb7185,
  emerald: 0x2dd4bf,
  hyper: 0xc084fc,
};

function readThemeHex(): number {
  const t = document.documentElement.getAttribute('data-theme') || 'cyber';
  return THEME_ACCENTS[t] ?? THEME_ACCENTS.cyber;
}

/**
 * Refined, calm automotive 3D stage combining the holographic wireframe car render
 * with a clean Three.js WebGL pedestal grid, subtle rotating rings, and gentle depth tilt.
 */
export function ThreeVehicleScene({
  propulsion,
  hasLpgDelta = false,
  hasUnaccounted = false,
  heightClass = 'h-48 sm:h-52',
  compact = false,
}: ThreeVehicleSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const isEv = propulsion === 'Electric' || propulsion === 'Hybrid';

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 200;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.85, 5.2);
    camera.lookAt(0, 0.15, 0);

    let accentHex = readThemeHex();

    // Clean perspective floor grid
    const grid = new THREE.GridHelper(12, 18, accentHex, 0x1e293b);
    grid.position.y = -0.92;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((gm) => {
      gm.transparent = true;
      gm.opacity = 0.22;
    });
    scene.add(grid);

    // Smooth counter-rotating floor rings (no harsh strobe/lightning)
    const outerRingGeo = new THREE.TorusGeometry(2.32, 0.02, 10, 96);
    outerRingGeo.rotateX(Math.PI / 2);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.45,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.position.y = -0.88;
    scene.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.66, 0.014, 8, 72);
    innerRingGeo.rotateX(Math.PI / 2);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: hasUnaccounted ? 0xf87171 : hasLpgDelta ? 0xfbbf24 : accentHex,
      transparent: true,
      opacity: 0.4,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.position.y = -0.84;
    scene.add(innerRing);

    // Gentle ambient depth particles
    const count = 34;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 1.9 + Math.random() * 1.6;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = -0.5 + Math.random() * 1.8;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: accentHex,
      size: 0.048,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const observer = new MutationObserver(() => {
      accentHex = readThemeHex();
      outerRingMat.color.setHex(accentHex);
      pMat.color.setHex(accentHex);
      if (!hasUnaccounted && !hasLpgDelta) innerRingMat.color.setHex(accentHex);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 200;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      outerRing.rotation.z = t * 0.16;
      innerRing.rotation.z = -t * 0.24;
      particles.rotation.y = t * 0.06;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      observer.disconnect();
      renderer.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      pGeo.dispose();
      outerRingMat.dispose();
      innerRingMat.dispose();
      pMat.dispose();
    };
  }, [hasLpgDelta, hasUnaccounted]);

  const applyTilt = (clientX: number, clientY: number, rect: DOMRect) => {
    if (!imgRef.current) return;
    const px = (clientX - rect.left) / rect.width - 0.5;
    const py = (clientY - rect.top) / rect.height - 0.5;
    imgRef.current.style.transform = `perspective(1000px) rotateY(${(px * 9).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg) scale(1.02)`;
  };

  const resetTilt = () => {
    if (!imgRef.current) return;
    imgRef.current.style.transform =
      'perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1)';
  };

  return (
    <div
      onMouseMove={(e) => applyTilt(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
      onMouseLeave={resetTilt}
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden bg-[#050B18] border border-white/15 flex items-center justify-center`}
    >
      <div ref={mountRef} className="absolute inset-0 pointer-events-none" />
      <img
        ref={imgRef}
        src={isEv ? '/images/wireframe-ev.jpg' : '/images/wireframe-sedan.jpg'}
        alt="Sleek holographic vehicle wireframe"
        className="relative z-10 w-[92%] h-[92%] object-contain mix-blend-lighten brightness-125 contrast-115 transition-transform duration-300 ease-out"
      />
      {!compact && (
        <span className="pointer-events-none absolute bottom-2 left-2.5 z-20 text-[9.5px] font-mono-data uppercase tracking-wider text-slate-200 bg-black/55 backdrop-blur px-2 py-0.5 rounded-full border border-white/15">
          Interactive 3D Stage
        </span>
      )}
    </div>
  );
}
